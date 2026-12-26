import { describe, expect, it } from 'vitest'
import { PRODUCT_TAG, canAddToCart, collectProductIds, isProductNode, resolveProductSlots } from '../src'
import type { PoboContent, PoboProductCard } from '../src'

const card = (id: number | string, extra: Partial<PoboProductCard> = {}): PoboProductCard => ({
  id,
  code: 'C' + String(id),
  name: 'Product ' + String(id),
  url: 'https://example.com/' + String(id),
  image: 'https://image.pobo.space/demo/' + String(id) + '.webp',
  price: '$1.00',
  availability: 'In stock',
  inStock: true,
  hasVariants: false,
  ...extra
})

const content = (nodes: PoboContent['widgets'][number]['nodes']): Pick<PoboContent, 'widgets'> => ({
  widgets: [{ id: 1, widgetId: 1, rootClass: null, type: null, nodes }]
})

describe('product nodes', () => {
  it('recognises the product tag', () => {
    expect(PRODUCT_TAG).toBe('product')
    expect(isProductNode({ tag: 'product' })).toBe(true)
    expect(isProductNode({ tag: 'div' })).toBe(false)
  })
})

describe('collectProductIds', () => {
  it('finds nested products once each, Pobo and host ids apart', () => {
    const result = collectProductIds(
      content([
        { tag: 'div', children: [{ tag: 'product', products: [card(1), card(2)] }] },
        { tag: 'product', products: [card(2)], externalIds: ['H-1'] },
        { tag: 'product', externalIds: ['H-1', 'H-2'] },
        { tag: 'p', text: 'no products' }
      ])
    )

    expect(result).toEqual({ ids: ['1', '2'], externalIds: ['H-1', 'H-2'] })
  })

  it('returns nothing for content without products', () => {
    expect(collectProductIds(content([{ tag: 'div' }, { tag: 'product' }]))).toEqual({ ids: [], externalIds: [] })
  })
})

describe('resolveProductSlots', () => {
  it('lays the app data over the Pobo snapshot', () => {
    const slots = resolveProductSlots(
      { tag: 'product', products: [card(1), card(2)] },
      { '1': { price: '$0.50', inStock: false } }
    )

    expect(slots).toEqual([
      { kind: 'card', product: card(1, { price: '$0.50', inStock: false }) },
      { kind: 'card', product: card(2) }
    ])
  })

  it('makes a card of a host product the app supplied and keeps the rest pending', () => {
    const slots = resolveProductSlots(
      { tag: 'product', externalIds: ['H-1', 'H-2'] },
      { 'H-1': { name: 'Host mug', url: 'https://example.com/h1' } }
    )

    expect(slots).toEqual([
      {
        kind: 'card',
        product: {
          id: 'H-1',
          code: '',
          name: 'Host mug',
          url: 'https://example.com/h1',
          image: '',
          price: '',
          availability: '',
          inStock: true,
          hasVariants: false
        }
      },
      { kind: 'pending', externalId: 'H-2' }
    ])
  })

  it('works without app data and without products', () => {
    expect(resolveProductSlots({ tag: 'product', products: [card(1)] })).toEqual([{ kind: 'card', product: card(1) }])
    expect(resolveProductSlots({ tag: 'product' })).toEqual([])
  })
})

describe('canAddToCart', () => {
  it('adds only an available product without variants', () => {
    expect(canAddToCart(card(1))).toBe(true)
    expect(canAddToCart(card(1, { inStock: false }))).toBe(false)
    expect(canAddToCart(card(1, { hasVariants: true }))).toBe(false)
  })
})
