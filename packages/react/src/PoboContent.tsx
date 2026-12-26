import { Fragment, createElement } from 'react'
import type { ComponentType, ReactElement, ReactNode } from 'react'
import {
  carouselArrowLabels,
  isCarouselNode,
  isProductNode,
  isRenderableTag,
  isSupportedVersion,
  isVoidTag,
  nodeAttributes,
  resolveProductSlots,
  rootAttributes
} from '@pobo/core'
import type { PoboContent as PoboContentData, PoboNode, PoboProductOverrides, PoboProductSlot } from '@pobo/core'
import { toReactProps } from './attributes'
import { PoboCarousel } from './PoboCarousel'
import { PendingCard, ProductCard } from './ProductCard'
import type { AddToCart, ProductCardProps } from './ProductCard'

export type PoboNodeComponents = Partial<Record<string, ComponentType<{ node: PoboNode }>>>

export interface PoboContentProps {
  content: PoboContentData
  /** Replaces a node by tag, e.g. `{ img: NextImage }`. The component gets the node as `node`. */
  components?: PoboNodeComponents
  /** Widget and template styles expect this wrapper id; keep it for content of the type `page`. */
  rootId?: string
  /** The app's own product data (price, stock…), keyed by Pobo product id or host product id. */
  products?: PoboProductOverrides
  /** Replaces the product card. Gets `product` and `addToCart`. */
  productCard?: ComponentType<ProductCardProps>
  /** Without it the cart button is a plain link. */
  onAddToCart?: AddToCart
}

export const PoboContent = ({
  content,
  components = {},
  rootId = 'pobo-all-content',
  products = {},
  productCard: Card = ProductCard,
  onAddToCart
}: PoboContentProps): ReactElement => {
  const renderSlot = (slot: PoboProductSlot): ReactNode =>
    slot.kind === 'pending' ? (
      <PendingCard key={'pending-' + slot.externalId} externalId={slot.externalId} />
    ) : (
      <Card key={String(slot.product.id)} product={slot.product} addToCart={onAddToCart} />
    )

  // Blocked tags are dropped here, so renderNode only ever gets printable nodes or overrides.
  const renderNodes = (nodes: PoboNode[]): ReactNode[] =>
    nodes.filter((node) => components[node.tag] !== undefined || isRenderableTag(node.tag)).map(renderNode)

  const renderNode = (node: PoboNode, key: number): ReactNode => {
    const Override = components[node.tag]

    if (Override) {
      return <Override key={key} node={node} />
    }

    if (isProductNode(node)) {
      return <Fragment key={key}>{resolveProductSlots(node, products).map(renderSlot)}</Fragment>
    }

    const props: Record<string, unknown> = { ...toReactProps(nodeAttributes(node)), key }

    if (isCarouselNode(node)) {
      return (
        <PoboCarousel
          key={key}
          tag={node.tag}
          props={toReactProps(nodeAttributes(node))}
          labels={carouselArrowLabels(content.lang)}
        >
          {renderNodes(node.children ?? [])}
        </PoboCarousel>
      )
    }

    if (isVoidTag(node.tag)) {
      return createElement(node.tag, props)
    }

    if (node.html !== undefined) {
      return createElement(node.tag, { ...props, dangerouslySetInnerHTML: { __html: node.html } })
    }

    if (node.children?.length) {
      return createElement(node.tag, props, renderNodes(node.children))
    }

    return createElement(node.tag, props, node.text ?? '')
  }

  if (!isSupportedVersion(content.version)) {
    console.warn('[pobo] Unsupported content version ' + String(content.version) + ', rendering it anyway')
  }

  return (
    <div {...toReactProps(rootAttributes(content, rootId))}>
      {renderNodes(content.widgets.flatMap((widget) => widget.nodes))}
    </div>
  )
}
