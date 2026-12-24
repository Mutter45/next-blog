import PageMain from '@/components/PageMain'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { pageMetadata } from '@/lib/metadata'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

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
      <PageMain spacing="compact">
        <h1 className="text-4xl font-bold mb-6">{t('title')}</h1>
        <p className="text-secondary mb-6">{t('description')}</p>
        <Link href="/blog" className="underline">
          {t('read')}
        </Link>
      </PageMain>
      <Footer />
    </>
  )
}
