import test from 'node:test'
import assert from 'node:assert/strict'
import { getReadingTime } from '../src/lib/reading-time.ts'

test('reading time handles English, Chinese and empty content', () => {
  assert.equal(getReadingTime(''), 1)
  assert.equal(getReadingTime('word '.repeat(201)), 2)
  assert.equal(getReadingTime('字'.repeat(401)), 2)
  assert.equal(getReadingTime('字'.repeat(400) + ' word '.repeat(200)), 2)
})
