import test from 'node:test'
import assert from 'node:assert/strict'
import { postSchema } from '../src/lib/post-schema.ts'

test('valid metadata receives defaults and preserves translations', () => {
  const result = postSchema.parse({
    title: 'Example',
    date: '2024-02-29',
    translations: { en: { title: 'English' } },
  })
  assert.equal(result.category, 'general')
  assert.deepEqual(result.tags, [])
  assert.equal(result.translations.en.title, 'English')
})

test('invalid dates, categories and tags are rejected', () => {
  for (const extra of [{ date: '2025-02-29' }, { category: 'unknown' }, { tags: [42] }]) {
    assert.equal(
      postSchema.safeParse({ title: 'Example', date: '2025-01-01', ...extra }).success,
      false,
    )
  }
})
