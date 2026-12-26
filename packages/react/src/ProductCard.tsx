import type { MouseEvent, ReactElement } from 'react'
import { canAddToCart } from '@pobo/core'
import type { PoboProductCard } from '@pobo/core'

export type AddToCart = (product: PoboProductCard) => void

export interface ProductCardProps {
  product: PoboProductCard
  addToCart?: AddToCart | undefined
}

/** The Pobo card markup, class for class, so generic.css and the template CSS style it. */
export const ProductCard = ({ product, addToCart }: ProductCardProps): ReactElement => {
  const onCart = (event: MouseEvent): void => {
    if (addToCart !== undefined && canAddToCart(product)) {
      event.preventDefault()
      addToCart(product)
    }
  }

  return (
    <div
      className="pb-product-item"
      data-pobo-product-id={String(product.id)}
      data-pobo-product-guid={product.guid}
      data-pobo-product-code={product.code}
      data-pobo-has-variants={product.hasVariants ? '1' : '0'}
    >
      <a className="pb-product-link pb-product-media" href={product.url}>
        <img src={product.image} className="pb-product-image" loading="lazy" alt={product.name} />
      </a>
      <div className="pb-product-body">
        <a className="pb-product-link" href={product.url}>
          <span className="pb-product-name">{product.name}</span>
        </a>
        <div className="pb-product-meta">
          <span className="pb-product-price">{product.price}</span>
          <span className="pb-product-price-before">{product.priceBefore ?? ''}</span>
          <span
            className={
              product.inStock ? 'pb-product-availability' : 'pb-product-availability pb-product-availability--out'
            }
          >
            {product.availability}
          </span>
        </div>
        {product.cartLabel === undefined ? null : (
          <a
            className={product.inStock ? 'pb-product-cart' : 'pb-product-cart pb-product-cart--disabled'}
            href={product.cartHref ?? product.url}
            onClick={onCart}
          >
            {product.cartLabel}
          </a>
        )}
      </div>
    </div>
  )
}

export const PendingCard = ({ externalId }: { externalId: string }): ReactElement => (
  <div className="pb-product-item pb-product-item--pending" data-pobo-external-id={externalId} />
)
