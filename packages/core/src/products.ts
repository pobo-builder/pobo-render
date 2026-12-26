import type { PoboContent, PoboNode, PoboProductCard, PoboProductOverrides } from './types'

export const PRODUCT_TAG: string = 'product'

export type PoboProductSlot = { kind: 'card'; product: PoboProductCard } | { kind: 'pending'; externalId: string }

export const isProductNode = (node: PoboNode): boolean => node.tag === PRODUCT_TAG

const walk = (nodes: PoboNode[], visit: (node: PoboNode) => void): void => {
  for (const node of nodes) {
    visit(node)
    walk(node.children ?? [], visit)
  }
}

/** Every product the content shows, so the app can load its own prices and stock before rendering. */
export const collectProductIds = (content: Pick<PoboContent, 'widgets'>): { ids: string[]; externalIds: string[] } => {
  const ids: Set<string> = new Set()
  const externalIds: Set<string> = new Set()

  for (const widget of content.widgets) {
    walk(widget.nodes, (node: PoboNode): void => {
      if (!isProductNode(node)) {
        return
      }

      for (const product of node.products ?? []) {
        ids.add(String(product.id))
      }

      for (const externalId of node.externalIds ?? []) {
        externalIds.add(externalId)
      }
    })
  }

  return { ids: [...ids], externalIds: [...externalIds] }
}

const externalCard = (externalId: string, override: Partial<PoboProductCard>): PoboProductCard => ({
  id: externalId,
  code: '',
  name: '',
  url: '',
  image: '',
  price: '',
  availability: '',
  inStock: true,
  hasVariants: false,
  ...override
})

/**
 * Cards of one `product` node: the Pobo snapshot with the app's data on top, and host products
 * the app supplied. A host product without data stays a pending placeholder, as in the Pobo markup.
 */
export const resolveProductSlots = (node: PoboNode, overrides: PoboProductOverrides = {}): PoboProductSlot[] => [
  ...(node.products ?? []).map((product: PoboProductCard): PoboProductSlot => ({
    kind: 'card',
    product: { ...product, ...overrides[String(product.id)] }
  })),
  ...(node.externalIds ?? []).map((externalId: string): PoboProductSlot => {
    const override: Partial<PoboProductCard> | undefined = overrides[externalId]

    return override === undefined
      ? { kind: 'pending', externalId }
      : { kind: 'card', product: externalCard(externalId, override) }
  })
]

/** A product with variants goes to its detail, a sold-out one cannot be added. */
export const canAddToCart = (product: PoboProductCard): boolean => product.inStock && !product.hasVariants
