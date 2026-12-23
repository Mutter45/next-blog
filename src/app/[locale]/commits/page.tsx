import { getRecentCommits, getCommitStats, getActivityDays } from '@/lib/github-api'
import CommitsPageClient from './CommitsPageClient'
import { getTranslations } from 'next-intl/server'
import { pageMetadata } from '@/lib/metadata'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'commits' })
  return pageMetadata(locale, '/commits', t('title'), t('sampleNote'))
}

export default async function CommitsPage() {
  const commits = await getRecentCommits()
  return (
    <CommitsPageClient
      commits={commits}
      stats={getCommitStats(commits)}
      days={getActivityDays(commits)}
    />
  )
}
