'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Check, ChevronDown, Monitor, Moon, Sun } from 'lucide-react'
import { useTranslations } from 'next-intl'

type Theme = 'light' | 'dark' | 'system'
const themes = [
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
  { value: 'system', icon: Monitor },
] as const
const query = '(prefers-color-scheme: dark)'

function getTheme(): Theme {
  try {
    const value = localStorage.getItem('theme')
    return value === 'light' || value === 'dark' || value === 'system' ? value : 'dark'
  } catch {
    return 'dark'
  }
}

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback)
  window.addEventListener('theme-change', callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener('theme-change', callback)
  }
}

export default function ThemeSwitcher() {
  const t = useTranslations('theme')
  const theme = useSyncExternalStore(subscribe, getTheme, () => 'dark' as Theme)
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const Icon = themes.find((option) => option.value === theme)!.icon

  useEffect(() => {
    const media = window.matchMedia(query)
    const apply = () => {
      document.documentElement.dataset.theme =
        theme === 'system' ? (media.matches ? 'dark' : 'light') : theme
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])

  useEffect(() => {
    if (!open) return
    menu.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus()
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  function selectTheme(value: Theme) {
    try {
      localStorage.setItem('theme', value)
      window.dispatchEvent(new Event('theme-change'))
    } catch {
      return
    }
    setOpen(false)
    trigger.current?.focus()
  }

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault()
          setOpen(false)
          trigger.current?.focus()
        }
        if (open && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
          event.preventDefault()
          const items = Array.from(
            menu.current?.querySelectorAll<HTMLButtonElement>('button') ?? [],
          )
          const current = items.indexOf(document.activeElement as HTMLButtonElement)
          const index =
            event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? items.length - 1
                : (current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
          items[index]?.focus()
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="group rounded-lg text-secondary transition-colors duration-200 hover:bg-primary/10 hover:text-foreground flex min-h-[38px] items-center gap-1 px-2.5 py-2 max-[351px]:px-1"
        aria-label={t('select')}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon size={18} />
        <ChevronDown size={13} className="transition-transform group-aria-expanded:rotate-180" />
      </button>
      {open && (
        <div
          ref={menu}
          className="absolute right-0 top-full mt-2 z-40 rounded-xl border border-border/45 bg-popover shadow-menu motion-safe:animate-[menu-in_.18s_ease-out_both] min-w-[172px] p-1.5"
          role="menu"
          aria-label={t('select')}
        >
          {themes.map(({ value, icon: OptionIcon }) => (
            <button
              key={value}
              type="button"
              role="menuitemradio"
              aria-checked={theme === value}
              className="rounded-lg text-secondary transition-colors duration-200 hover:bg-primary/10 hover:text-foreground flex w-full items-center gap-2.5 whitespace-nowrap px-3 py-2.5 text-left aria-checked:bg-muted aria-checked:text-foreground"
              onClick={() => selectTheme(value)}
            >
              <OptionIcon size={17} />
              <span>{t(value)}</span>
              {theme === value && <Check size={16} className="ml-auto text-primary" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
