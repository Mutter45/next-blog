'use client'

import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import GitHubIcon from '@/components/GitHubIcon'
import { Link, usePathname } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import LanguageSwitcher from './LanguageSwitcher'
import ThemeSwitcher from './ThemeSwitcher'
import MutterMark from './MutterMark'
import PalettePicker from './PalettePicker'

const navLink =
  'rounded-lg text-secondary transition-colors duration-200 hover:bg-primary/10 hover:text-foreground relative px-3.5 py-2.5 text-[0.95rem] font-semibold max-[921px]:aria-[current=page]:after:hidden max-[421px]:text-sm aria-[current=page]:bg-primary/10 aria-[current=page]:text-foreground aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-1/4 aria-[current=page]:after:bottom-[3px] aria-[current=page]:after:h-0.5 aria-[current=page]:after:rounded aria-[current=page]:after:bg-primary'

interface HeaderProps {
  showBackButton?: boolean
  backHref?: string
  backText?: string
}

export default function Header({ showBackButton = false, backHref = '/', backText }: HeaderProps) {
  const t = useTranslations('nav')
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: Event) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false)
    }
    const desktop = window.matchMedia('(min-width: 921px)')
    const close = () => setOpen(false)
    desktop.addEventListener('change', close)
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      desktop.removeEventListener('change', close)
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [open])

  const links = [
    { href: '/blog', label: t('blog') },
    { href: '/trending', label: t('trending') },
    { href: '/about', label: t('about') },
    { href: '/commits', label: t('commits') },
  ]
  return (
    <header className="sticky top-0 z-30 bg-background/72 shadow-[0_6px_32px_rgb(0_0_0/.055)] backdrop-blur-[22px] backdrop-saturate-145">
      <nav
        className="relative mx-auto flex min-h-[72px] w-[calc(100%-3rem)] max-w-[1320px] items-center gap-6 max-[921px]:min-h-16 max-[921px]:gap-1 max-[921px]:w-[calc(100%-2rem)] max-[380px]:w-[calc(100%-1rem)]"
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
        <div
          ref={menu}
          className="ml-auto max-[921px]:order-last max-[921px]:ml-0"
          onKeyDown={(event) => {
            if (open && event.key === 'Escape') {
              setOpen(false)
              trigger.current?.focus()
            }
          }}
        >
          <button
            ref={trigger}
            type="button"
            aria-label={t('menu')}
            aria-expanded={open}
            aria-controls="nav-links"
            onClick={() => setOpen(!open)}
            className="hidden size-10 place-items-center rounded-lg text-secondary aria-expanded:bg-primary/10 aria-expanded:text-primary max-[921px]:grid"
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
          <div
            id="nav-links"
            className={`flex flex-wrap items-center gap-1 max-[921px]:absolute max-[921px]:right-0 max-[921px]:top-full max-[921px]:w-56 max-[921px]:flex-col max-[921px]:items-stretch max-[921px]:rounded-xl max-[921px]:bg-popover max-[921px]:p-2 max-[921px]:shadow-menu max-[921px]:motion-safe:animate-[menu-in_.18s_ease-out_both] ${open ? '' : 'max-[921px]:hidden'}`}
          >
            {showBackButton && (
              <Link href={backHref} onClick={() => setOpen(false)} className={navLink}>
                ← {backText || t('home')}
              </Link>
            )}
            {links.map(({ href, label }) => {
              const active = pathname === href || pathname.startsWith(href + '/')
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={navLink}
                  aria-current={active ? 'page' : undefined}
                >
                  {label}
                </Link>
              )
            })}
          </div>
        </div>
        <div className="flex items-center gap-1 max-[921px]:ml-auto max-[381px]:gap-0 ">
          <PalettePicker />
          <ThemeSwitcher />
          <LanguageSwitcher />
          <Link
            href="https://github.com/Mutter45"
            className="rounded-lg text-secondary transition-colors duration-200 hover:bg-primary/10 hover:text-foreground flex size-[38px] items-center justify-center max-[351px]:w-8"
            aria-label="GitHub"
          >
            <GitHubIcon size={19} />
          </Link>
        </div>
      </nav>
    </header>
  )
}
