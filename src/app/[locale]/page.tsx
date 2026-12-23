import { pageMetadata } from '@/lib/metadata'
import HomeContent from './HomeContent'
import { getSortedPostsData } from '@/lib/posts'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return pageMetadata(
    locale,
    '',
    locale === 'zh' ? '代码与成长' : 'Code & Growth',
    locale === 'zh' ? '记录学习历程与技术分享' : 'Learning notes and technical articles',
  )
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const posts = await getSortedPostsData(locale)
  const stats = {
    leetcode: posts.filter((p) => p.category === 'leetcode').length,
    articles: posts.length,
    categories: new Set(posts.map((p) => p.category)).size,
    tags: new Set(posts.flatMap((p) => p.tags)).size,
  }
  return <HomeContent locale={locale} stats={stats} />
}
