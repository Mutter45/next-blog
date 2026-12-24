'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Palette, RotateCcw } from 'lucide-react'
import { useTranslations } from 'next-intl'
import {
  applyPalette,
  DEFAULT_COLOR,
  isHexColor,
  makePalette,
  PALETTE_KEY,
  swatches,
} from '@/lib/palette'

function readColor() {
  try {
    const color = JSON.parse(localStorage.getItem(PALETTE_KEY) || 'null')?.color
    return typeof color === 'string' && isHexColor(color) ? color.toLowerCase() : DEFAULT_COLOR
  } catch {
    return DEFAULT_COLOR
  }
}

export default function PalettePicker() {
  const t = useTranslations('palette')
  const [color, setColor] = useState(DEFAULT_COLOR)
  const [hex, setHex] = useState(DEFAULT_COLOR)
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const sync = () => {
      const next = readColor()
      setColor(next)
      setHex(next)
      applyPalette(next === DEFAULT_COLOR ? null : makePalette(next))
    }
    sync()
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  useEffect(() => {
    if (!open) return
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  function choose(next: string) {
    next = next.toLowerCase()
    setColor(next)
    setHex(next)
    const palette = next === DEFAULT_COLOR ? null : makePalette(next)
    applyPalette(palette)
    try {
      if (palette) localStorage.setItem(PALETTE_KEY, JSON.stringify(palette))
      else localStorage.removeItem(PALETTE_KEY)
    } catch {
      /* The selection still applies for this visit. */
    }
  }

  return (
    <div
      className="relative max-[500px]:static"
      ref={root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault()
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="rounded-lg text-secondary transition-colors duration-200 hover:bg-primary/10 hover:text-foreground grid size-9 place-items-center aria-expanded:bg-muted aria-expanded:text-foreground max-[351px]:w-[30px]"
        aria-label={t('open')}
        aria-expanded={open}
        aria-controls="palette-panel"
        onClick={() => setOpen(!open)}
      >
        <Palette size={18} />
      </button>
      {open && (
        <div
          id="palette-panel"
          className="absolute right-0 top-full mt-2 z-40 rounded-xl border border-border/45 bg-popover shadow-menu motion-safe:animate-[menu-in_.18s_ease-out_both] w-[225px] p-4 text-popover-foreground"
          role="group"
          aria-label={t('title')}
        >
          <h2 className="mb-3 font-bold">{t('title')}</h2>
          <div className="mb-4 flex gap-2">
            {swatches.map((swatch) => (
              <button
                key={swatch.name}
                type="button"
                className="grid size-6 place-items-center rounded-full aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-foreground"
                style={{ backgroundColor: swatch.color }}
                aria-label={t(swatch.name)}
                aria-pressed={color === swatch.color}
                onClick={() => choose(swatch.color)}
              >
                {color === swatch.color && <Check size={15} color="#111" />}
              </button>
            ))}
          </div>
          <label className="mt-2.5 flex items-center justify-between gap-2 text-sm">
            <span>{t('custom')}</span>
            <input
              type="color"
              className="h-7 w-9 cursor-pointer rounded border border-border bg-transparent p-0.5"
              value={color}
              aria-label={t('custom')}
              onChange={(event) => choose(event.target.value)}
            />
          </label>
          <label className="mt-2.5 flex items-center justify-between gap-2 text-sm">
            <span>HEX</span>
            <input
              value={hex}
              className="w-[90px] rounded border border-border bg-background px-1.5 py-1 font-mono"
              maxLength={7}
              spellCheck={false}
              aria-label="HEX"
              onChange={(event) => {
                const value = event.target.value
                setHex(value)
                if (isHexColor(value)) choose(value)
              }}
              onBlur={() => setHex(color)}
            />
          </label>
          <button
            type="button"
            className="mt-4 flex items-center gap-1.5 text-sm text-primary"
            onClick={() => choose(DEFAULT_COLOR)}
          >
            <RotateCcw size={15} />
            {t('reset')}
          </button>
        </div>
      )}
    </div>
  )
}
