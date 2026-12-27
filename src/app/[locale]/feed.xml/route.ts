import { getTranslations } from 'next-intl/server'
import { hasLocale } from 'next-intl'
import { routing } from '@/i18n/routing'
import { getSortedPostsData } from '@/lib/posts'
import { escapeXml, siteUrl } from '@/lib/site'

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return new Response('Not found', { status: 404 })
  const t = await getTranslations({ locale, namespace: 'home' })
  const posts = await getSortedPostsData(locale)
  const base = siteUrl() + '/' + locale
  const items = posts
    .map(
      (post) =>
        '<item><title>' +
        escapeXml(post.title) +
        '</title><link>' +
        escapeXml(base + '/blog/' + post.slug) +
        '</link><guid>' +
        escapeXml(base + '/blog/' + post.slug) +
        '</guid><description>' +
        escapeXml(post.excerpt) +
        '</description><pubDate>' +
        new Date(post.date + 'T00:00:00Z').toUTCString() +
        '</pubDate></item>',
    )
    .join('')
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>' +
    escapeXml(t('title')) +
    '</title><link>' +
    escapeXml(base + '/blog') +
    '</link><description>' +
    escapeXml(t('subtitle')) +
    '</description><language>' +
    locale +
    '</language>' +
    items +
    '</channel></rss>'
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
