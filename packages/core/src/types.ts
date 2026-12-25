/**
 * Shape of the JSON tree endpoint (`?format=tree`), see `doc/claude/plan-pobo-render.md` in pobo-laravel.
 * The server prepares the tree (language, images, scales, hotspots, product cards, sanitizing);
 * the renderer only prints it.
 */
export interface PoboNode {
  tag: string
  class?: string
  /** Plain text, printed escaped. */
  text?: string
  /** Formatted text from the editor (`p`, `textarea`, `article`), printed as HTML. */
  html?: string
  attrs?: Record<string, string>
  children?: PoboNode[]
}

export interface PoboWidget {
  id: number
  widgetId: number
  rootClass: string | null
  type: string | null
  nodes: PoboNode[]
}

export interface PoboContent {
  version: number
  lang: string
  designId: number | null
  css: string[]
  widgets: PoboWidget[]
}
