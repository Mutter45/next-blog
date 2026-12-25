'use client'

import PageMain from '@/components/PageMain'
import { Activity, CalendarDays, GitCommitHorizontal } from 'lucide-react'
import GitHubIcon from '@/components/GitHubIcon'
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
      <PageMain>
        <section className="mb-8 motion-safe:animate-[rise-in_.5s_ease-out_both]">
          <h1 className="mb-2.5 text-[clamp(2.3rem,5vw,4.25rem)] leading-[1.12] font-extrabold tracking-[-.06em]">
            {t('title')}
          </h1>
          <p className="leading-[1.7] text-secondary">{t('sampleNote')}</p>
        </section>
        <section className="mb-4 grid gap-4 min-[641px]:grid-cols-2" aria-label={t('title')}>
          <div className="rounded-2xl bg-panel shadow-panel flex items-center gap-4 p-5">
            <span className="grid size-[42px] shrink-0 place-items-center rounded-[10px] bg-accent text-accent-foreground">
              <GitCommitHorizontal size={22} />
            </span>
            <div>
              <p className="text-[.9rem] text-secondary">{t('totalCommits')}</p>
              <strong className="text-[2rem] leading-[1.15] font-[750] tracking-tighter">
                {String(stats.totalCommits).padStart(2, '0')}
              </strong>
            </div>
          </div>
          <div className="rounded-2xl bg-panel shadow-panel flex items-center gap-4 p-5">
            <span className="grid size-[42px] shrink-0 place-items-center rounded-[10px] bg-accent text-accent-foreground">
              <CalendarDays size={22} />
            </span>
            <div>
              <p className="text-[.9rem] text-secondary">{t('activeDays')}</p>
              <strong className="text-[2rem] leading-[1.15] font-[750] tracking-tighter">
                {String(stats.uniqueDays).padStart(2, '0')}
              </strong>
            </div>
          </div>
        </section>
        <section className="rounded-2xl bg-panel shadow-panel mb-10 p-[clamp(1.25rem,3vw,2rem)]">
          <div className="mb-[1.1rem] flex items-center justify-between gap-4 text-secondary">
            <h2 className="text-[clamp(1.4rem,2.4vw,2rem)] leading-[1.2] font-[750] tracking-[-.045em] text-foreground">
              {t('contributionGraph')}
            </h2>
            <Activity size={22} aria-hidden="true" />
          </div>
          <div className="overflow-x-auto pb-1">
            <div
              className="grid min-w-[650px] grid-flow-col auto-cols-[minmax(9px,1fr)] grid-rows-[repeat(7,minmax(9px,1fr))] gap-1"
              role="img"
              aria-label={t('contributionGraph')}
            >
              {days.map(({ date, count }) => (
                <span
                  key={date}
                  title={date + ': ' + count}
                  className={`aspect-square rounded-[3px] transition-transform hover:scale-125 ${count ? 'bg-primary' : 'bg-muted'}`}
                />
              ))}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-secondary [&_i]:size-2.5 [&_i]:rounded-xs">
            <span>{t('less')}</span>
            <i className="bg-muted" />
            <i className="bg-primary/45" />
            <i className="bg-primary" />
            <span>{t('more')}</span>
          </div>
        </section>
        <section>
          <div className="mb-[1.1rem] flex items-center justify-between gap-4 text-secondary">
            <h2 className="text-[clamp(1.4rem,2.4vw,2rem)] leading-[1.2] font-[750] tracking-[-.045em] text-foreground">
              {t('recentCommits')}
            </h2>
            <GitCommitHorizontal size={22} aria-hidden="true" />
          </div>
          {!commits.length && (
            <div className="rounded-2xl bg-panel shadow-panel flex items-center gap-4 p-5 text-secondary">
              <span className="grid size-[42px] shrink-0 place-items-center rounded-[10px] bg-accent text-accent-foreground">
                <GitHubIcon size={23} />
              </span>
              <p className="text-[.9rem] text-secondary">{t('noData')}</p>
            </div>
          )}
          <ul className="grid gap-3">
            {commits.map((commit) => (
              <li
                key={commit.sha}
                className="rounded-2xl bg-panel shadow-panel flex items-center gap-4 p-5 text-secondary wrap-anywhere"
              >
                <span className="size-[9px] shrink-0 rounded-full bg-primary" aria-hidden="true" />
                <div>
                  <a
                    className="font-semibold text-foreground hover:text-primary"
                    href={commit.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {commit.commit.message.split('\n')[0]}
                  </a>
                  <p className="mt-1 text-[.8rem]">
                    {commit.commit.author.date.slice(0, 10)} · <code>{commit.sha.slice(0, 7)}</code>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </PageMain>
      <Footer />
    </>
  )
}
