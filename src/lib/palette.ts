export const DEFAULT_COLOR = '#ff83b5'
export const PALETTE_KEY = 'blog-palette'

export const swatches = [
  { name: 'lime', color: '#c5f451' },
  { name: 'blue', color: '#65a9ff' },
  { name: 'violet', color: '#b294ff' },
  { name: 'pink', color: DEFAULT_COLOR },
  { name: 'orange', color: '#ffad62' },
  { name: 'teal', color: '#45d6b0' },
] as const

export function isHexColor(value: string): boolean {
  return /^#[\da-f]{6}$/i.test(value)
}

function luminance(rgb: number[]) {
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function hslRgb(h: number, s: number, l: number) {
  const a = s * Math.min(l, 1 - l)
  const channel = (n: number) => {
    const k = (n + h / 30) % 12
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))
  }
  return [channel(0), channel(8), channel(4)]
}

export function makePalette(color: string) {
  const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
  const [r, g, b] = rgb.map((c) => c / 255)
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    delta = max - min
  const lightness = (max + min) / 2
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1))
  const hue =
    delta === 0
      ? 0
      : ((max === r ? (g - b) / delta : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4) *
          60 +
          360) %
        360
  function readable(background: number, start: number, direction: number) {
    let l = start
    while (l > 0.02 && l < 0.98) {
      const lum = luminance(hslRgb(hue, saturation, l))
      if ((Math.max(lum, background) + 0.05) / (Math.min(lum, background) + 0.05) >= 4.5) break
      l += direction * 0.01
    }
    return `${hue.toFixed(1)} ${(saturation * 100).toFixed(1)}% ${(l * 100).toFixed(1)}%`
  }
  const lum = luminance(rgb)
  return {
    color: color.toLowerCase(),
    hue: Math.round(hue),
    ink: (lum + 0.05) / 0.05 >= 1.05 / (lum + 0.05) ? '#111111' : '#ffffff',
    darkPrimary: readable(luminance([24, 25, 22]), Math.max(0.58, lightness), 1),
    lightPrimary: readable(luminance([245, 244, 239]), Math.min(0.38, lightness), -1),
  }
}

export function applyPalette(palette: ReturnType<typeof makePalette> | null) {
  const style = document.documentElement.style
  const properties = [
    '--brand-color',
    '--brand-ink',
    '--brand-hue',
    '--brand-dark-primary',
    '--brand-light-primary',
  ]
  const values = palette
    ? [palette.color, palette.ink, String(palette.hue), palette.darkPrimary, palette.lightPrimary]
    : []
  properties.forEach((property, index) => {
    if (palette) style.setProperty(property, values[index])
    else style.removeProperty(property)
  })
}

// Restore the same CSS variables before the first paint.
export const paletteBootstrap = `try{var p=JSON.parse(localStorage.getItem('blog-palette')||'null');if(p&&/^#[0-9a-f]{6}$/i.test(p.color)&&/^#[0-9a-f]{6}$/i.test(p.ink)&&typeof p.hue==='number'&&/^[0-9.% ]+$/.test(p.darkPrimary)&&/^[0-9.% ]+$/.test(p.lightPrimary)){var s=document.documentElement.style;s.setProperty('--brand-color',p.color);s.setProperty('--brand-ink',p.ink);s.setProperty('--brand-hue',String(p.hue));s.setProperty('--brand-dark-primary',p.darkPrimary);s.setProperty('--brand-light-primary',p.lightPrimary)}}catch(e){}`
