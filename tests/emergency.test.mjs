import test from 'node:test'
import assert from 'node:assert/strict'
import { Dispatch } from '../src/game/dispatch.ts'
import { graph } from '../src/game/siding.ts'

const tick = 1 / 120
const toB = Math.ceil((graph.siding[0].length + graph.siding[1].length) / (1.5 * tick))

test('five seconds to A, signals ignored, main fails before the washed-out block', () => {
  const game = new Dispatch('emergency')
  const [train] = game.trains
  assert.deepEqual(game.warning, { point: 'A', seconds: 5, aligned: false })
  const start = train.front
  game.signal(train)
  assert.equal(train.requested, false)
  game.advance(5 - tick)
  assert.ok(train.front > start && train.front < graph.west.length)
  assert.equal(game.warning.seconds, 1)
  assert.equal(game.result, 'playing')
  game.advance(tick)
  assert.equal(game.result, 'failed')
  assert.match(game.notice, /washout/)
  assert.equal(game.owner('main'), undefined)
  game.advance(60)
  assert.equal(game.ticks, 600)
})

test('last-tick throw at A buys over five seconds to line B, missing B fails', () => {
  const game = new Dispatch('emergency')
  game.advance(5 - tick)
  game.throwPoint('A')
  game.advance(tick)
  assert.deepEqual(game.warning, { point: 'B', seconds: 6, aligned: false })
  game.advance((toB - 1) * tick)
  assert.equal(game.warning.seconds, 1)
  assert.equal(game.owner('B'), undefined)
  game.advance(tick)
  assert.equal(game.result, 'failed')
  assert.match(game.notice, /B blocked/)
})

test('pause preserves the deadline, occupied points release only behind the rear', () => {
  const game = new Dispatch('emergency')
  const [train] = game.trains
  game.throwPoint('A')
  game.advance(5 + (toB - 1) * tick)
  const front = train.front
  game.paused = true
  game.throwPoint('A')
  assert.equal(game.owner('A'), train)
  assert.equal(game.points.A, 'siding')
  game.throwPoint('B')
  game.signal(train)
  game.advance(30)
  assert.equal(train.front, front)
  assert.deepEqual(game.warning, { point: 'B', seconds: 1, aligned: true })
  game.paused = false
  game.advance(tick)
  assert.equal(game.owner('A'), undefined)
  assert.equal(game.owner('B'), train)
  assert.equal(train.stage, 'leaving')
  assert.ok(Math.abs(train.front - front - 1.5 * tick) < 1e-8)
  const rearClear = graph.west.length + graph.siding.reduce((n, e) => n + e.length, 0) + train.length
  game.advance((Math.ceil((rearClear - train.front) / (1.5 * tick)) - 1) * tick)
  game.throwPoint('B')
  assert.equal(game.points.B, 'siding')
  assert.equal(game.owner('B'), train)
  assert.equal(game.result, 'playing')
  game.advance(tick)
  assert.equal(game.owner('B'), undefined)
  assert.equal(game.result, 'won')
  assert.ok(train.front - rearClear >= 0)
})

test('runaway warnings, car positions and completion match at 24, 60 and 144 Hz', () => {
  function replay(hz) {
    const game = new Dispatch('emergency')
    const trace = []
    for (let second = 0; second < 18; second++) {
      if (second === 4) game.throwPoint('A')
      if (second === 10) game.throwPoint('B')
      for (let i = 0; i < hz; i++) game.advance(1 / hz)
      const [train] = game.trains
      trace.push([game.ticks, game.warning, train.car(0), train.car(2), game.result])
    }
    assert.equal(game.result, 'won')
    return trace
  }
  assert.deepEqual(replay(24), replay(60))
  assert.deepEqual(replay(144), replay(60))
})
