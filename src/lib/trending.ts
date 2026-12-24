import { z } from 'zod'

const snapshot = z.object({
  date: z.iso.date(),
  capturedAt: z.iso.datetime(),
  projects: z
    .array(
      z.object({
        repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
        description: z.string(),
        language: z.string(),
        growth: z.int().nonnegative(),
        stars: z.int().nonnegative(),
      }),
    )
    .min(1)
    .max(10),
})
const index = z.object({ dates: z.array(z.iso.date()).min(1), latest: snapshot })
const base = 'https://raw.githubusercontent.com/Mutter45/next-blog/trending-data/'

async function read(name: string) {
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
    if (!date || date === latest.date) return { dates, day: latest }
    if (!dates.includes(date)) return { dates, day: null }
    const day = snapshot.parse(await read(date))
    if (day.date !== date) throw Error('Mismatched archive date')
    return { dates, day }
  } catch (error) {
    console.error('Cannot read GitHub Trending archive', error)
    return null
  }
}
