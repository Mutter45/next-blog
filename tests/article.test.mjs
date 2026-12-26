import test from 'node:test'
import assert from 'node:assert/strict'
import { toString } from 'hast-util-to-string'
import { parseArticle, readingLinks } from '../src/lib/article.ts'

test('article headings keep unique links and nested labels in both languages', () => {
  const { tree, sections } = parseArticle('# Title\n\n## 入门\n### **TypeScript** tips\n## 入门')
  assert.deepEqual(
    sections.map((s) => s.id),
    ['section-入门', 'section-typescript-tips', 'section-入门-2'],
  )
  assert.equal(sections[1].nested, true)
  assert.ok(!toString(tree).includes('Title'))
})

test('highlighting preserves source, unknown languages and sanitization', () => {
  const code = 'const x = a < b && b > 1'
  const { tree, sections } = parseArticle(
    [
      '```ts',
      code,
      '```',
      '',
      '```unknown',
      '## not a heading',
      '```',
      '',
      '[bad](javascript:alert)',
      '<script>alert(1)</script>',
    ].join('\n'),
  )
  assert.equal(sections.length, 0)
  assert.ok(toString(tree).includes(code))
  assert.ok(toString(tree).includes('## not a heading'))
  assert.match(JSON.stringify(tree), /hljs-keyword/)
  assert.doesNotMatch(JSON.stringify(tree), /javascript:alert|<script>/)
})

test('reading links use date order, prefer shared tags and exclude self', () => {
  const posts = [
    { slug: 'new', category: 'general', tags: [] },
    { slug: 'current', category: 'general', tags: ['Vue'] },
    { slug: 'other', category: 'nodejs', tags: [] },
    { slug: 'old', category: 'typescript', tags: ['Vue'] },
  ]
  const { older, newer, related } = readingLinks(posts, posts[1])
  assert.equal(older.slug, 'other')
  assert.equal(newer.slug, 'new')
  assert.deepEqual(
    related.map((p) => p.slug),
    ['old', 'new'],
  )
  assert.equal(readingLinks(posts, posts[0]).newer, undefined)
  assert.equal(readingLinks(posts, posts[3]).older, undefined)
})
