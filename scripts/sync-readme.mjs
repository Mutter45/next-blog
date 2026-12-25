import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import matter from 'gray-matter'
import { z } from 'zod'

const postSchema = z.object({ title: z.string().trim().min(1), date: z.iso.date() })

const base = 'https://next-blog-iota-wine.vercel.app/zh'
const snapshot = z.object({
  date: z.iso.date(),
  projects: z
    .array(
      z.object({
        repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
        growth: z.int().nonnegative(),
      }),
    )
    .min(1),
})

function section(text, key, lines) {
  const start = '<!-- ' + key + ':start -->'
  const end = '<!-- ' + key + ':end -->'
  const left = text.split(start)
  const right = text.split(end)
  if (left.length !== 2 || right.length !== 2 || !left[1].includes(end)) {
    throw new Error('Invalid README markers for ' + key)
  }
  return left[0] + [start, '', ...lines, '', end].join('\n') + right[1]
}

function label(text) {
  return text.replace(/\s+/g, ' ').replace(/[\\[\]*_`<>]/g, '\\$&')
}

function recentPosts() {
  const dir = 'content/posts'
  return readdirSync(dir)
    .filter((name) => /^[a-zA-Z0-9_-]+\.md$/.test(name))
    .map((name) => ({
      slug: name.slice(0, -3),
      ...postSchema.parse(matter.read(join(dir, name)).data),
    }))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
    .slice(0, 3)
    .map((p) => '- `' + p.date + '`　[' + label(p.title) + '](' + base + '/blog/' + p.slug + ')')
}

function trending(file) {
  const { date, projects } = snapshot.parse(JSON.parse(readFileSync(file, 'utf8')).latest)
  return [
    '[' + date + '](' + base + '/trending?date=' + date + ') · 按当日新增 Star 排名',
    '',
    ...projects
      .slice(0, 3)
      .map(
        (p, i) =>
          `${i + 1}. [${p.repo}](https://github.com/${p.repo})　**+${p.growth.toLocaleString('en-US')} ★**`,
      ),
  ]
}

const original = readFileSync('README.md', 'utf8')
let readme = section(original.replaceAll('\r\n', '\n'), 'posts', recentPosts())
readme = section(readme, 'trending', trending(process.argv[2] ?? '.trending-local/index.json'))
if (original !== readme) writeFileSync('README.md', readme)
