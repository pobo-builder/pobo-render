import { afterEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import type { Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import type { ReactElement } from 'react'
import type { PoboProductCard } from '@pobo/core'
import { PoboCarousel, PoboContent, collectProductIds } from '../src'
import type { ProductCardProps } from '../src'
import { carouselNodes, contentWith, layOutCarousel, productCard, productCardWithout } from '../../../fixtures/builders'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

interface Mounted {
  container: HTMLElement
  root: Root
}

const mounted: Mounted[] = []

const render = (element: ReactElement): HTMLElement => {
  const container: HTMLElement = document.createElement('div')
  document.body.appendChild(container)
  const root: Root = createRoot(container)
  act(() => root.render(element))
  mounted.push({ container, root })
  return container
}

const click = (element: Element | null): MouseEvent => {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true })
  act(() => {
    element?.dispatchEvent(event)
  })
  return event
}

const visibility = (element: Element | null | undefined): string | undefined =>
  (element as HTMLElement | null | undefined)?.style.visibility

afterEach(() => {
  for (const { container, root } of mounted.splice(0)) {
    act(() => root.unmount())
    container.remove()
  }
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('product cards', () => {
  it('shows the app data on top of the Pobo snapshot', () => {
    const content = contentWith([{ tag: 'product', products: [productCard(1)] }])
    const markup = renderToStaticMarkup(
      <PoboContent content={content} products={{ '1': { price: '$7.00', priceBefore: '$10.00' } }} />
    )

    expect(markup).toContain(
      '<span class="pb-product-price">$7.00</span><span class="pb-product-price-before">$10.00</span>'
    )
  })

  it('turns a host product into a card once the app supplies it', () => {
    const content = contentWith([{ tag: 'product', externalIds: ['H-1', 'H-2'] }])
    const container = render(
      <PoboContent content={content} products={{ 'H-1': { name: 'Host mug', url: 'https://example.com/h1' } }} />
    )

    expect(container.querySelector('[data-pobo-product-id="H-1"] .pb-product-name')?.textContent).toBe('Host mug')
    expect(container.querySelector('[data-pobo-external-id="H-2"]')?.className).toContain('pb-product-item--pending')
  })

  it('leaves the cart button out when the product has no cart label', () => {
    const content = contentWith([{ tag: 'product', products: [productCardWithout(1, 'cartLabel', 'cartHref')] }])

    expect(renderToStaticMarkup(<PoboContent content={content} />)).not.toContain('pb-product-cart')
  })

  it('links the cart button to the product when there is no cart address', () => {
    const content = contentWith([{ tag: 'product', products: [productCardWithout(1, 'cartHref')] }])

    expect(renderToStaticMarkup(<PoboContent content={content} />)).toContain(
      'class="pb-product-cart" href="https://example.com/product/1"'
    )
  })

  it('hands an available product to the app cart instead of following the link', () => {
    const onAddToCart = vi.fn()
    const container = render(
      <PoboContent content={contentWith([{ tag: 'product', products: [productCard(1)] }])} onAddToCart={onAddToCart} />
    )

    const event = click(container.querySelector('.pb-product-cart'))

    expect(onAddToCart).toHaveBeenCalledWith(productCard(1))
    expect(event.defaultPrevented).toBe(true)
  })

  it.each([
    ['sold out', { inStock: false }],
    ['with variants', { hasVariants: true }]
  ])('follows the link for a product %s', (_name: string, extra: Partial<PoboProductCard>) => {
    const onAddToCart = vi.fn()
    const container = render(
      <PoboContent
        content={contentWith([{ tag: 'product', products: [productCard(1, extra)] }])}
        onAddToCart={onAddToCart}
      />
    )

    const event = click(container.querySelector('.pb-product-cart'))

    expect(onAddToCart).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
  })

  it('follows the link without an app cart', () => {
    const container = render(<PoboContent content={contentWith([{ tag: 'product', products: [productCard(1)] }])} />)

    expect(click(container.querySelector('.pb-product-cart')).defaultPrevented).toBe(false)
  })

  it('renders the app product card with the cart callback', () => {
    const onAddToCart = vi.fn()
    const Card = ({ product, addToCart }: ProductCardProps) => (
      <button className="my-card" onClick={() => addToCart?.(product)}>
        {product.name}
      </button>
    )
    const content = contentWith([{ tag: 'product', products: [productCard(1)], externalIds: ['H-9'] }])
    const container = render(<PoboContent content={content} productCard={Card} onAddToCart={onAddToCart} />)

    click(container.querySelector('.my-card'))

    expect(container.querySelector('.my-card')?.textContent).toBe('Product 1')
    expect(container.querySelector('[data-pobo-product-id]')).toBeNull()
    expect(container.querySelector('[data-pobo-external-id="H-9"]')).not.toBeNull()
    expect(onAddToCart).toHaveBeenCalledWith(productCard(1))
  })

  it('exports collectProductIds for loading the app data', () => {
    expect(collectProductIds(contentWith([{ tag: 'product', products: [productCard(5)] }]))).toEqual({
      ids: ['5'],
      externalIds: []
    })
  })
})

describe('carousel', () => {
  const renderCarousel = (count: number, lang: string = 'en'): HTMLElement =>
    render(<PoboContent content={contentWith(carouselNodes(count), lang)} />)

  const scroll = (inner: HTMLElement): void => {
    act(() => {
      inner.dispatchEvent(new Event('scroll'))
    })
  }

  it('labels the arrows in the content language and starts with them hidden', () => {
    const container = renderCarousel(4, 'pl')
    const left = container.querySelector('.pb-carousel-inner__trigger-left')

    expect(left?.getAttribute('aria-label')).toBe('Poprzednie')
    expect(container.querySelector('.pb-carousel-inner__trigger-right')?.getAttribute('aria-label')).toBe('Następne')
    expect(visibility(left?.parentElement)).toBe('hidden')
  })

  it('shows the arrows when the cards overflow and scrolls by whole cards', () => {
    const container = renderCarousel(6)
    const inner = container.querySelector('.pb-carousel-inner') as HTMLElement
    const left = container.querySelector('.pb-carousel-inner__trigger-left')
    const right = container.querySelector('.pb-carousel-inner__trigger-right')

    layOutCarousel(inner, 250)
    scroll(inner)

    expect(visibility(left?.parentElement)).toBe('hidden')
    expect(visibility(right?.parentElement)).toBe('visible')

    expect(click(right).defaultPrevented).toBe(true)
    expect(inner.scrollLeft).toBe(220)
    expect(visibility(left?.parentElement)).toBe('visible')

    click(right)
    expect(inner.scrollLeft).toBe(400)
    expect(visibility(right?.parentElement)).toBe('hidden')

    // Back from the end snaps to a card edge, so no card is cut at the left.
    click(left)
    expect(inner.scrollLeft).toBe(220)
  })

  it('keeps the arrows hidden when the cards fit', () => {
    const container = renderCarousel(2)
    const inner = container.querySelector('.pb-carousel-inner') as HTMLElement

    layOutCarousel(inner, 500)
    scroll(inner)

    expect(visibility(container.querySelector('.pb-carousel-inner__trigger-right')?.parentElement)).toBe('hidden')
  })

  it('stops listening when it is removed', () => {
    const container = renderCarousel(4)
    const inner = container.querySelector('.pb-carousel-inner') as HTMLElement
    const remove = vi.spyOn(inner, 'removeEventListener')
    const entry = mounted.pop() as Mounted

    act(() => entry.root.unmount())

    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function))
  })

  it('watches size changes where ResizeObserver exists and works without it', () => {
    const observe = vi.fn()
    const disconnect = vi.fn()
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = observe
        disconnect = disconnect
      }
    )
    renderCarousel(4)
    const entry = mounted.pop() as Mounted
    act(() => entry.root.unmount())

    expect(observe).toHaveBeenCalledOnce()
    expect(disconnect).toHaveBeenCalledOnce()

    vi.stubGlobal('ResizeObserver', undefined)
    expect(renderCarousel(4).querySelector('.pb-carousel-inner')).not.toBeNull()
  })

  it('renders a carousel node without children', () => {
    const container = render(<PoboContent content={contentWith([{ tag: 'div', class: 'pb-carousel-container' }])} />)

    expect(container.querySelectorAll('.pb-carousel-container > div')).toHaveLength(2)
  })

  it('does nothing without an inner element', () => {
    const container = render(<PoboCarousel tag="div" props={{}} labels={['Previous', 'Next']} />)
    const right = container.querySelector('.pb-carousel-inner__trigger-right')

    expect(click(right).defaultPrevented).toBe(true)
    expect(visibility(right?.parentElement)).toBe('hidden')
  })
})
