import { getTranslations } from 'next-intl/server'
import { ArrowRight, BookOpen, Code2, Github, Zap } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { getTrending } from '@/lib/trending'
import TechOrbit from '@/components/TechOrbit'

type Stats = { leetcode: number; articles: number; categories: number; tags: number }

export default async function HomeContent({ locale, stats }: { locale: string; stats: Stats }) {
  const t = await getTranslations({ locale, namespace: 'home' })
  const latest = (await getTrending())?.day
  const pick = latest?.projects[0]
  const topics = [
    { key: 'leetcode', description: 'leetcodeDesc', icon: Zap, href: '/blog?category=leetcode' },
    { key: 'techLearning', description: 'techLearningDesc', icon: Code2, href: '/blog' },
    { key: 'codeCommits', description: 'codeCommitsDesc', icon: Github, href: '/commits' },
  ] as const
  return (
    <>
      <Header />
      <main className="container home-page">
        <section className="hero-panel">
          <div className="hero-copy">
            <h1 className="hero-title">{t('title')}</h1>
            <p className="hero-description">{t('subtitle')}</p>
            <div className="hero-actions">
              <Link href="/blog" className="action-primary">
                <BookOpen size={19} />
                {t('startReading')}
                <ArrowRight size={18} />
              </Link>
              <Link href="https://github.com/Mutter45" className="action-secondary">
                <Github size={19} />
                {t('viewCode')}
              </Link>
            </div>
          </div>
          <TechOrbit />
        </section>
        <section className="home-section">
          <div className="section-heading">
            <h2>{t('topicsTitle')}</h2>
          </div>
          <div className="topic-grid">
            {topics.map(({ key, description, icon: Icon, href }) => (
              <Link key={key} href={href} className="topic-card glass-card">
                <div className="topic-card-top">
                  <span className="topic-icon">
                    <Icon size={23} />
                  </span>
                </div>
                <h3>{t(key)}</h3>
                <p>{t(description)}</p>
                <span className="topic-arrow">
                  <ArrowRight size={19} />
                </span>
              </Link>
            ))}
          </div>
        </section>
        {latest && pick && (
          <Link className="daily-pick home-section" href="/trending">
            <span>
              {locale === 'zh' ? 'GitHub 每日推荐' : 'GitHub Daily Pick'} · {latest.date}
            </span>
            <strong>{pick.repo}</strong>
            <span>
              +{pick.growth.toLocaleString(locale)} ★ <ArrowRight size={18} />
            </span>
          </Link>
        )}
        <section className="home-section stats-section">
          <div className="section-heading">
            <h2>{t('statsTitle')}</h2>
          </div>
          <div className="stats-strip">
            {(['leetcode', 'articles', 'categories', 'tags'] as const).map((key) => (
              <div className="stat-item" key={key}>
                <strong>{String(stats[key]).padStart(2, '0')}</strong>
                <span>
                  {t(
                    'stats.' +
                      (key === 'categories' ? 'commits' : key === 'tags' ? 'passion' : key),
                  )}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
