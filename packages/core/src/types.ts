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
