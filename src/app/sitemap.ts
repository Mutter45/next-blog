import type { MetadataRoute } from 'next'
import { getSortedPostsData } from '@/lib/posts'
import { routing } from '@/i18n/routing'
import { siteUrl } from '@/lib/site'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getSortedPostsData()
  const base = siteUrl()
  return routing.locales.flatMap((locale) => [
    ...['', '/blog', '/trending', '/about', '/commits'].map((path) => ({
      url: base + '/' + locale + path,
    })),
    ...posts.map((post) => ({
      url: base + '/' + locale + '/blog/' + post.slug,
      lastModified: post.date,
    })),
  ])
}
