import test from 'node:test'
import assert from 'node:assert/strict'
import { Campaign } from '../src/game/campaign.ts'
import { Dispatch } from '../src/game/dispatch.ts'

function store() {
  const records = new Map()
  return { records, getItem: key => records.get(key) ?? null, setItem: (key, value) => records.set(key, value) }
}

function clear(game) {
  game.trains.forEach(t => game.signal(t))
  game.advance(12)
}

function pass(game, point) {
  if (point) game.throwPoint(point)
  clear(game)
  assert.ok(game.trains.every(t => t.stage === 'waiting'))
  if (point) {
    game.throwPoint('A')
    game.throwPoint('B')
  }
  clear(game)
  assert.equal(game.result, 'won')
}

test('only complete links unlock towns, replay and stale tabs preserve the furthest stop', () => {
  const storage = store()
  const open = () => new Campaign(() => storage)
  const tour = open()
  const stale = open()
  assert.throws(() => tour.start(1), RangeError)
  const first = tour.start()
  assert.equal(first.trains.length, 1)
  pass(first)
  tour.finish(first)
  const resumed = open()
  const second = resumed.start()
  assert.equal(resumed.route, 'Pine Bend → Red Bluff')
  pass(second, 'A')
  resumed.finish(second)
  const third = resumed.start()
  pass(third, 'A')
  const returning = resumed.finish(third)
  assert.equal(open().completed, 2)
  assert.deepEqual(returning.trains.map(t => t.cars), [4, 3])
  returning.throwPoint('A')
  clear(returning)
  assert.equal(returning.result, 'failed')
  resumed.finish(returning)
  const retry = resumed.start()
  assert.equal(resumed.wave, 0)
  assert.equal(resumed.leg, 2)
  pass(retry, 'A')
  const final = resumed.finish(retry)
  pass(final, 'B')
  resumed.finish(final)
  assert.match(final.notice, /Railroad complete/)
  for (const campaign of [stale, open()]) {
    const replay = campaign.start()
    pass(replay)
    campaign.finish(replay)
    assert.equal(open().completed, 3)
  }
})

test('invalid, older and future records survive real wins unchanged', () => {
  for (const raw of ['', '{', 'null', '{"version":0,"completed":1}', '{"version":2,"completed":1}',
    '{"version":1,"completed":3}', '{"version":1,"completed":"1"}']) {
    const storage = store()
    const key = 'runaway-rails:campaign:1'
    storage.setItem(key, raw)
    const tour = new Campaign(() => storage)
    assert.equal(tour.completed, 0)
    assert.ok(tour.warning)
    const game = tour.start()
    pass(game)
    tour.finish(game)
    assert.equal(tour.completed, 1)
    assert.equal(storage.getItem(key), raw)
  }
})

test('denied storage and quota errors allow the next link in memory', () => {
  const deny = () => { throw Error('denied') }
  for (const open of [deny, () => ({ getItem: deny }), () => ({ ...store(), setItem: deny })]) {
    const tour = new Campaign(open)
    const game = tour.start()
    pass(game)
    tour.finish(game)
    assert.ok(tour.warning)
    assert.equal(tour.start().trains.length, 2)
  }
})

test('campaign traffic does not leak into standalone shifts', () => {
  const tour = new Campaign(store)
  const game = tour.start()
  game.paused = true
  clear(game)
  assert.equal(game.ticks, 0)
  assert.ok(game.trains[0].requested)
  assert.deepEqual(new Dispatch().trains.map(t => t.cars), [3, 4])
  assert.equal(new Dispatch('freight').trains[0].cargo, 'main')
  assert.equal(new Dispatch('emergency').warning.seconds, 5)
})
