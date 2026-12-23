'use client'

import { Activity, CalendarDays, GitCommitHorizontal, Github } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import type { GitHubCommit } from '@/lib/github'

interface Props {
  commits: GitHubCommit[]
  stats: { totalCommits: number; uniqueDays: number }
  days: Array<{ date: string; count: number }>
}

export default function CommitsPageClient({ commits, stats, days }: Props) {
  const t = useTranslations('commits')
  return (
    <>
      <Header />
      <main className="container page-main commits-page">
        <section className="page-intro">
          <h1>{t('title')}</h1>
          <p>{t('sampleNote')}</p>
        </section>
        <section className="metric-grid" aria-label={t('title')}>
          <div className="metric-card glass-card">
            <span className="metric-icon">
              <GitCommitHorizontal size={22} />
            </span>
            <div>
              <p>{t('totalCommits')}</p>
              <strong>{String(stats.totalCommits).padStart(2, '0')}</strong>
            </div>
          </div>
          <div className="metric-card glass-card">
            <span className="metric-icon">
              <CalendarDays size={22} />
            </span>
            <div>
              <p>{t('activeDays')}</p>
              <strong>{String(stats.uniqueDays).padStart(2, '0')}</strong>
            </div>
          </div>
        </section>
        <section className="activity-panel glass-card">
          <div className="panel-heading">
            <h2>{t('contributionGraph')}</h2>
            <Activity size={22} aria-hidden="true" />
          </div>
          <div className="activity-scroll">
            <div className="activity-grid" role="img" aria-label={t('contributionGraph')}>
              {days.map(({ date, count }) => (
                <span
                  key={date}
                  title={date + ': ' + count}
                  className={'activity-cell' + (count ? ' has-activity' : '')}
                />
              ))}
            </div>
          </div>
          <div className="activity-legend">
            <span>{t('less')}</span>
            <i />
            <i />
            <i />
            <span>{t('more')}</span>
          </div>
        </section>
        <section className="recent-panel">
          <div className="panel-heading">
            <h2>{t('recentCommits')}</h2>
            <GitCommitHorizontal size={22} aria-hidden="true" />
          </div>
          {!commits.length && (
            <div className="empty-state glass-card">
              <span className="empty-icon">
                <Github size={23} />
              </span>
              <p>{t('noData')}</p>
            </div>
          )}
          <ul className="commit-list">
            {commits.map((commit) => (
              <li key={commit.sha} className="commit-row glass-card">
                <span className="commit-marker" aria-hidden="true" />
                <div>
                  <a href={commit.html_url} target="_blank" rel="noopener noreferrer">
                    {commit.commit.message.split('\n')[0]}
                  </a>
                  <p>
                    {commit.commit.author.date.slice(0, 10)} · <code>{commit.sha.slice(0, 7)}</code>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  )
}
