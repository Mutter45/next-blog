import PageMain from '@/components/PageMain'
import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { pageMetadata } from '@/lib/metadata'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { ArrowUpRight, ArrowRight } from 'lucide-react'

const github = 'https://github.com/Mutter45'
const projects = [
  ['vue-create-print', 'print'],
  ['wework-bot-cli', 'bot'],
  ['next-blog', 'blog'],
] as const

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'about' })
  return pageMetadata(locale, '/about', t('title'), t('description'))
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'about' })
  return (
    <>
      <Header />
      <PageMain>
        <article className="mx-auto max-w-5xl space-y-12">
          <header className="max-w-3xl">
            <div className="flex items-center gap-4 sm:gap-7">
              <Image
                src="/mutter-avatar.png"
                alt=""
                width={128}
                height={128}
                loading="eager"
                className="size-20 shrink-0 rounded-full object-cover shadow-panel sm:size-32"
              />
              <div>
                <h1 className="text-[clamp(1.3rem,5.5vw,3.5rem)] leading-tight font-bold tracking-tight">
                  {t('hello')}
                </h1>
                <a
                  href={github}
                  className="mt-2 inline-flex items-center gap-2 text-secondary hover:text-foreground hover:underline"
                >
                  GitHub · @Mutter45 <ArrowUpRight size={16} aria-hidden />
                </a>
              </div>
            </div>
            <p className="mt-7 text-lg leading-8">{t('description')}</p>
            <p className="mt-3 text-lg leading-8">{t('story')}</p>
          </header>
          <section>
            <h2 className="mb-5 text-2xl font-bold">{t('projects')}</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {projects.map(([repo, key]) => (
                <a
                  key={repo}
                  href={`${github}/${repo}`}
                  className="rounded-2xl bg-panel p-6 shadow-panel transition-shadow hover:shadow-lift"
                >
                  <h3 className="flex items-center justify-between gap-2 text-lg font-bold">
                    {repo}
                    <ArrowUpRight size={18} aria-hidden />
                  </h3>
                  <p className="mt-3 leading-7 text-secondary">{t(key)}</p>
                </a>
              ))}
            </div>
          </section>
          <section className="max-w-3xl">
            <h2 className="text-2xl font-bold">{t('writing')}</h2>
            <p className="mt-4 leading-8 text-secondary">{t('note')}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 font-medium">
              <Link
                href="/blog/ai-assisted-blog-redesign"
                className="inline-flex items-center gap-2 hover:underline"
              >
                {t('redesign')} <ArrowRight size={17} aria-hidden />
              </Link>
              <Link href="/blog" className="underline underline-offset-4">
                {t('read')}
              </Link>
            </div>
          </section>
        </article>
      </PageMain>
      <Footer />
    </>
  )
}
