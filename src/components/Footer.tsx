'use client'

import { Activity, Rss } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'

export default function Footer() {
  const t = useTranslations('home')
  return (
    <footer className="mt-auto bg-card/30 text-secondary">
      <div className="mx-auto w-[calc(100%-3rem)] max-w-[1240px] max-[641px]:w-[calc(100%-2rem)] flex min-h-[72px] items-center justify-between gap-4 text-[.83rem] max-[641px]:flex-wrap max-[641px]:justify-center max-[641px]:py-4 max-[641px]:text-center">
        <div className="flex items-center gap-2 font-bold text-foreground">
          <Activity size={17} />
          <span>MUTTER / DEVLOG</span>
        </div>
        <p>{t('footer', { year: new Date().getFullYear() })}</p>
        <Link href="/feed.xml" className="flex items-center gap-1.5 hover:text-primary">
          <Rss size={15} /> RSS
        </Link>
      </div>
    </footer>
  )
}
