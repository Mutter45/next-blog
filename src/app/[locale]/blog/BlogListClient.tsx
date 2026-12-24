'use client'

import PageMain from '@/components/PageMain'
import { motion } from 'framer-motion'
import { Link } from '@/i18n/navigation'
import { useState } from 'react'
import { Calendar, Clock, ArrowRight, Code, BookOpen, Zap, Server } from 'lucide-react'
import { BlogPostMeta } from '@/lib/types'
import { useLocale, useTranslations } from 'next-intl'

interface BlogListProps {
  posts: BlogPostMeta[]
  initialCategory?: string
}

const categoryIcons = {
  leetcode: Zap,
  typescript: Code,
  react: BookOpen,
  nodejs: Server,
  general: BookOpen,
}

export default function BlogListClient({ posts, initialCategory = 'all' }: BlogListProps) {
  const t = useTranslations('blog')
  const locale = useLocale()
  const [category, setCategory] = useState(initialCategory)
  const [query, setQuery] = useState('')
  const filtered = posts.filter(
    (post) =>
      (category === 'all' || post.category === category) &&
      [post.title, post.excerpt, ...post.tags]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )

  return (
    <PageMain>
      {/* 页面标题 */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-8 text-left"
      >
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold text-primary mb-6">
          <span className="bg-title bg-clip-text text-transparent">{t('title')}</span>
        </h1>
        <p className="text-lg sm:text-xl text-secondary max-w-2xl">{t('subtitle')}</p>
      </motion.div>

      {/* 分类筛选 */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="mb-5 flex flex-wrap gap-2"
      >
        <button
          type="button"
          aria-pressed={category === 'all'}
          onClick={() => setCategory('all')}
          className="bg-panel shadow-panel aria-pressed:bg-accent aria-pressed:bg-none rounded-2xl px-6 py-3 text-primary"
        >
          {t('all')}
        </button>
        {Object.keys(categoryIcons).map((item) => {
          const Icon = categoryIcons[item as keyof typeof categoryIcons]
          const count = posts.filter((post) => post.category === item).length

          return (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-panel shadow-panel aria-pressed:bg-accent aria-pressed:bg-none text-primary hover:bg-muted transition-colors"
            >
              <Icon size={20} />
              <span className="capitalize">{item}</span>
              <span className="bg-muted px-3 py-1 rounded-full text-sm text-secondary">
                {count}
              </span>
            </button>
          )
        })}
      </motion.div>

      <div className="mb-6 max-w-lg">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('search')}
          aria-label={t('search')}
          className="w-full rounded-lg border border-transparent bg-card/80 p-3 text-foreground"
        />
      </div>
      {/* 博客列表 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {filtered.map((post, index) => {
          const Icon = categoryIcons[post.category]

          return (
            <motion.article
              key={post.slug}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className="min-w-0 rounded-2xl bg-panel p-6 shadow-panel transition-shadow duration-200 hover:shadow-lift sm:p-8"
            >
              {/* 分类标签 */}
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8  bg-accent rounded-full flex items-center justify-center">
                  <Icon size={16} className="text-accent-foreground" />
                </div>
                <span className="text-sm text-secondary capitalize">{post.category}</span>
              </div>

              {/* 标题 */}
              <h2 className="text-2xl font-bold text-foreground mb-4 line-clamp-2">{post.title}</h2>

              {/* 摘要 */}
              <p className="text-secondary mb-6 line-clamp-2">{post.excerpt}</p>

              {/* 标签 */}
              <div className="flex flex-wrap gap-2 mb-6">
                {post.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-muted rounded-full text-sm text-secondary"
                  >
                    {tag}
                  </span>
                ))}
                {post.tags.length > 3 && (
                  <span className="px-3 py-1 bg-muted rounded-full text-sm text-secondary">
                    +{post.tags.length - 3}
                  </span>
                )}
              </div>

              {/* 元信息 */}
              <div className="mb-6 flex flex-wrap items-center justify-between text-sm text-secondary">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Calendar size={16} />
                    <span>
                      {new Intl.DateTimeFormat(locale, {
                        dateStyle: 'medium',
                        timeZone: 'UTC',
                      }).format(new Date(post.date + 'T00:00:00Z'))}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={16} />
                    <span>
                      {post.readingTime} {t('readingTime')}
                    </span>
                  </div>
                </div>
              </div>

              {/* 阅读更多按钮 */}
              <Link
                href={`/blog/${post.slug}`}
                className="w-full bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:shadow-lg transition-all duration-200"
              >
                {t('readMore')}
                <ArrowRight size={16} />
              </Link>
            </motion.article>
          )
        })}
      </div>

      {/* 空状态 */}
      {filtered.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
          <BookOpen size={64} className="text-muted-foreground mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-primary mb-2">{t('noArticles')}</h3>
          <p className="text-muted-foreground">{t('noArticlesDesc')}</p>
        </motion.div>
      )}
    </PageMain>
  )
}
