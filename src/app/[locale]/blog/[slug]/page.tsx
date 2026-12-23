import { getPostData, getAllPostSlugs } from '@/lib/posts'
import { pageMetadata } from '@/lib/metadata'
import { notFound } from 'next/navigation'
import BlogPostClient from './BlogPostClient'
import Footer from '@/components/Footer'
import Header from '@/components/Header'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  return (await getAllPostSlugs()).map((slug) => ({ slug }))
}

async function loadPost(slug: string, locale: string) {
  if (!(await getAllPostSlugs()).includes(slug)) notFound()
  return getPostData(slug, locale)
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params
  const post = await loadPost(slug, locale)
  return pageMetadata(locale, '/blog/' + slug, post.title, post.excerpt)
}

export default async function BlogPostPage({ params }: Props) {
  const { slug, locale } = await params
  const post = await loadPost(slug, locale)
  return (
    <>
      <Header />
      <BlogPostClient post={post} />
      <Footer />
    </>
  )
}
