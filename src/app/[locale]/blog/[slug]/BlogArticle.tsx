import Community from '@/components/Community'
import { Fragment, jsx, jsxs } from 'react/jsx-runtime'
import { toJsxRuntime } from 'hast-util-to-jsx-runtime'
import { parseArticle, readingLinks } from '@/lib/article'
import { Reader, CodeBlock } from './Reader'

import PageMain from '@/components/PageMain'
import { Link } from '@/i18n/navigation'
import ShareButton from '@/components/ShareButton'
import { Calendar, Clock, Tag, Code, BookOpen, Zap, Server } from 'lucide-react'
import type { BlogPost, BlogPostMeta } from '@/lib/types'
import { useLocale, useTranslations } from 'next-intl'

interface BlogPostProps {
  posts: BlogPostMeta[]
  post: BlogPost
}

const categoryIcons = {
  leetcode: Zap,
  typescript: Code,
  react: BookOpen,
  nodejs: Server,
  general: BookOpen,
}

export default function BlogArticle({ post, posts }: BlogPostProps) {
  const t = useTranslations('blog')
  const locale = useLocale()
  const { tree, sections } = parseArticle(post.content)
  const { older, newer, related } = readingLinks(posts, post)
  const content = toJsxRuntime(tree, {
    Fragment,
    jsx,
    jsxs,
    passNode: true,
    components: {
      pre({ node, children }) {
        return (
          <CodeBlock language={String(node?.properties.dataLanguage ?? 'text')}>
            {children}
          </CodeBlock>
        )
      },
    },
  })
  const Icon = categoryIcons[post.category]

  return (
    <PageMain>
      <article className="mx-auto max-w-6xl">
        {/* 文章头部 */}
        <header className="mx-auto mb-9 max-w-4xl text-center motion-safe:animate-[rise-in_.5s_ease-out_both]">
          {/* 分类标签 */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
              <Icon size={20} className="text-accent-foreground" />
            </div>
            <span className="text-lg text-secondary capitalize">{post.category}</span>
          </div>

          {/* 标题 */}
          <h1 className="wrap-anywhere text-3xl md:text-5xl font-bold text-primary mb-6 leading-tight">
            {post.title}
          </h1>

          {/* 摘要 */}
          <p className="text-lg sm:text-xl text-secondary mb-6 max-w-3xl mx-auto">{post.excerpt}</p>

          {/* 元信息 */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm sm:text-base text-secondary mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={20} />
              <span>{new Date(post.date).toISOString().split('T')[0]}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={20} />
              <span>
                {post.readingTime} {t('readingTime')}
              </span>
            </div>
            <ShareButton className="flex items-center gap-2 hover:text-secondary transition-colors" />
          </div>

          {/* 标签 */}
          <div className="flex flex-wrap justify-center gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1.5 bg-muted rounded-full text-sm text-secondary transition-colors"
              >
                <Tag size={14} className="inline mr-1" />
                {locale === 'en' && !tag.includes('.') && t.has('tagNames.' + tag)
                  ? t('tagNames.' + tag)
                  : tag}
              </span>
            ))}
          </div>
        </header>

        {post.contentLocale && post.contentLocale !== locale && (
          <p role="note" className="text-secondary mb-4">
            {t('originalLanguage')}
          </p>
        )}
        <Reader sections={sections}>{content}</Reader>
        <footer className="mx-auto mt-14 max-w-4xl space-y-9 border-t border-border pt-8">
          <Community key={post.slug} slug={post.slug} />
          {(older || newer) && (
            <nav aria-label={t('navigation')} className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  ['previous', older],
                  ['next', newer],
                ] as const
              ).map(
                ([label, item]) =>
                  item && (
                    <Link
                      key={label}
                      href={'/blog/' + item.slug}
                      className={
                        'group grid gap-2 rounded-2xl bg-panel p-5 shadow-panel hover:shadow-lift ' +
                        (label === 'next' ? 'sm:col-start-2 sm:text-right' : '')
                      }
                    >
                      <span className="text-sm text-secondary">{t(label)}</span>
                      <span className="font-semibold group-hover:text-primary">{item.title}</span>
                    </Link>
                  ),
              )}
            </nav>
          )}
          {related.length > 0 && (
            <section>
              <h2 className="mb-3 text-xl font-bold">{t('related')}</h2>
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={'/blog/' + item.slug}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-4 hover:text-primary"
                >
                  <span className="font-medium">{item.title}</span>
                  <span className="text-sm text-secondary">
                    {item.readingTime} {t('readingTime')}
                  </span>
                </Link>
              ))}
            </section>
          )}
          <div className="text-center">
            <p className="text-secondary mb-6">{t('thanks')}</p>

            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/blog"
                className="bg-primary text-primary-foreground px-8 py-3 rounded-full font-semibold hover:shadow-lg transition-all duration-200"
              >
                {t('viewMore')}
              </Link>

              <ShareButton className="bg-muted text-foreground px-8 py-3 rounded-full font-semibold flex items-center gap-2" />
            </div>
          </div>
        </footer>
      </article>
    </PageMain>
  )
}
