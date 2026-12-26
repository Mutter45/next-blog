import fs from 'node:fs/promises'
import path from 'node:path'
import matter from 'gray-matter'
import { postSchema } from './post-schema'
import type { BlogPost, BlogPostMeta } from './types'
import { getReadingTime } from './reading-time'

const postsDirectory = path.join(process.cwd(), 'content/posts')
export async function getAllPostSlugs(): Promise<string[]> {
  return (await fs.readdir(postsDirectory))
    .filter((file) => /^[a-zA-Z0-9_-]+\.md$/.test(file))
    .map((file) => file.slice(0, -3))
}

async function readPost(slug: string, locale = 'zh') {
  if (!/^[a-zA-Z0-9_-]+$/.test(slug)) throw new Error('Invalid post slug')
  const source = await fs.readFile(path.join(postsDirectory, slug + '.md'), 'utf8')
  if (!/^---\r?\n/.test(source)) throw new Error('Invalid frontmatter: ' + slug)
  const parsed = matter(source)
  const result = postSchema.safeParse(parsed.data)
  if (!result.success) throw new Error('Invalid metadata for ' + slug + ': ' + result.error.message)
  const { translations, ...meta } = result.data
  const localized = translations?.[locale]
  let translatedBody = localized?.content
  if (
    !translatedBody &&
    localized &&
    locale !== 'zh' &&
    /^[a-z]{2}(?:-[A-Za-z]{2})?$/.test(locale)
  ) {
    try {
      translatedBody = await fs.readFile(
        path.join(process.cwd(), 'content/translations', locale, slug + '.md'),
        'utf8',
      )
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    }
  }
  const content = translatedBody || parsed.content
  return {
    ...meta,
    title: localized?.title ?? meta.title,
    excerpt: localized?.excerpt ?? meta.excerpt,
    slug,
    content,
    contentLocale: translatedBody ? locale : 'zh',
    readingTime: getReadingTime(content),
  }
}

export async function getSortedPostsData(locale = 'zh'): Promise<BlogPostMeta[]> {
  const posts = await Promise.all(
    (await getAllPostSlugs()).map(async (slug) => {
      const { content: _content, ...meta } = await readPost(slug, locale)
      void _content
      return meta
    }),
  )
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
}

export async function getPostData(slug: string, locale = 'zh'): Promise<BlogPost> {
  return readPost(slug, locale)
}

export async function getPostsByCategory(category: string): Promise<BlogPostMeta[]> {
  return (await getSortedPostsData()).filter((post) => post.category === category)
}
