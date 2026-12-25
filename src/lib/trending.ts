import { z } from 'zod'

const project = z.object({
  highlights: z.string().optional(),
  audience: z.string().optional(),
  analysisModel: z.string().optional(),
  summary: z.string().optional(),
  reason: z.string().optional(),
  repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
  description: z.string(),
  language: z.string(),
  growth: z.int().nonnegative(),
  stars: z.int().nonnegative(),
})
const snapshot = z.object({
  date: z.iso.date(),
  capturedAt: z.iso.datetime(),
  projects: z.array(project).min(1).max(10),
  ai: z.array(project).max(10).optional(),
})
const index = z.object({ dates: z.array(z.iso.date()).min(1), latest: snapshot })
const base = 'https://raw.githubusercontent.com/Mutter45/next-blog/trending-data/'

async function read(name: string) {
  if (process.env.NODE_ENV === 'development') {
    const { readFile } = await import('node:fs/promises')
    try {
      const local = JSON.parse(await readFile('.trending-local/' + name + '.json', 'utf8'))
      const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(
        new Date(),
      )
      if (name !== 'index' || local.latest.date === today) return local
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e
    }
  }
  const response = await fetch(base + name + '.json', {
    next: { revalidate: name === 'index' ? 120 : 86400 },
    signal: AbortSignal.timeout(6000),
  })
  if (!response.ok) throw Error('Trending archive HTTP ' + response.status)
  return response.json()
}

export async function getTrending(date?: string) {
  try {
    const { dates, latest } = index.parse(await read('index'))
    if (!date) date = latest.date
    if (!dates.includes(date)) return { dates, day: null, previous: null }
    const day = date === latest.date ? latest : snapshot.parse(await read(date))
    if (day.date !== date) throw Error('Mismatched archive date')
    const prior = dates[dates.indexOf(date) + 1]
    const previous = prior
      ? await read(prior)
          .then((v) => snapshot.parse(v))
          .catch(() => null)
      : null
    return { dates, day, previous }
  } catch (error) {
    console.error('Cannot read GitHub Trending archive', error)
    return null
  }
}
