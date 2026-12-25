import { isAI, recommend } from './recommend.mjs'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const entities = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }
function plain(value = '') {
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (all, key) =>
      key.startsWith('#')
        ? String.fromCodePoint(Number(key.slice(1).replace(/^x/i, '0x')))
        : Object.hasOwn(entities, key)
          ? entities[key]
          : all,
    )
    .replace(/\s+/g, ' ')
    .trim()
}

export function rank(html, limit = 10) {
  const projects = []
  for (const [card] of html.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/gi)) {
    const repo = card.match(/<h2\b[^>]*>[\s\S]*?href="\/([\w.-]+\/[\w.-]+)"/)?.[1]
    const growth = card.match(/>\s*([\d,]+) stars? today\s*<\/span>/i)?.[1]
    const stars = card.match(/\/stargazers"[^>]*>([\s\S]*?)<\/a>/)?.[1]
    if (!repo || !growth || !stars || !/^[\d,]+$/.test(plain(stars)))
      throw Error('Unexpected GitHub Trending markup')
    projects.push({
      repo,
      growth: Number(growth.replaceAll(',', '')),
      stars: Number(plain(stars).replaceAll(',', '')),
      language: plain(card.match(/itemprop="programmingLanguage"[^>]*>(.*?)<\/span>/)?.[1]),
      description: plain(card.match(/<p\b[^>]*>([\s\S]*?)<\/p>/)?.[1]),
    })
  }
  if (!projects.length) throw Error('No GitHub Trending projects')
  return projects.sort((a, b) => b.growth - a.growth).slice(0, limit)
}

export function shanghaiDate(now) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(now)
}

export async function archive(dir, now = new Date(), request = fetch) {
  const date = shanghaiDate(now)
  const file = join(dir, date + '.json')
  if (!existsSync(file)) {
    const response = await request('https://github.com/trending?since=daily', {
      headers: { 'Accept-Language': 'en-US' },
      signal: AbortSignal.timeout(30000),
    })
    if (!response.ok) throw Error('GitHub Trending HTTP ' + response.status)
    const all = rank(await response.text(), Infinity)
    const projects = all.slice(0, 10)
    const ai = all.filter(isAI).slice(0, 10)
    await recommend([...new Set([...projects, ...ai])], request)
    writeFileSync(
      file,
      JSON.stringify({ date, capturedAt: now.toISOString(), projects, ai }, null, 2) + '\n',
      { flag: 'wx' },
    )
  }
  const dates = readdirSync(dir)
    .filter((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name))
    .map((name) => name.slice(0, 10))
    .sort()
    .reverse()
  const latest = JSON.parse(readFileSync(join(dir, dates[0] + '.json'), 'utf8'))
  writeFileSync(join(dir, 'index.json'), JSON.stringify({ dates, latest }, null, 2) + '\n')
  console.log(date, latest.projects.length, 'projects')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await archive(process.argv[2])
