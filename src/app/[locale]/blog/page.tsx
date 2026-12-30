import { pageMetadata } from '@/lib/metadata'
import { getSortedPostsData } from '@/lib/posts'
import BlogListClient from './BlogListClient'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'blog' })
  return pageMetadata(locale, '/blog', t('title'), t('subtitle'))
}

export default async function BlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ category?: string | string[] }>
}) {
  const { locale } = await params
  const { category } = await searchParams
  const posts = await getSortedPostsData(locale)

  return (
    <>
      <Header />
      <BlogListClient
        key={typeof category === 'string' ? category : 'all'}
        posts={posts}
        initialCategory={
          typeof category === 'string' && posts.some((post) => post.category === category)
            ? category
            : 'all'
        }
      />
      <Footer />
    </>
  )
}
