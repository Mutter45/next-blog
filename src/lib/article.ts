import { remark } from 'remark'
import { toHast } from 'mdast-util-to-hast'
import { sanitize } from 'hast-util-sanitize'
import { toString } from 'hast-util-to-string'
import { visit } from 'unist-util-visit'
import { common, createLowlight } from 'lowlight'
import type { BlogPostMeta } from './types'

const highlighter = createLowlight(common)
export type Section = { id: string; title: string; nested: boolean }

export function parseArticle(markdown: string) {
  const doc = remark().parse(markdown)
  const first = doc.children[0]
  if (first?.type === 'heading' && first.depth === 1) doc.children.shift()
  const tree = sanitize(toHast(doc))
  const sections: Section[] = []
  const ids = new Set<string>()
  visit(tree, 'element', (node) => {
    if (node.tagName === 'h2' || node.tagName === 'h3') {
      const title = toString(node).trim()
      if (!title) return
      const base =
        'section-' +
        title
          .toLowerCase()
          .replace(/[^\p{L}\p{N}]+/gu, '-')
          .replace(/^-|-$/g, '')
      let id = base
      for (let i = 2; ids.has(id); i++) id = base + '-' + i
      ids.add(id)
      node.properties.id = id
      node.properties.tabIndex = -1
      sections.push({ id, title, nested: node.tagName === 'h3' })
    }
    if (node.tagName !== 'pre') return
    const code = node.children[0]
    if (code?.type !== 'element' || code.tagName !== 'code') return
    const classes = code.properties.className
    const language = Array.isArray(classes)
      ? String(classes[0] ?? '')
          .replace(/^language-/, '')
          .toLowerCase()
      : ''
    node.properties.dataLanguage = language || 'text'
    if (language && highlighter.registered(language)) {
      code.children = highlighter
        .highlight(language, toString(code))
        .children.filter((child) => child.type !== 'doctype')
    }
  })
  return { tree, sections }
}

// Input is newest first, which also breaks score ties.
export function readingLinks(posts: BlogPostMeta[], current: BlogPostMeta) {
  const index = posts.findIndex((p) => p.slug === current.slug)
  const tags = new Set(current.tags)
  const related = posts
    .filter((p) => p.slug !== current.slug)
    .map((post) => ({
      post,
      score:
        post.tags.filter((tag) => tags.has(tag)).length * 2 +
        Number(post.category === current.category),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((item) => item.post)
  return { older: posts[index + 1], newer: posts[index - 1], related }
}
