'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Copy, List, X, ArrowUp } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { Section } from '@/lib/article'

export function CodeBlock({ language, children }: { language: string; children: ReactNode }) {
  const t = useTranslations('blog')
  const code = useRef<HTMLPreElement>(null)
  const [status, setStatus] = useState<'copyCode' | 'copied' | 'copyFailed'>('copyCode')
  useEffect(() => {
    if (status === 'copyCode') return
    const timer = setTimeout(() => setStatus('copyCode'), 2200)
    return () => clearTimeout(timer)
  }, [status])
  async function copy() {
    if (!code.current) return
    try {
      await navigator.clipboard.writeText(code.current.textContent.replace(/\n$/, ''))
      setStatus('copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(code.current)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      setStatus('copyFailed')
    }
  }
  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-panel">
      <div className="flex min-h-11 items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 text-sm text-secondary">
        <span className="font-mono">{language}</span>
        <button
          type="button"
          onClick={copy}
          className="flex min-h-11 items-center gap-2 hover:text-primary"
        >
          {status === 'copied' ? <Check size={15} /> : <Copy size={15} />}
          <span aria-live="polite">{t(status)}</span>
        </button>
      </div>
      <pre ref={code} tabIndex={0}>
        {children}
      </pre>
    </div>
  )
}

export function Reader({ sections, children }: { sections: Section[]; children: ReactNode }) {
  const t = useTranslations('blog')
  const [active, setActive] = useState('')
  const [showTop, setShowTop] = useState(false)
  const body = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const rail = useRef<HTMLElement>(null)

  useEffect(() => {
    const article = body.current!
    const headings = Array.from(article.querySelectorAll('h2[id],h3[id]'))
    let frame = 0
    function measure() {
      frame = 0
      const rect = article.getBoundingClientRect()
      const distance = Math.max(1, rect.height - window.innerHeight + 100)
      const progress = Math.min(1, Math.max(0, (100 - rect.top) / distance))
      if (bar.current) bar.current.style.transform = 'scaleX(' + progress + ')'
      setShowTop(window.scrollY > 400)
      const current = headings.findLast((h) => h.getBoundingClientRect().top <= 112)
      setActive(current?.id ?? headings[0]?.id ?? '')
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(article)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    measure()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [sections])

  useEffect(() => {
    const nav = rail.current
    const link = nav?.querySelector<HTMLElement>('[aria-current]')
    if (
      nav &&
      link &&
      (link.offsetTop < nav.scrollTop ||
        link.offsetTop + link.offsetHeight > nav.scrollTop + nav.clientHeight)
    ) {
      nav.scrollTop = link.offsetTop - nav.clientHeight / 2
    }
  }, [active])

  const links = sections.map(({ id, title, nested }) => (
    <a
      key={id}
      href={'#' + id}
      aria-current={active === id ? 'location' : undefined}
      onClick={() => dialog.current?.close()}
      className={
        'block border-l-2 border-border py-2 pr-2 text-secondary wrap-anywhere hover:text-foreground aria-[current]:border-primary aria-[current]:bg-primary/5 aria-[current]:font-semibold aria-[current]:text-primary ' +
        (nested ? 'pl-7 text-sm' : 'pl-3')
      }
    >
      {title}
    </a>
  ))
  return (
    <>
      <div
        ref={bar}
        aria-hidden
        className="fixed inset-x-0 top-0 z-40 h-0.75 origin-left bg-primary pointer-events-none"
        style={{ transform: 'scaleX(0)' }}
      />
      <div
        className={
          sections.length
            ? 'grid gap-10 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-14'
            : 'mx-auto max-w-4xl'
        }
      >
        <div ref={body} className="prose min-w-0 wrap-anywhere">
          {children}
        </div>
        {!!sections.length && (
          <>
            <aside className="sticky top-26 hidden self-start lg:block">
              <h2 className="mb-4 flex items-center gap-2 font-semibold">
                <List size={18} />
                {t('contents')}
              </h2>
              <nav
                ref={rail}
                aria-label={t('contents')}
                className="relative max-h-[calc(100dvh-10rem)] overflow-y-auto text-sm"
              >
                {links}
              </nav>
            </aside>
            <dialog
              data-contents=""
              ref={dialog}
              aria-label={t('contents')}
              className="fixed inset-x-0 top-auto bottom-0 mx-auto w-full max-w-xl rounded-t-3xl bg-popover px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-foreground shadow-menu backdrop:bg-black/45"
              onClick={(e) => {
                if (e.target === e.currentTarget) dialog.current?.close()
              }}
            >
              <div className="flex items-center justify-between py-3 font-semibold">
                {t('contents')}
                <button
                  aria-label={t('close')}
                  onClick={() => dialog.current?.close()}
                  className="grid size-11 place-items-center"
                >
                  <X size={20} />
                </button>
              </div>
              <nav className="max-h-[60dvh] overflow-y-auto overscroll-contain">{links}</nav>
            </dialog>
          </>
        )}
      </div>
      <div className="fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-20 grid gap-2">
        {!!sections.length && (
          <button
            aria-label={t('contents')}
            aria-haspopup="dialog"
            onClick={() => {
              dialog.current?.showModal()
              dialog.current
                ?.querySelector('[aria-current]')
                ?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
            }}
            className="grid size-11 place-items-center rounded-full bg-brand text-ink shadow-menu lg:hidden"
          >
            <List size={21} />
          </button>
        )}
        {showTop && (
          <button
            aria-label={t('backTop')}
            onClick={() => window.scrollTo({ top: 0 })}
            className="grid size-11 place-items-center rounded-full bg-popover shadow-menu hover:text-primary"
          >
            <ArrowUp size={20} />
          </button>
        )}
      </div>
    </>
  )
}
