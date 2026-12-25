import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { PoboContent } from '../packages/core/src'

// A path, not a URL: in a happy-dom environment `URL` is the DOM class, which node:fs refuses.
export const fixturesDirectory: string = dirname(fileURLToPath(import.meta.url))

const read = (file: string): string => readFileSync(join(fixturesDirectory, file), 'utf8')

export const listFixtures = (): string[] =>
  readdirSync(fixturesDirectory)
    .filter((file: string): boolean => file.endsWith('.json'))
    .map((file: string): string => file.slice(0, -'.json'.length))
    .sort()

export const loadFixture = (name: string): { content: PoboContent; html: string } => ({
  content: JSON.parse(read(name + '.json')) as PoboContent,
  html: read(name + '.html')
})

const escapeText = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const escapeAttribute = (value: string): string => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')

const splitDeclarations = (style: string): string[] => {
  const declarations: string[] = []
  let current = ''
  let depth = 0
  let quote: string | null = null

  for (const char of style) {
    if (quote !== null) {
      quote = char === quote ? null : quote
    } else if (char === '"' || char === "'") {
      quote = char
    } else if (char === '(' || char === ')') {
      depth += char === '(' ? 1 : -1
    } else if (char === ';' && depth === 0) {
      declarations.push(current)
      current = ''
      continue
    }
    current += char
  }

  return [...declarations, current]
}

// Both sides go through the DOM's own style parsing first, the way a browser normalizes them
// (it drops properties it does not know and rewrites quotes), then get sorted.
const normalizeStyle = (style: string): string => {
  const probe: HTMLElement = document.createElement('div')
  probe.setAttribute('style', style)

  return splitDeclarations(probe.style.cssText)
    .map((declaration: string): string => {
      const colon: number = declaration.indexOf(':')
      return colon < 0 ? '' : declaration.slice(0, colon).trim().toLowerCase() + ':' + declaration.slice(colon + 1).trim()
    })
    .filter((declaration: string): boolean => declaration !== '')
    .sort()
    .join(';')
}

const serialize = (node: Node): string => {
  if (node.nodeType === 3) {
    const text: string = (node.textContent ?? '').replace(/\s+/g, ' ')
    return text.trim() === '' ? '' : escapeText(text)
  }

  if (node.nodeType !== 1) {
    return ''
  }

  const element = node as Element
  const tag: string = element.tagName.toLowerCase()
  const attributes: string = Array.from(element.attributes)
    .map((attribute: Attr): [string, string] => [
      attribute.name.toLowerCase(),
      attribute.name.toLowerCase() === 'style' ? normalizeStyle(attribute.value) : attribute.value
    ])
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, value]) => ' ' + name + '="' + escapeAttribute(value) + '"')
    .join('')
  const source: Node = tag === 'template' ? (element as HTMLTemplateElement).content : element
  const children: string = Array.from(source.childNodes).map(serialize).join('')

  return '<' + tag + attributes + '>' + children + '</' + tag + '>'
}

/** Markup in a canonical form: sorted attributes, normalized styles, no whitespace-only text. Needs a DOM. */
export const canonicalHtml = (html: string): string => {
  const template: HTMLTemplateElement = document.createElement('template')
  template.innerHTML = html
  return Array.from(template.content.childNodes).map(serialize).join('')
}
