/**
 * Shape of the content tree endpoint (`GET /api/v3/content-tree/{entity}/{id}`), see
 * `doc/claude/plan-content-tree-endpoint.md` in pobo-laravel. The server prepares the tree (language, images, scales,
 * hotspots, product cards, sanitizing); the renderer only prints it.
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
  /** `product` node: snapshot of the Pobo products, already cut to the block's maximum. */
  products?: PoboProductCard[]
  /** `product` node of a white label: product ids of the host, the app supplies the cards. */
  externalIds?: string[]
}

/** One product card, the same fields the Pobo card template prints. */
export interface PoboProductCard {
  id: number | string
  guid?: string
  code: string
  name: string
  url: string
  image: string
  /** Price the customer pays, formatted by the eshop. */
  price: string
  /** Original price to strike through; only set while a discount runs. */
  priceBefore?: string
  availability: string
  inStock: boolean
  hasVariants: boolean
  cartHref?: string
  cartLabel?: string
}

/** Product data the app supplies, keyed by Pobo product id or host product id. */
export type PoboProductOverrides = Record<string, Partial<PoboProductCard>>

/**
 * `page` = the whole Pobo page of the entity in one widget (`#pobo-inner-content`, the widgets, sharing, author), the
 * shape the content tree endpoint sends: template styles address blocks by their position on the page, so the page
 * cannot be split into widgets. Any other value is one widget.
 */
export type PoboWidgetType = 'page' | (string & {})

export interface PoboWidget {
  id: number
  widgetId: number
  rootClass: string | null
  type: PoboWidgetType | null
  nodes: PoboNode[]
}

/** Attributes of the `#pobo-all-content` wrapper on the eshop page (`data-pobo-content`, `data-pobo-design-id`…). */
export interface PoboRoot {
  attrs?: Record<string, string>
}

export interface PoboContent {
  version: number
  lang: string
  designId: number | null
  css: string[]
  /** Since the content tree endpoint; older trees have none. */
  root?: PoboRoot
  widgets: PoboWidget[]
}
