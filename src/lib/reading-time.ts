export function getReadingTime(content: string): number {
  const chinese = (content.match(/[\u3400-\u9fff]/g) ?? []).length
  const words = content
    .replace(/[\u3400-\u9fff]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(chinese / 400 + words / 200))
}
