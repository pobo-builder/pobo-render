import { h } from 'vue'
import type { VNode } from 'vue'
import { canAddToCart } from '@pobo/core'
import type { PoboProductCard } from '@pobo/core'

export type AddToCart = (product: PoboProductCard) => void

const productData = (product: PoboProductCard): Record<string, string> => ({
  'data-pobo-product-id': String(product.id),
  ...(product.guid === undefined ? {} : { 'data-pobo-product-guid': product.guid }),
  'data-pobo-product-code': product.code,
  'data-pobo-has-variants': product.hasVariants ? '1' : '0'
})

/** The Pobo card markup, class for class, so generic.css and the template CSS style it. */
export const renderProductCard = (product: PoboProductCard, onAddToCart?: AddToCart): VNode => {
  const cart: VNode | null =
    product.cartLabel === undefined
      ? null
      : h(
          'a',
          {
            class: product.inStock ? 'pb-product-cart' : 'pb-product-cart pb-product-cart--disabled',
            href: product.cartHref ?? product.url,
            onClick: (event: Event): void => {
              if (onAddToCart !== undefined && canAddToCart(product)) {
                event.preventDefault()
                onAddToCart(product)
              }
            }
          },
          product.cartLabel
        )

  return h('div', { class: 'pb-product-item', ...productData(product) }, [
    h('a', { class: 'pb-product-link pb-product-media', href: product.url }, [
      h('img', { src: product.image, class: 'pb-product-image', loading: 'lazy', alt: product.name })
    ]),
    h('div', { class: 'pb-product-body' }, [
      h('a', { class: 'pb-product-link', href: product.url }, [h('span', { class: 'pb-product-name' }, product.name)]),
      h('div', { class: 'pb-product-meta' }, [
        h('span', { class: 'pb-product-price' }, product.price),
        h('span', { class: 'pb-product-price-before' }, product.priceBefore ?? ''),
        h(
          'span',
          {
            class: product.inStock ? 'pb-product-availability' : 'pb-product-availability pb-product-availability--out'
          },
          product.availability
        )
      ]),
      ...(cart === null ? [] : [cart])
    ])
  ])
}

export const renderPendingCard = (externalId: string): VNode =>
  h('div', { class: 'pb-product-item pb-product-item--pending', 'data-pobo-external-id': externalId })
