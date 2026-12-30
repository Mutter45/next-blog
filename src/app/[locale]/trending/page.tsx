import PageMain from '@/components/PageMain'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { Link } from '@/i18n/navigation'
import { getTrending } from '@/lib/trending'
import { pageMetadata } from '@/lib/metadata'
import { ArrowUpRight, Star, TrendingUp } from 'lucide-react'
import ArchivePicker from './ArchivePicker'
import { getTranslations } from 'next-intl/server'

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ date?: string; tab?: string }>
}
export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'trending' })
  return pageMetadata(locale, '/trending', t('title'), t('note'))
}
export default async function Trending({ params, searchParams }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'trending' })
  const { date, tab } = await searchParams
  const ai = tab === 'ai'
  const result = await getTrending(date)
  const day = result?.day
  const list = ai ? (day?.ai ?? []) : (day?.projects ?? [])
  const prev = ai ? result?.previous?.ai : result?.previous?.projects
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date())
  const historical = day && day.date !== result?.dates[0]
  const status = historical
    ? t('archived')
    : day?.date === today
      ? t('updatedToday')
      : t('awaitingUpdate')
  const query = date ? '?date=' + encodeURIComponent(date) : ''
  const fmt = new Intl.NumberFormat(locale)
  return (
    <>
      <Header />
      <PageMain>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
          <h1 className="text-[clamp(2rem,5vw,4.2rem)] leading-[1.15] font-extrabold tracking-[-.055em]">
            {t('title')}
          </h1>
          {day && (
            <ArchivePicker
              ai={ai}
              latest={t('latest')}
              dates={result.dates}
              date={day.date}
              label={t('archive')}
            />
          )}
        </div>
        <p className="text-secondary">{t('note')}</p>
        <nav
          aria-label={t('rankings')}
          className="mt-6 inline-flex gap-1 rounded-2xl bg-muted/55 p-1"
        >
          {['all', 'ai'].map((key) => (
            <Link
              key={key}
              href={'/trending' + query + (key === 'ai' ? (query ? '&' : '?') + 'tab=ai' : '')}
              aria-current={ai === (key === 'ai') ? 'page' : undefined}
              className="rounded-xl px-5 py-2 font-semibold text-secondary transition-colors hover:text-foreground aria-[current=page]:bg-primary/15 aria-[current=page]:text-primary"
            >
              {key === 'ai' ? t('aiPicks') : t('overall')}
            </Link>
          ))}
        </nav>
        {ai && <p className="mt-3 text-sm text-secondary">{t('aiDescription')}</p>}
        {day ? (
          <>
            <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-2.5 text-[.9rem] text-secondary [&_a]:text-primary">
              <span className="text-primary">{status}</span>
              <time dateTime={day.capturedAt}>
                {day.date} ·{' '}
                {new Intl.DateTimeFormat('en-GB', {
                  hour: '2-digit',
                  minute: '2-digit',
                  timeZone: 'Asia/Shanghai',
                }).format(new Date(day.capturedAt))}{' '}
                {t('utcOffset')}
              </time>
              {day.date !== result.dates[0] && (
                <Link href={ai ? '/trending?tab=ai' : '/trending'}>{t('returnLatest')}</Link>
              )}
              <a href="https://github.com/trending?since=daily">{t('githubTrending')}</a>
            </div>
            {!list.length && <p className="py-8">{t('noAiForDate')}</p>}
            <ol className="space-y-4">
              {list.map((project, i) => {
                const old = prev?.findIndex((p) => p.repo === project.repo) ?? -1
                const delta = prev && old >= 0 ? project.growth - prev[old].growth : 0
                return (
                  <li
                    key={project.repo}
                    className="first:[&_a]:bg-linear-[115deg,hsl(var(--primary)/.105),hsl(var(--card))_75%] first:[&_a>span]:text-primary"
                  >
                    <a
                      className="group grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-2.5 rounded-2xl bg-card/75 px-3 py-5 transition-shadow hover:ring-1 hover:ring-primary/25 focus-visible:ring-2 focus-visible:ring-primary min-[721px]:grid-cols-[3.5rem_minmax(0,1fr)_10rem] min-[721px]:gap-7 min-[721px]:py-7 min-[721px]:px-5"
                      href={'https://github.com/' + project.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="font-mono text-lg font-semibold text-secondary min-[721px]:text-2xl">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <h2 className="text-[clamp(1.2rem,2.2vw,1.75rem)] font-bold tracking-tight wrap-anywhere group-hover:text-primary">
                          {project.repo}
                          <ArrowUpRight className="ml-1.5 inline" size={20} />
                        </h2>
                        <p className="mt-2 mb-3.5 leading-[1.65] wrap-anywhere text-secondary">
                          {locale === 'zh' && project.highlights && (
                            <b className="text-foreground">{t('projectUse')} · </b>
                          )}
                          {(locale === 'zh' && project.summary) || project.description}
                        </p>
                        {locale === 'zh' && project.highlights && project.audience && (
                          <div className="mb-3 space-y-2 leading-relaxed wrap-anywhere">
                            <p>
                              <b>{t('highlights')} · </b>
                              {project.highlights}
                            </p>
                            <p>
                              <b>{t('audience')} · </b>
                              {project.audience}
                            </p>
                            {project.analysisModel && (
                              <small className="text-secondary">
                                {t('readmeAnalysis', { model: project.analysisModel })}
                              </small>
                            )}
                          </div>
                        )}
                        {locale === 'zh' && (
                          <p className="mb-4 leading-relaxed wrap-anywhere">
                            <b className="text-primary">{t('recommendationReason')} · </b>
                            {project.reason ||
                              t('reasonFallback', {
                                growth: fmt.format(project.growth),
                                rank: i + 1,
                              })}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-5 text-[.9rem] text-secondary [&_span]:flex [&_span]:items-center [&_span]:gap-2.5">
                          {project.language && <span>{project.language}</span>}
                          <span>
                            <Star size={15} />
                            {fmt.format(project.stars)}
                          </span>
                        </div>
                      </div>
                      <div className="text-sm text-secondary max-[721px]:col-start-2 min-[721px]:text-right">
                        <strong className="inline-flex flex-wrap items-center justify-end gap-2.5 align-middle text-lg text-primary tabular-nums max-[721px]:mr-2.5 min-[721px]:flex min-[721px]:text-[1.6rem]">
                          <TrendingUp className="max-[721px]:w-4.5" />+{fmt.format(project.growth)}
                        </strong>
                        {t('starsGained')}
                        {prev && (
                          <p className="mt-2 text-xs">
                            {t('vsPrior')}{' '}
                            {old < 0
                              ? t('new')
                              : (old === i
                                  ? t('same')
                                  : (old > i ? '↑' : '↓') + Math.abs(old - i)) +
                                ' · ' +
                                (delta > 0 ? '+' : '') +
                                fmt.format(delta) +
                                ' ★'}
                          </p>
                        )}
                        <div className="mt-3 h-1 overflow-hidden rounded-full bg-foreground/8">
                          <div
                            className="h-full rounded-full bg-linear-to-r from-primary/40 to-primary"
                            style={{
                              width: (project.growth / Math.max(1, list[0].growth)) * 100 + '%',
                            }}
                          />
                        </div>
                      </div>
                    </a>
                  </li>
                )
              })}
            </ol>
          </>
        ) : (
          <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-2.5 text-[.9rem] text-secondary [&_a]:text-primary">
            <p>{result ? t('noSnapshot') : t('unavailable')}</p>
            <Link href={ai ? '/trending?tab=ai' : '/trending'}>{t('latestRanking')}</Link>
            <a href="https://github.com/trending?since=daily">{t('githubTrending')}</a>
          </div>
        )}
      </PageMain>
      <Footer />
    </>
  )
}
