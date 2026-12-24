'use client'

import { Github } from 'lucide-react'
import { Link, usePathname } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import LanguageSwitcher from './LanguageSwitcher'
import ThemeSwitcher from './ThemeSwitcher'
import MutterMark from './MutterMark'
import PalettePicker from './PalettePicker'

const navLink =
  'rounded-lg text-secondary transition-colors duration-200 hover:bg-primary/10 hover:text-foreground relative px-3.5 py-2.5 text-[0.95rem] font-semibold max-[921px]:px-1.5 max-[421px]:text-sm aria-[current=page]:bg-primary/10 aria-[current=page]:text-foreground aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-1/4 aria-[current=page]:after:bottom-[3px] aria-[current=page]:after:h-0.5 aria-[current=page]:after:rounded aria-[current=page]:after:bg-primary'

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
    <header className="sticky top-0 z-30 bg-background/72 shadow-[0_6px_32px_rgb(0_0_0/.055)] backdrop-blur-[22px] backdrop-saturate-145">
      <nav
        className="relative mx-auto flex min-h-[72px] w-[calc(100%-3rem)] max-w-[1320px] items-center gap-6 max-[921px]:grid max-[921px]:grid-cols-[1fr_auto] max-[921px]:gap-1 max-[921px]:py-2.5 max-[921px]:w-[calc(100%-2rem)]"
        aria-label={t('home')}
      >
        <div className="flex items-center">
          <Link
            href="/"
            className="inline-flex items-center rounded-lg"
            aria-label={`Mutter · ${t('home')}`}
          >
            <MutterMark />
          </Link>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-1 max-[921px]:col-span-full max-[921px]:row-start-2 max-[921px]:ml-0 max-[921px]:gap-0">
          {showBackButton && (
            <Link href={backHref} className={navLink}>
              ← {backText || t('home')}
            </Link>
          )}
          {links.map(({ href, label }) => {
            const active = pathname === href || pathname.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                className={navLink}
                aria-current={active ? 'page' : undefined}
              >
                {label}
              </Link>
            )
          })}
        </div>
        <div className="flex items-center gap-1 max-[921px]:col-start-2 max-[921px]:row-start-1 max-[351px]:gap-0">
          <PalettePicker />
          <ThemeSwitcher />
          <LanguageSwitcher />
          <Link
            href="https://github.com/Mutter45"
            className="rounded-lg text-secondary transition-colors duration-200 hover:bg-primary/10 hover:text-foreground flex size-[38px] items-center justify-center max-[351px]:w-8"
            aria-label="GitHub"
          >
            <Github size={19} />
          </Link>
        </div>
      </nav>
    </header>
  )
}
