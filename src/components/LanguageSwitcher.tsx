'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Globe } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useRouter, usePathname } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'

export default function LanguageSwitcher() {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const locale = useLocale()
  const t = useTranslations('nav')

  const languageNames = {
    zh: { name: '中文', flag: '🇨🇳' },
    en: { name: 'English', flag: '🇺🇸' },
  }

  const currentLanguage = languageNames[locale as keyof typeof languageNames]

  const switchLanguage = (newLocale: string) => {
    // Article translations can have different headings and section counts.
    const hash =
      newLocale !== locale && window.location.hash.startsWith('#section-')
        ? ''
        : window.location.hash
    router.replace(pathname + window.location.search + hash, {
      locale: newLocale as 'zh' | 'en',
    })
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <motion.button
        type="button"
        aria-label={t('language')}
        aria-expanded={isOpen}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="rounded-lg text-secondary transition-colors duration-200 hover:bg-primary/10 hover:text-foreground flex items-center gap-2 px-3 py-2"
      >
        <Globe size={16} />
        {/* <span>{currentLanguage?.flag}</span> */}
        <span className="hidden sm:inline">{currentLanguage?.name}</span>
      </motion.button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="absolute right-0 top-full mt-2 z-40 rounded-xl border border-border/45 bg-popover shadow-menu motion-safe:animate-[menu-in_.18s_ease-out_both] min-w-30 py-2"
        >
          {routing.locales.map((loc) => {
            const lang = languageNames[loc as keyof typeof languageNames]
            return (
              <button
                key={loc}
                onClick={() => switchLanguage(loc)}
                className="rounded-lg text-secondary transition-colors duration-200 hover:bg-primary/10 hover:text-foreground flex w-full items-center gap-2 px-4 py-2 text-left"
              >
                {/* <span>{lang.flag}</span> */}
                <span>{lang.name}</span>
              </button>
            )
          })}
        </motion.div>
      )}
    </div>
  )
}
