'use client'

import { Activity, Rss } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'

export default function Footer() {
  const t = useTranslations('home')
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Activity size={17} />
          <span>MUTTER / DEVLOG</span>
        </div>
        <p>{t('footer', { year: new Date().getFullYear() })}</p>
        <Link href="/feed.xml" className="footer-feed">
          <Rss size={15} /> RSS
        </Link>
      </div>
    </footer>
  )
}
