import test from 'node:test'
import assert from 'node:assert/strict'
import { track, siding, canClearSwitches } from '../src/game/siding.ts'

test('siding connects at both points', () => {
  assert.deepEqual(siding[0], track[1])
  assert.deepEqual(siding.at(-1), track[2])
})

test('the last coupling must fit between the switches', () => {
  assert.ok(canClearSwitches(3, 1.8, 0.3))
  assert.equal(canClearSwitches(3, 1.8, 0.4), false)
  assert.equal(canClearSwitches(0, 1.8, 0.3), false)
})
