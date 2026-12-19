import test from 'node:test'
import assert from 'node:assert/strict'
import { Dispatch } from '../src/game/dispatch.ts'
import { graph, capacity } from '../src/game/siding.ts'

const tick = 1 / 120
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' differs from ' + b)

function meet() {
  const game = new Dispatch()
  game.throwPoint('A')
  for (const train of game.trains) game.signal(train)
  game.advance(5)
  assert.deepEqual(game.trains.map(t => t.stage), ['waiting', 'waiting'])
  return game
}

test('directed history follows the measured diagonal and exactly fills the siding', () => {
  const game = new Dispatch()
  const [short] = game.trains
  near(graph.siding[0].length, Math.sqrt(8))
  near(short.length, capacity)
  game.throwPoint('A')
  game.signal(short)
  game.advance(1)
  near(short.car(0).north, Math.SQRT1_2)
  near(short.car(2).north, 0)
  assert.equal(game.owner('A'), short)
  game.advance(346 * tick)
  assert.equal(game.owner('A'), short)
  game.throwPoint('A')
  assert.equal(game.points.A, 'siding')
  game.advance(tick)
  assert.equal(game.owner('A'), undefined)
  assert.equal(game.points.A, 'siding')
  game.throwPoint('A')
  for (const [i, x] of [2.1, 0, -2.1].entries()) {
    near(short.car(i).x, x)
    near(short.car(i).north, 2)
  }
  assert.equal(game.owner('siding'), short)
})

test('47 fouls B on the siding, freezes dispatch and a fresh shift resets everything', () => {
  const game = new Dispatch()
  const long = game.trains[1]
  near(long.length, 8.1)
  game.throwPoint('B')
  game.signal(long)
  game.advance(5)
  assert.equal(game.result, 'failed')
  assert.equal(game.owner('B'), long)
  assert.ok(long.car(3).north > 0 && long.car(3).north < 2)
  const frozen = JSON.stringify(game)
  game.throwPoint('B')
  game.signal(game.trains[0])
  game.advance(10)
  assert.equal(JSON.stringify(game), frozen)
  const fresh = new Dispatch()
  assert.equal(fresh.result, 'playing')
  assert.equal(fresh.owner('B'), undefined)
  assert.equal(fresh.points.B, 'main')
})

test('simultaneous conflicts hold both, later requests cannot steal a reserved block', () => {
  for (const point of ['main', 'siding']) {
    const game = new Dispatch()
    if (point === 'siding') { game.throwPoint('A'); game.throwPoint('B') }
    const [short, long] = game.trains
    game.signal(long)
    game.signal(short)
    game.advance(tick)
    assert.equal(game.owner(point), undefined)
    assert.ok(game.trains.every(t => t.stage === 'approach' && !t.requested))
    game.signal(short)
    game.advance(tick)
    game.signal(long)
    game.advance(tick)
    assert.equal(game.owner(point), short)
    assert.equal(long.stage, 'approach')
    assert.match(game.notice, /47 held.*12/)
  }
})

test('A stays locked through the last car and releases precisely at the clearance boundary', () => {
  const game = meet()
  const [, long] = game.trains
  game.signal(long)
  game.advance(tick)
  assert.equal(long.stage, 'waiting')
  game.throwPoint('A')
  game.signal(long)
  game.advance(444 * tick)
  assert.ok(long.car(0).x < -5)
  assert.equal(game.owner('main'), undefined)
  assert.equal(game.owner('A'), long)
  game.throwPoint('A')
  assert.equal(game.points.A, 'main')
  assert.match(game.notice, /locked by 47/)
  game.advance(tick)
  assert.equal(game.owner('A'), undefined)
  assert.equal(game.points.A, 'main')
  assert.equal(game.owner('west'), long)
  game.throwPoint('A')
  assert.equal(game.points.A, 'siding')
  near(long.car(3).north, 0)
})

test('no exit into an occupied approach even with points correctly aligned', () => {
  const game = new Dispatch()
  const [short] = game.trains
  game.signal(short)
  game.advance(5)
  game.signal(short)
  game.advance(tick)
  assert.equal(short.stage, 'waiting')
  assert.match(game.notice, /47 must clear/)
})

test('pause allows inspection and changes, never redirects a pending request or unlocks a moving train', () => {
  const game = new Dispatch()
  const [short] = game.trains
  game.paused = true
  game.signal(short)
  game.throwPoint('A')
  assert.equal(short.requested, false)
  game.signal(short)
  game.advance(100)
  assert.equal(game.ticks, 0)
  assert.equal(short.history.length, 1)
  game.paused = false
  game.advance(1)
  game.paused = true
  const before = short.front
  game.throwPoint('A')
  game.advance(60)
  assert.equal(game.points.A, 'siding')
  assert.equal(short.front, before)
  assert.equal(game.owner('A'), short)
})

function trace(fps) {
  const game = new Dispatch()
  const states = []
  function run(seconds) {
    for (let i = 0; i < fps * seconds; i++) game.advance(1 / fps)
    states.push([game.ticks, game.result, game.owner('A')?.id, game.owner('B')?.id,
      game.trains.map(t => [t.stage, t.front, t.car(t.cars - 1)])])
  }
  game.throwPoint('A')
  game.trains.forEach(t => game.signal(t))
  run(2)
  run(3)
  game.throwPoint('A')
  game.throwPoint('B')
  game.trains.forEach(t => game.signal(t))
  run(3)
  run(7)
  assert.equal(game.result, 'won')
  for (const block of ['A', 'B', 'west', 'east', 'main', 'siding']) {
    assert.equal(game.owner(block), undefined)
  }
  return states
}

test('simultaneous independent routes pass safely at 24, 60 and 144 Hz', () => {
  assert.deepEqual(trace(24), trace(60))
  assert.deepEqual(trace(144), trace(60))
})
