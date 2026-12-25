import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { rank, archive } from '../scripts/trending.mjs'

const card = (name, growth) =>
  `<article><h2><a href="/org/${name}">repo</a></h2><p>A &amp; B</p><a href="/org/${name}/stargazers">4,000</a><span>${growth} stars today</span></article>`
test('sorts daily growth, decodes descriptions and rejects partial results', () => {
  const list = rank(card('a', 50) + card('b', '1,234'))
  assert.deepEqual(list[0], {
    repo: 'org/b',
    growth: 1234,
    stars: 4000,
    language: '',
    description: 'A & B',
  })
  assert.throws(() => rank(card('a', 5) + '<article></article>'))
})
test('Shanghai day rolls over, retries keep prior snapshots intact', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'trend-test-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const first = new Date('2026-01-01T15:59Z'),
    second = new Date('2026-01-01T16:00Z')
  const capture = (date, growth) =>
    archive(dir, date, async () => new Response(card('test', growth)))
  const read = (name) => JSON.parse(readFileSync(join(dir, name + '.json'), 'utf8'))
  await capture(first, 10)
  await capture(first, 30)
  await assert.rejects(archive(dir, second, async () => new Response('no data')))
  assert.equal(read('index').latest.projects[0].growth, 10)
  await capture(second, 20)
  assert.deepEqual(read('index').dates, ['2026-01-02', '2026-01-01'])
  assert.equal(read('2026-01-01').projects[0].growth, 10)
  assert.equal(read('index').latest.projects[0].growth, 20)
})

test('AI chart considers projects outside the general top ten', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'trend-test-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const html =
    Array.from({ length: 10 }, (_, i) => card('web' + i, 100 - i)).join('') + card('llm', 5)
  await archive(dir, new Date('2026-12-25T01:00Z'), async () => new Response(html))
  const { latest } = JSON.parse(readFileSync(join(dir, 'index.json'), 'utf8'))
  assert.equal(latest.projects.length, 10)
  assert.deepEqual(
    latest.ai.map((p) => p.repo),
    ['org/llm'],
  )
  assert.match(latest.ai[0].reason, /Star/)
})

test('Chinese recommendations survive model outages', async () => {
  const { recommend } = await import('../scripts/recommend.mjs')
  const config = {
    TRENDING_AI_URL: 'https://example.invalid',
    TRENDING_AI_KEY: 'test',
    TRENDING_AI_MODEL: 'test',
  }
  const project = rank(card('demo', 10))[0]
  await recommend([project], async () => new Response('', { status: 503 }), config)
  assert.match(project.reason, /日榜新增/)
  const content = JSON.stringify({
    summary: '示例项目',
    highlights: '增量构建',
    audience: '前端开发者',
    reason: '便于学习',
  })
  await recommend(
    [project],
    async (url, options) => {
      if (url.includes('api.github.com')) {
        assert.equal(options.headers.Authorization, undefined)
        return new Response('README '.repeat(30))
      }
      assert.ok(options.body.includes('README README'))
      return Response.json({ choices: [{ message: { content } }] })
    },
    config,
  )
  assert.equal(project.reason, '便于学习')
})
