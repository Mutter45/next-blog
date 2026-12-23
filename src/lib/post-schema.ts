import { z } from 'zod'

export const category = z.enum(['leetcode', 'typescript', 'react', 'nodejs', 'general'])
const translation = z.object({
  title: z.string().min(1).optional(),
  excerpt: z.string().optional(),
  content: z.string().optional(),
})
export const postSchema = z.object({
  title: z.string().min(1),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((date) => {
      const parsed = new Date(date + 'T00:00:00Z')
      return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date
    }, 'Invalid date'),
  excerpt: z.string().default(''),
  category: category.default('general'),
  tags: z.array(z.string()).default([]),
  translations: z.record(z.string(), translation).optional(),
})
