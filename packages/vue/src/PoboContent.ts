import { Fragment, defineComponent, h } from 'vue'
import type { Component, PropType, VNode } from 'vue'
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
import type {
  PoboContent as PoboContentData,
  PoboNode,
  PoboProductCard,
  PoboProductOverrides,
  PoboProductSlot
} from '@pobo/core'
import { PoboCarousel } from './PoboCarousel'
import { renderPendingCard, renderProductCard } from './ProductCard'
import type { AddToCart } from './ProductCard'

export type PoboNodeComponents = Partial<Record<string, Component>>

export const PoboContent = defineComponent({
  name: 'PoboContent',
  props: {
    content: { type: Object as PropType<PoboContentData>, required: true },
    /** Replaces a node by tag, e.g. `{ img: NuxtImg }`. The component gets the node as `node`. */
    components: { type: Object as PropType<PoboNodeComponents>, default: () => ({}) },
    /** Widget and template styles expect this wrapper id; keep it for content of the type `page`. */
    rootId: { type: String, default: 'pobo-all-content' },
    /** The app's own product data (price, stock…), keyed by Pobo product id or host product id. */
    products: { type: Object as PropType<PoboProductOverrides>, default: () => ({}) },
    /** Replaces the product card. The component gets `product` and `addToCart`. */
    productCard: { type: [Object, Function] as PropType<Component>, default: undefined },
    /** Without it the cart button is a plain link. Also usable as `@add-to-cart`. */
    onAddToCart: { type: Function as PropType<AddToCart>, default: undefined }
  },
  setup(props) {
    const renderSlot = (slot: PoboProductSlot): VNode => {
      if (slot.kind === 'pending') {
        return renderPendingCard(slot.externalId)
      }

      const product: PoboProductCard = slot.product

      return props.productCard === undefined
        ? renderProductCard(product, props.onAddToCart)
        : h(props.productCard, { key: String(product.id), product, addToCart: props.onAddToCart })
    }

    const renderNodes = (nodes: PoboNode[]): VNode[] =>
      nodes.map(renderNode).filter((vnode): vnode is VNode => vnode !== null)

    const renderNode = (node: PoboNode): VNode | null => {
      const override: Component | undefined = props.components[node.tag]

      if (override) {
        return h(override, { node })
      }

      if (isProductNode(node)) {
        return h(Fragment, resolveProductSlots(node, props.products).map(renderSlot))
      }

      if (!isRenderableTag(node.tag)) {
        return null
      }

      const attributes: Record<string, string> = nodeAttributes(node)

      if (isCarouselNode(node)) {
        return h(
          PoboCarousel,
          { tag: node.tag, attrs: attributes, labels: carouselArrowLabels(props.content.lang) },
          { default: () => renderNodes(node.children ?? []) }
        )
      }

      if (isVoidTag(node.tag)) {
        return h(node.tag, attributes)
      }

      if (node.html !== undefined) {
        return h(node.tag, { ...attributes, innerHTML: node.html })
      }

      if (node.children?.length) {
        return h(node.tag, attributes, renderNodes(node.children))
      }

      return h(node.tag, attributes, node.text ?? '')
    }

    return (): VNode => {
      if (!isSupportedVersion(props.content.version)) {
        console.warn('[pobo] Unsupported content version ' + String(props.content.version) + ', rendering it anyway')
      }

      return h(
        'div',
        rootAttributes(props.content, props.rootId),
        renderNodes(props.content.widgets.flatMap((widget) => widget.nodes))
      )
    }
  }
})
