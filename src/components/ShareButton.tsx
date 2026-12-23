'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Share2 } from 'lucide-react'

export default function ShareButton({ className = '' }: { className?: string }) {
  const t = useTranslations('blog')
  const [status, setStatus] = useState('')
  async function share() {
    setStatus('')
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url: window.location.href })
        return
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href)
      setStatus(t('linkCopied'))
    } catch {
      setStatus(t('copyFailed'))
    }
  }
  return (
    <span className="inline-flex flex-col items-center">
      <button type="button" className={className} onClick={share}>
        <Share2 size={18} />
        {t('share')}
      </button>
      <span role="status" className="text-sm">
        {status}
      </span>
    </span>
  )
}
