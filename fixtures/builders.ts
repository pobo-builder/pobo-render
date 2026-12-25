import type { PoboContent, PoboNode, PoboProductCard } from '../packages/core/src'

export const productCard = (id: number | string, extra: Partial<PoboProductCard> = {}): PoboProductCard => ({
  id,
  code: 'C' + String(id),
  name: 'Product ' + String(id),
  url: 'https://example.com/product/' + String(id),
  image: 'https://image.pobo.space/demo/' + String(id) + '.webp',
  price: '$10.00',
  availability: 'In stock',
  inStock: true,
  hasVariants: false,
  cartHref: 'https://example.com/cart/add/' + String(id),
  cartLabel: 'Add to cart',
  ...extra
})

export const contentWith = (nodes: PoboNode[], lang: string = 'en'): PoboContent => ({
  version: 1,
  lang,
  designId: null,
  css: [],
  widgets: [{ id: 1, widgetId: 1, rootClass: null, type: null, nodes }]
})

export const carouselNodes = (count: number): PoboNode[] => [
  {
    tag: 'div',
    class: 'rc-product-carousel pb-carousel-container',
    children: [
      {
        tag: 'div',
        class: 'pb-carousel-inner',
        children: [{ tag: 'product', products: Array.from({ length: count }, (_value: unknown, index: number) => productCard(index + 1)) }]
      }
    ]
  }
]

/** Gives a carousel inner element a layout, which happy-dom does not compute: cards 100 px wide, 10 px apart. */
export const layOutCarousel = (inner: HTMLElement, clientWidth: number): void => {
  const cards: HTMLElement[] = Array.from(inner.children) as HTMLElement[]
  let position: number = 0

  Object.defineProperty(inner, 'clientWidth', { configurable: true, value: clientWidth })
  Object.defineProperty(inner, 'scrollWidth', { configurable: true, value: Math.max(clientWidth, cards.length * 110 - 10) })
  Object.defineProperty(inner, 'scrollLeft', {
    configurable: true,
    get: (): number => position,
    set: (value: number): void => {
      position = value
    }
  })

  cards.forEach((card: HTMLElement, index: number): void => {
    card.getBoundingClientRect = (): DOMRect => ({ left: index * 110, width: 100 }) as DOMRect
  })
}

/** A card without some optional fields, e.g. a product the eshop cannot add to the cart. */
export const productCardWithout = (id: number | string, ...keys: (keyof PoboProductCard)[]): PoboProductCard => {
  const card: Partial<PoboProductCard> = { ...productCard(id) }

  for (const key of keys) {
    delete card[key]
  }

  return card as PoboProductCard
}
