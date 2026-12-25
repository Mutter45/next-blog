'use client'

import { useEffect, useRef, useState } from 'react'
import { CalendarDays, Check, ChevronDown } from 'lucide-react'
import { Link } from '@/i18n/navigation'

export default function ArchivePicker({
  ai,
  dates,
  date,
  label,
  latest,
}: {
  ai: boolean
  dates: string[]
  date: string
  label: string
  latest: string
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const outside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])

  return (
    <div
      ref={root}
      className="relative max-sm:w-full"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        aria-expanded={open}
        aria-controls="archive-dates"
        onClick={() => setOpen(!open)}
        className="group flex w-full items-center gap-2.5 rounded-xl bg-muted/65 px-4 py-3 text-sm font-medium text-secondary transition-colors hover:bg-muted aria-expanded:bg-primary/10 aria-expanded:text-primary"
      >
        <CalendarDays size={17} className="text-primary" />
        {label}
        <span className="ml-auto pl-2 font-semibold text-foreground tabular-nums">{date}</span>
        <ChevronDown size={16} className="transition-transform group-aria-expanded:rotate-180" />
      </button>
      {open && (
        <nav
          id="archive-dates"
          aria-label={label}
          className="absolute inset-x-0 top-full z-20 mt-2 max-h-[min(45dvh,20rem)] overflow-y-auto overscroll-contain rounded-2xl bg-popover p-1.5 text-sm shadow-menu ring-1 ring-foreground/5 motion-safe:animate-[menu-in_.18s_ease-out_both]"
        >
          {dates.map((d, index) => (
            <Link
              key={d}
              prefetch={false}
              href={'/trending?date=' + d + (ai ? '&tab=ai' : '')}
              aria-current={d === date ? 'date' : undefined}
              onClick={() => {
                setOpen(false)
                trigger.current?.focus()
              }}
              className="flex items-center gap-2 rounded-xl px-3 py-3 font-medium tabular-nums transition-colors hover:bg-muted aria-[current=date]:bg-primary/10 aria-[current=date]:text-primary"
            >
              {d}
              {index === 0 && <span className="text-xs text-secondary">{latest}</span>}
              {d === date && <Check size={16} className="ml-auto" />}
            </Link>
          ))}
        </nav>
      )}
    </div>
  )
}
