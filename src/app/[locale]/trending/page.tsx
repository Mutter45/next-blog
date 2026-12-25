import PageMain from '@/components/PageMain'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { Link } from '@/i18n/navigation'
import { getTrending } from '@/lib/trending'
import { pageMetadata } from '@/lib/metadata'
import { ArrowUpRight, Star, TrendingUp } from 'lucide-react'
import ArchivePicker from './ArchivePicker'

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ date?: string; tab?: string }>
}
const title = (locale: string) => (locale === 'zh' ? 'GitHub 每日推荐' : 'GitHub Daily Picks')
const note = (locale: string) =>
  locale === 'zh'
    ? '每天北京时间 09:00 采集 GitHub Trending 日榜，按当日新增 Star 数选出前 10 名。'
    : 'Scheduled for 09:00 Beijing time. The top 10 from GitHub Trending, ranked by stars gained today.'
export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return pageMetadata(locale, '/trending', title(locale), note(locale))
}
export default async function Trending({ params, searchParams }: Props) {
  const { locale } = await params
  const zh = locale === 'zh'
  const { date, tab } = await searchParams
  const ai = tab === 'ai'
  const result = await getTrending(date)
  const day = result?.day
  const list = ai ? (day?.ai ?? []) : (day?.projects ?? [])
  const prev = ai ? result?.previous?.ai : result?.previous?.projects
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date())
  const historical = day && day.date !== result?.dates[0]
  const status = historical
    ? zh
      ? '历史快照'
      : 'Archived'
    : day?.date === today
      ? zh
        ? '今日已更新'
        : 'Updated today'
      : zh
        ? '今日待更新 · 展示最近一期'
        : 'Awaiting update · Latest available'
  const query = date ? '?date=' + encodeURIComponent(date) : ''
  const fmt = new Intl.NumberFormat(locale)
  return (
    <>
      <Header />
      <PageMain>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
          <h1 className="text-[clamp(2rem,5vw,4.2rem)] leading-[1.15] font-extrabold tracking-[-.055em]">
            {title(locale)}
          </h1>
          {day && (
            <ArchivePicker
              ai={ai}
              latest={zh ? '最新' : 'Latest'}
              dates={result.dates}
              date={day.date}
              label={zh ? '历史榜单' : 'Archive'}
            />
          )}
        </div>
        <p className="text-secondary">{note(locale)}</p>
        <nav
          aria-label={zh ? '榜单类型' : 'Rankings'}
          className="mt-6 inline-flex gap-1 rounded-2xl bg-muted/55 p-1"
        >
          {['all', 'ai'].map((key) => (
            <Link
              key={key}
              href={'/trending' + query + (key === 'ai' ? (query ? '&' : '?') + 'tab=ai' : '')}
              aria-current={ai === (key === 'ai') ? 'page' : undefined}
              className="rounded-xl px-5 py-2 font-semibold text-secondary transition-colors hover:text-foreground aria-[current=page]:bg-primary/15 aria-[current=page]:text-primary"
            >
              {key === 'ai' ? (zh ? 'AI 热门' : 'AI picks') : zh ? '综合热榜' : 'Overall'}
            </Link>
          ))}
        </nav>
        {ai && (
          <p className="mt-3 text-sm text-secondary">
            {zh
              ? '从完整日榜中按项目名称和简介识别 AI 相关项目，按新增 Star 排序。'
              : 'AI projects identified by name and description across the daily chart.'}
          </p>
        )}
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
                UTC+8
              </time>
              {day.date !== result.dates[0] && (
                <Link href={ai ? '/trending?tab=ai' : '/trending'}>
                  {zh ? '返回最新' : 'Latest'}
                </Link>
              )}
              <a href="https://github.com/trending?since=daily">GitHub Trending ↗</a>
            </div>
            {!list.length && (
              <p className="py-8">{zh ? '该期暂无 AI 榜单' : 'No AI chart for this date'}</p>
            )}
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
                          {zh && project.highlights && (
                            <b className="text-foreground">项目用途 · </b>
                          )}
                          {(zh && project.summary) || project.description}
                        </p>
                        {zh && project.highlights && project.audience && (
                          <div className="mb-3 space-y-2 leading-relaxed wrap-anywhere">
                            <p>
                              <b>技术亮点 · </b>
                              {project.highlights}
                            </p>
                            <p>
                              <b>适用人群 · </b>
                              {project.audience}
                            </p>
                            <small className="text-secondary">
                              README 解读 · {project.analysisModel}
                            </small>
                          </div>
                        )}
                        {zh && (
                          <p className="mb-4 leading-relaxed wrap-anywhere">
                            <b className="text-primary">推荐理由 · </b>
                            {project.reason ||
                              '当日新增 ' +
                                fmt.format(project.growth) +
                                ' 个 Star，在本期排名第 ' +
                                (i + 1) +
                                '。'}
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
                        {zh ? '当日新增 Star' : 'Stars gained'}
                        {prev && (
                          <p className="mt-2 text-xs">
                            {zh ? '较上期 ' : 'vs prior '}
                            {old < 0
                              ? zh
                                ? '新上榜'
                                : 'New'
                              : (old === i
                                  ? zh
                                    ? '持平'
                                    : 'Same'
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
            <p>
              {result
                ? zh
                  ? '该日期暂无记录。'
                  : 'No snapshot for that date.'
                : zh
                  ? '榜单暂时无法加载，请稍后重试。'
                  : 'Archive unavailable. Please retry later.'}
            </p>
            <Link href={ai ? '/trending?tab=ai' : '/trending'}>
              {zh ? '查看最新榜单' : 'Latest ranking'}
            </Link>
            <a href="https://github.com/trending?since=daily">GitHub Trending ↗</a>
          </div>
        )}
      </PageMain>
      <Footer />
    </>
  )
}
