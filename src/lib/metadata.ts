import type { Metadata } from 'next'
import { siteUrl } from './site'
import { routing } from '@/i18n/routing'

export function pageMetadata(
  locale: string,
  path: string,
  title: string,
  description: string,
): Metadata {
  const url = siteUrl() + '/' + locale + path
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: Object.fromEntries(
        routing.locales.map((lang) => [lang, siteUrl() + '/' + lang + path]),
      ),
      types: { 'application/rss+xml': siteUrl() + '/' + locale + '/feed.xml' },
    },
    openGraph: { title, description, url, type: 'website', locale },
  }
}
