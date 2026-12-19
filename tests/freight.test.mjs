import test from 'node:test'
import assert from 'node:assert/strict'
import { Dispatch } from '../src/game/dispatch.ts'
import { capacity, graph } from '../src/game/siding.ts'

const tick = 1 / 120
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + ' differs from ' + b)

function clear(game, seconds) {
  game.signal(game.trains[0])
  game.advance(seconds)
}

test('a wrong yard leaves the load undelivered and freezes the shift', () => {
  const game = new Dispatch('freight')
  game.throwPoint('A')
  clear(game, 6)
  assert.equal(game.result, 'failed')
  assert.match(game.notice, /Mill cannot unload Port/)
  assert.equal(game.trains[0].unloaded, false)
  assert.equal(game.delivered, 0)
  const stopped = game.ticks
  clear(game, 30)
  assert.equal(game.ticks, stopped)
})

test('each delivery grows the next train and moves the start of actual braking', () => {
  const game = new Dispatch('freight')
  for (const [i, route] of ['main', 'siding', 'main'].entries()) {
    const [train] = game.trains
    assert.equal(train.cargo, route)
    assert.equal(train.cars, i + 2)
    near(train.length, [3.9, 6, 8.1][i])
    assert.equal(train.length <= capacity, i < 2)
    if (i) game.throwPoint('A')
    clear(game, tick)
    const stop = graph.west.length + graph[route][0].length + graph[route][1].length
    near(train.target, stop)
    const distance = 1.2 * (i + 1)
    const cruise = (stop - train.front - distance) / 2.4
    game.advance(Math.floor(cruise / tick) * tick)
    assert.equal(train.braking, false)
    assert.ok(Math.abs(stop - train.front - distance) < 0.021)
    game.advance((i + 1) / 2)
    assert.equal(train.braking, true)
    assert.ok(Math.abs(stop - train.front - distance / 4) < 0.011)
    assert.equal(game.delivered, i)
    game.advance(2)
    near(train.front, stop)
    assert.equal(game.delivered, i + 1)
    assert.equal(train.unloaded, true)
    assert.equal(game.owner('A'), undefined)
    if (i) {
      clear(game, tick)
      assert.equal(train.stage, 'waiting')
      assert.match(game.notice, i === 1 ? /Set B to Mill/ : /Set B to Port/)
      assert.equal(game.delivered, i + 1)
      game.throwPoint('B')
    }
    clear(game, tick)
    const release = stop + graph[route][2].length + train.length
    game.advance(Math.ceil((release - train.front) / 0.02 - 1e-8) * tick - tick)
    assert.equal(game.owner('B'), train)
    game.throwPoint('B')
    assert.equal(game.points.B, route)
    game.advance(tick)
    assert.equal(game.owner('B'), undefined)
    assert.equal(game.trains[0], train)
    // The exit is a through route. Only yard arrivals require a stop.
    game.advance((train.target - train.front - 0.5) / 2.4)
    assert.equal(train.braking, false)
    assert.equal(train.stage, 'leaving')
    game.advance(1)
  }
  assert.equal(game.result, 'won')
})

test('third load fouls the siding and leaves its last car across A', () => {
  const game = new Dispatch('freight')
  clear(game, 6)
  clear(game, 12)
  game.throwPoint('A')
  clear(game, 6)
  game.throwPoint('B')
  clear(game, 12)
  clear(game, 6)
  const [train] = game.trains
  assert.equal(game.delivered, 2)
  assert.equal(game.result, 'failed')
  assert.match(game.notice, /tail locks A/)
  assert.equal(game.owner('A'), train)
  assert.ok(train.car(3).north > 0 && train.car(3).north < 2)
})

function replay(fps) {
  const game = new Dispatch('freight')
  const states = []
  for (let run = 0; run < 3; run++) {
    for (const point of ['A', 'B']) {
      game.paused = true
      if (run) game.throwPoint(point)
      game.signal(game.trains[0])
      game.advance(3)
      game.paused = false
      for (let frame = 1; frame <= fps * (point === 'A' ? 6 : 12); frame++) {
        game.advance(1 / fps)
        if (frame % (fps / 12)) continue
        const [t] = game.trains
        states.push([game.ticks, game.delivered, game.result, t.stage, t.braking,
          t.front, t.car(t.cars - 1), game.owner(point)?.id])
      }
    }
  }
  assert.equal(game.result, 'won')
  return states
}

test('freight replay matches at 24, 60 and 144 Hz', () => {
  assert.deepEqual(replay(24), replay(60))
  assert.deepEqual(replay(144), replay(60))
})
