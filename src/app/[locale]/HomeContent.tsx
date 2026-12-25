import PageMain from '@/components/PageMain'
import { getTranslations } from 'next-intl/server'
import { ArrowRight, BookOpen, Code2, Zap } from 'lucide-react'
import GitHubIcon from '@/components/GitHubIcon'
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
    { key: 'codeCommits', description: 'codeCommitsDesc', icon: GitHubIcon, href: '/commits' },
  ] as const
  return (
    <>
      <Header />
      <PageMain spacing="home">
        <section className="grid min-h-[330px] grid-cols-[1.1fr_.9fr] items-center gap-6 pt-4 pb-10 max-[801px]:min-h-[260px] max-[801px]:grid-cols-[1fr_.8fr] max-[641px]:grid-cols-1 max-[641px]:gap-2 max-[641px]:pb-6">
          <div className="motion-safe:animate-[rise-in_.7s_cubic-bezier(.22,1,.36,1)_both]">
            <h1 className="mb-4 text-[clamp(3rem,7.2vw,6.5rem)] leading-[1.06] font-[850] tracking-[-.075em] max-[641px]:text-[clamp(2.8rem,11vw,4rem)]">
              {t('title')}
            </h1>
            <p className="max-w-[34rem] text-[clamp(1.05rem,1.7vw,1.35rem)] leading-[1.65] text-secondary">
              {t('subtitle')}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/blog"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg px-[1.15rem] py-[.7rem] font-[650] transition duration-200 motion-safe:hover:-translate-y-[3px] bg-brand text-ink shadow-[0_5px_20px_hsl(var(--primary)/.14)]"
              >
                <BookOpen size={19} />
                {t('startReading')}
                <ArrowRight size={18} />
              </Link>
              <Link
                href="https://github.com/Mutter45"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg px-[1.15rem] py-[.7rem] font-[650] transition duration-200 motion-safe:hover:-translate-y-[3px] bg-muted/65 hover:bg-muted"
              >
                <GitHubIcon size={19} />
                {t('viewCode')}
              </Link>
            </div>
          </div>
          <TechOrbit />
        </section>
        <section className="mt-[clamp(2rem,4vw,3.5rem)]">
          <div className="mb-[1.1rem] flex items-center justify-between gap-4 text-secondary">
            <h2 className="text-[clamp(1.4rem,2.4vw,2rem)] leading-[1.2] font-[750] tracking-[-.045em] text-foreground">
              {t('topicsTitle')}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 min-[641px]:grid-cols-2 min-[801px]:grid-cols-3">
            {topics.map(({ key, description, icon: Icon, href }) => (
              <Link
                key={key}
                href={href}
                className="rounded-2xl bg-panel shadow-panel group animate-card-enter relative block min-h-[175px] p-6 transition duration-250 hover:shadow-lift motion-safe:hover:-translate-y-1"
              >
                <div className="mb-4">
                  <span className="grid size-[42px] shrink-0 place-items-center rounded-[10px] bg-accent text-accent-foreground">
                    <Icon size={23} />
                  </span>
                </div>
                <h3 className="mb-1 text-[1.3rem] font-[750]">{t(key)}</h3>
                <p className="pr-4 text-[.95rem] leading-relaxed text-secondary">
                  {t(description)}
                </p>
                <span className="absolute right-5 bottom-5 text-secondary transition group-hover:text-primary motion-safe:group-hover:translate-x-1">
                  <ArrowRight size={19} />
                </span>
              </Link>
            ))}
          </div>
        </section>
        {latest && pick && (
          <Link
            className="mt-[clamp(2rem,4vw,3.5rem)] flex flex-wrap items-center gap-4 rounded-2xl bg-linear-[115deg,hsl(var(--primary)/.11),transparent] p-6"
            href="/trending"
          >
            <span>
              {locale === 'zh' ? 'GitHub 每日推荐' : 'GitHub Daily Pick'} · {latest.date}
            </span>
            <strong className="text-[1.4rem] wrap-anywhere">{pick.repo}</strong>
            <span className="ml-auto flex items-center gap-2 font-bold text-primary">
              +{pick.growth.toLocaleString(locale)} ★ <ArrowRight size={18} />
            </span>
          </Link>
        )}
        <section className="mt-[clamp(2rem,4vw,3.5rem)]">
          <div className="mb-[1.1rem] flex items-center justify-between gap-4 text-secondary">
            <h2 className="text-[clamp(1.4rem,2.4vw,2rem)] leading-[1.2] font-[750] tracking-[-.045em] text-foreground">
              {t('statsTitle')}
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 min-[641px]:grid-cols-4">
            {(['leetcode', 'articles', 'categories', 'tags'] as const).map((key) => (
              <div
                className="flex flex-col gap-1 py-3 before:mb-2 before:h-0.5 before:w-6 before:rounded before:bg-primary/70"
                key={key}
              >
                <strong className="text-[2rem] leading-[1.15] font-[750] tracking-tighter">
                  {String(stats[key]).padStart(2, '0')}
                </strong>
                <span className="text-[.9rem] text-secondary">
                  {t(
                    'stats.' +
                      (key === 'categories' ? 'commits' : key === 'tags' ? 'passion' : key),
                  )}
                </span>
              </div>
            ))}
          </div>
        </section>
      </PageMain>
      <Footer />
    </>
  )
}
