'use client'

import { Github } from 'lucide-react'
import { Link, usePathname } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import LanguageSwitcher from './LanguageSwitcher'
import ThemeSwitcher from './ThemeSwitcher'
import MutterMark from './MutterMark'
import PalettePicker from './PalettePicker'

interface HeaderProps {
  showBackButton?: boolean
  backHref?: string
  backText?: string
}

export default function Header({ showBackButton = false, backHref = '/', backText }: HeaderProps) {
  const t = useTranslations('nav')
  const pathname = usePathname()
  const links = [
    { href: '/blog', label: t('blog') },
    { href: '/trending', label: t('trending') },
    { href: '/about', label: t('about') },
    { href: '/commits', label: t('commits') },
  ]
  return (
    <header className="site-header">
      <nav className="site-nav" aria-label={t('home')}>
        <div className="brand-tools">
          <Link href="/" className="brand-link" aria-label={`Mutter · ${t('home')}`}>
            <MutterMark />
          </Link>
        </div>
        <div className="nav-links">
          {showBackButton && (
            <Link href={backHref} className="nav-link">
              ← {backText || t('home')}
            </Link>
          )}
          {links.map(({ href, label }) => {
            const active = pathname === href || pathname.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                className={'nav-link' + (active ? ' is-active' : '')}
                aria-current={active ? 'page' : undefined}
              >
                {label}
              </Link>
            )
          })}
        </div>
        <div className="nav-tools">
          <PalettePicker />
          <ThemeSwitcher />
          <LanguageSwitcher />
          <Link href="https://github.com/Mutter45" className="nav-icon" aria-label="GitHub">
            <Github size={19} />
          </Link>
        </div>
      </nav>
    </header>
  )
}
