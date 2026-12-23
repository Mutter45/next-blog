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
      className="palette-picker"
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
        className="palette-trigger"
        aria-label={t('open')}
        aria-expanded={open}
        aria-controls="palette-panel"
        onClick={() => setOpen(!open)}
      >
        <Palette size={18} />
      </button>
      {open && (
        <div id="palette-panel" className="palette-panel" role="group" aria-label={t('title')}>
          <h2>{t('title')}</h2>
          <div className="palette-swatches">
            {swatches.map((swatch) => (
              <button
                key={swatch.name}
                type="button"
                className="palette-swatch"
                style={{ backgroundColor: swatch.color }}
                aria-label={t(swatch.name)}
                aria-pressed={color === swatch.color}
                onClick={() => choose(swatch.color)}
              >
                {color === swatch.color && <Check size={15} color="#111" />}
              </button>
            ))}
          </div>
          <label className="palette-custom">
            <span>{t('custom')}</span>
            <input
              type="color"
              value={color}
              aria-label={t('custom')}
              onChange={(event) => choose(event.target.value)}
            />
          </label>
          <label className="palette-hex">
            <span>HEX</span>
            <input
              value={hex}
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
          <button type="button" className="palette-reset" onClick={() => choose(DEFAULT_COLOR)}>
            <RotateCcw size={15} />
            {t('reset')}
          </button>
        </div>
      )}
    </div>
  )
}
