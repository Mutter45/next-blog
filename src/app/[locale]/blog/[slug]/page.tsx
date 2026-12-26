import { getPostData, getAllPostSlugs, getSortedPostsData } from '@/lib/posts'
import { pageMetadata } from '@/lib/metadata'
import { notFound } from 'next/navigation'
import BlogArticle from './BlogArticle'
import { cache } from 'react'
import Footer from '@/components/Footer'
import Header from '@/components/Header'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  return (await getAllPostSlugs()).map((slug) => ({ slug }))
}

const loadPost = cache(async function loadPost(slug: string, locale: string) {
  if (!(await getAllPostSlugs()).includes(slug)) notFound()
  return getPostData(slug, locale)
})

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params
  const post = await loadPost(slug, locale)
  return pageMetadata(locale, '/blog/' + slug, post.title, post.excerpt)
}

export default async function BlogPostPage({ params }: Props) {
  const { slug, locale } = await params
  const [post, posts] = await Promise.all([loadPost(slug, locale), getSortedPostsData(locale)])
  return (
    <>
      <Header />
      <BlogArticle post={post} posts={posts} />
      <Footer />
    </>
  )
}
