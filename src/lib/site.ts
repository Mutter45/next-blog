export function siteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const url = new URL(raw)
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid site URL')
  return url.origin
}

export function escapeXml(value: string) {
  return value.replace(
    /[<>&"']/g,
    (char) =>
      ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char] || char,
  )
}
