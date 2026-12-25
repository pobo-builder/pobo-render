import type { PoboContent, PoboWidget } from './types'

export const PAGE_WIDGET_TYPE = 'page'

// Only data attributes come over from the server: the wrapper id and language are the renderer's, and nothing that
// could run code (on*) or restyle the page (style, class) is taken from the tree.
const ROOT_ATTRIBUTE_PATTERN: RegExp = /^data-[a-z0-9][a-z0-9-]*$/

/** Whether the widget is the whole Pobo page of the entity rather than one block. */
export const isPageWidget = (widget: Pick<PoboWidget, 'type'>): boolean => widget.type === PAGE_WIDGET_TYPE

/**
 * Attributes of the wrapper: the `data-*` attributes the server sent in `root.attrs` (design id, entity, revision —
 * template styles and the Pobo tracker read them), then the wrapper id and the content language, which always win.
 */
export const rootAttributes = (content: Pick<PoboContent, 'lang' | 'root'>, rootId: string): Record<string, string> => {
  const attributes: Record<string, string> = {}

  for (const [name, value] of Object.entries(content.root?.attrs ?? {})) {
    if (ROOT_ATTRIBUTE_PATTERN.test(name) && typeof value === 'string') {
      attributes[name] = value
    }
  }

  return { ...attributes, id: rootId, lang: content.lang }
}
