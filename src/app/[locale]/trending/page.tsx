import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { Link } from '@/i18n/navigation'
import { getTrending } from '@/lib/trending'
import { pageMetadata } from '@/lib/metadata'
import { ArrowUpRight, Star, TrendingUp } from 'lucide-react'
import ArchivePicker from './ArchivePicker'
import './trending.css'

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ date?: string }> }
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
  const { date } = await searchParams
  const result = await getTrending(date)
  const day = result?.day
  const fmt = new Intl.NumberFormat(locale)
  return (
    <>
      <Header />
      <main className="container page-main trends">
        <div className="trends-head">
          <h1>{title(locale)}</h1>
          {day && (
            <ArchivePicker
              dates={result.dates}
              date={day.date}
              label={zh ? '历史榜单' : 'Archive'}
            />
          )}
        </div>
        <p>{note(locale)}</p>
        {day ? (
          <>
            <div className="trends-meta">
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
                <Link href="/trending">{zh ? '返回最新' : 'Latest'}</Link>
              )}
              <a href="https://github.com/trending?since=daily">GitHub Trending ↗</a>
            </div>
            <ol>
              {day.projects.map((project, i) => (
                <li key={project.repo}>
                  <a
                    className="trend-row"
                    href={'https://github.com/' + project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="trend-rank">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h2>
                        {project.repo}
                        <ArrowUpRight size={20} />
                      </h2>
                      <p>{project.description}</p>
                      <div className="trend-facts">
                        {project.language && <span>{project.language}</span>}
                        <span>
                          <Star size={15} />
                          {fmt.format(project.stars)}
                        </span>
                      </div>
                    </div>
                    <div className="trend-growth">
                      <strong>
                        <TrendingUp />+{fmt.format(project.growth)}
                      </strong>
                      {zh ? '当日新增 Star' : 'Stars gained'}
                      <div>
                        <div
                          style={{
                            width:
                              (project.growth / Math.max(1, day.projects[0].growth)) * 100 + '%',
                          }}
                        />
                      </div>
                    </div>
                  </a>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <div className="trends-meta">
            <p>
              {result
                ? zh
                  ? '该日期暂无记录。'
                  : 'No snapshot for that date.'
                : zh
                  ? '榜单暂时无法加载，请稍后重试。'
                  : 'Archive unavailable. Please retry later.'}
            </p>
            <Link href="/trending">{zh ? '查看最新榜单' : 'Latest ranking'}</Link>
            <a href="https://github.com/trending?since=daily">GitHub Trending ↗</a>
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}
