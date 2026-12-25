import type { PoboNode } from './types'

const TAG_PATTERN: RegExp = /^[a-z][a-z0-9-]*$/

// Tags the tree never needs; anything else unknown is printed generically.
const BLOCKED_TAGS: ReadonlySet<string> = new Set(['script', 'style', 'iframe', 'object', 'embed'])

export const VOID_TAGS: ReadonlySet<string> = new Set(['img', 'br', 'hr', 'source', 'wbr'])

export const isRenderableTag = (tag: string): boolean => TAG_PATTERN.test(tag) && !BLOCKED_TAGS.has(tag)

export const isVoidTag = (tag: string): boolean => VOID_TAGS.has(tag)

export const nodeAttributes = (node: PoboNode): Record<string, string> => {
  const attributes: Record<string, string> = { ...(node.attrs ?? {}) }

  if (node.class) {
    attributes.class = node.class
  }

  return attributes
}
