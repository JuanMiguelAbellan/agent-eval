import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bootstrapCI, mean, mulberry32 } from '../src/stats.js'

test('the seeded generator is deterministic and within [0, 1)', () => {
  const a = mulberry32(42)
  const b = mulberry32(42)
  for (let i = 0; i < 100; i++) {
    const x = a()
    assert.equal(x, b())
    assert.ok(x >= 0 && x < 1)
  }
})

test('bootstrap CI brackets the sample mean and is reproducible', () => {
  const v = Array.from({ length: 50 }, (_, i) => (i % 2 === 0 ? 1 : 0))
  const [lo, hi] = bootstrapCI(v, 1000, 7)
  assert.ok(lo <= 0.5 && 0.5 <= hi)
  assert.deepEqual(bootstrapCI(v, 1000, 7), [lo, hi])
})

test('a constant sample has a degenerate interval', () => {
  assert.deepEqual(bootstrapCI([0.3, 0.3, 0.3, 0.3]), [0.3, 0.3])
})

test('mean of an empty array is NaN, not a crash', () => {
  assert.ok(Number.isNaN(mean([])))
  assert.equal(mean([1, 2, 3]), 2)
})
