import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import type { PropType } from 'vue'
import type { PoboProductCard } from '@pobo/core'
import { PoboCarousel, PoboContent, collectProductIds } from '../src'
import { carouselNodes, contentWith, layOutCarousel, productCard, productCardWithout } from '../../../fixtures/builders'

const visibility = (element: Element | null): string | undefined => (element as HTMLElement | null)?.style.visibility

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('product cards', () => {
  it('shows the app data on top of the Pobo snapshot', () => {
    const content = contentWith([{ tag: 'product', products: [productCard(1)] }])
    const wrapper = mount(PoboContent, {
      props: { content, products: { '1': { price: '$7.00', priceBefore: '$10.00' } } }
    })

    expect(wrapper.find('.pb-product-price').text()).toBe('$7.00')
    expect(wrapper.find('.pb-product-price-before').text()).toBe('$10.00')
  })

  it('turns a host product into a card once the app supplies it', () => {
    const content = contentWith([{ tag: 'product', externalIds: ['H-1', 'H-2'] }])
    const wrapper = mount(PoboContent, {
      props: { content, products: { 'H-1': { name: 'Host mug', url: 'https://example.com/h1' } } }
    })

    expect(wrapper.find('[data-pobo-product-id="H-1"] .pb-product-name').text()).toBe('Host mug')
    expect(wrapper.find('[data-pobo-external-id="H-2"]').classes()).toContain('pb-product-item--pending')
  })

  it('leaves the cart button out when the product has no cart label', () => {
    const content = contentWith([{ tag: 'product', products: [productCardWithout(1, 'cartLabel', 'cartHref')] }])

    expect(mount(PoboContent, { props: { content } }).find('.pb-product-cart').exists()).toBe(false)
  })

  it('links the cart button to the product when there is no cart address', () => {
    const content = contentWith([{ tag: 'product', products: [productCardWithout(1, 'cartHref')] }])

    expect(mount(PoboContent, { props: { content } }).find('.pb-product-cart').attributes('href')).toBe(
      'https://example.com/product/1'
    )
  })

  it('hands an available product to the app cart instead of following the link', async () => {
    const onAddToCart = vi.fn()
    const content = contentWith([{ tag: 'product', products: [productCard(1)] }])
    const wrapper = mount(PoboContent, { props: { content, onAddToCart } })
    const event = new MouseEvent('click', { cancelable: true })

    wrapper.find('.pb-product-cart').element.dispatchEvent(event)

    expect(onAddToCart).toHaveBeenCalledWith(productCard(1))
    expect(event.defaultPrevented).toBe(true)
  })

  it.each([
    ['sold out', { inStock: false }],
    ['with variants', { hasVariants: true }]
  ])('follows the link for a product %s', (_name: string, extra: Partial<PoboProductCard>) => {
    const onAddToCart = vi.fn()
    const content = contentWith([{ tag: 'product', products: [productCard(1, extra)] }])
    const wrapper = mount(PoboContent, { props: { content, onAddToCart } })
    const event = new MouseEvent('click', { cancelable: true })

    wrapper.find('.pb-product-cart').element.dispatchEvent(event)

    expect(onAddToCart).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
  })

  it('follows the link without an app cart', () => {
    const content = contentWith([{ tag: 'product', products: [productCard(1)] }])
    const event = new MouseEvent('click', { cancelable: true })

    mount(PoboContent, { props: { content } }).find('.pb-product-cart').element.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(false)
  })

  it('accepts the cart listener as @add-to-cart', () => {
    const onAddToCart = vi.fn()
    const content = contentWith([{ tag: 'product', products: [productCard(1)] }])
    const Parent = defineComponent({ render: () => h(PoboContent, { content, onAddToCart: onAddToCart }) })

    mount(Parent).find('.pb-product-cart').trigger('click')

    expect(onAddToCart).toHaveBeenCalledOnce()
  })

  it('renders the app product card with the cart callback', () => {
    const onAddToCart = vi.fn()
    const Card = defineComponent({
      props: {
        product: { type: Object as PropType<PoboProductCard>, required: true },
        addToCart: { type: Function as PropType<(product: PoboProductCard) => void>, default: undefined }
      },
      setup: (props) => () =>
        h('button', { class: 'my-card', onClick: () => props.addToCart?.(props.product) }, props.product.name)
    })
    const content = contentWith([{ tag: 'product', products: [productCard(1)], externalIds: ['H-9'] }])
    const wrapper = mount(PoboContent, { props: { content, productCard: Card, onAddToCart } })

    wrapper.find('.my-card').trigger('click')

    expect(wrapper.find('.my-card').text()).toBe('Product 1')
    expect(wrapper.find('[data-pobo-product-id]').exists()).toBe(false)
    expect(wrapper.find('[data-pobo-external-id="H-9"]').exists()).toBe(true)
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
  const mountCarousel = (count: number, lang: string = 'en') =>
    mount(PoboContent, { props: { content: contentWith(carouselNodes(count), lang) }, attachTo: document.body })

  it('labels the arrows in the content language and starts with them hidden', () => {
    const wrapper = mountCarousel(4, 'de')

    expect(wrapper.find('.pb-carousel-inner__trigger-left').attributes('aria-label')).toBe('Zurück')
    expect(wrapper.find('.pb-carousel-inner__trigger-right').attributes('aria-label')).toBe('Weiter')
    expect(visibility(wrapper.find('.pb-carousel-inner__trigger-left').element.parentElement)).toBe('hidden')
    wrapper.unmount()
  })

  it('shows the arrows when the cards overflow and scrolls by whole cards', async () => {
    const wrapper = mountCarousel(6)
    const inner = wrapper.find('.pb-carousel-inner').element as HTMLElement
    const left = wrapper.find('.pb-carousel-inner__trigger-left')
    const right = wrapper.find('.pb-carousel-inner__trigger-right')

    layOutCarousel(inner, 250)
    inner.dispatchEvent(new Event('scroll'))
    await nextTick()

    expect(visibility(left.element.parentElement)).toBe('hidden')
    expect(visibility(right.element.parentElement)).toBe('visible')

    await right.trigger('click')
    expect(inner.scrollLeft).toBe(220)
    expect(visibility(left.element.parentElement)).toBe('visible')

    await right.trigger('click')
    expect(inner.scrollLeft).toBe(400)
    expect(visibility(right.element.parentElement)).toBe('hidden')

    // Back from the end snaps to a card edge, so no card is cut at the left.
    await left.trigger('click')
    expect(inner.scrollLeft).toBe(220)
    wrapper.unmount()
  })

  it('keeps the arrows hidden when the cards fit', async () => {
    const wrapper = mountCarousel(2)
    const inner = wrapper.find('.pb-carousel-inner').element as HTMLElement

    layOutCarousel(inner, 500)
    inner.dispatchEvent(new Event('scroll'))
    await nextTick()

    expect(visibility(wrapper.find('.pb-carousel-inner__trigger-right').element.parentElement)).toBe('hidden')
    wrapper.unmount()
  })

  it('stops listening when it is removed', () => {
    const wrapper = mountCarousel(4)
    const inner = wrapper.find('.pb-carousel-inner').element as HTMLElement
    const remove = vi.spyOn(inner, 'removeEventListener')

    wrapper.unmount()

    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function))
  })

  it('watches size changes where ResizeObserver exists and works without it', async () => {
    const observe = vi.fn()
    const disconnect = vi.fn()
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = observe
        disconnect = disconnect
      }
    )
    const observed = mountCarousel(4)
    observed.unmount()

    expect(observe).toHaveBeenCalledOnce()
    expect(disconnect).toHaveBeenCalledOnce()

    vi.stubGlobal('ResizeObserver', undefined)
    const plain = mountCarousel(4)
    await flushPromises()

    expect(plain.find('.pb-carousel-inner').exists()).toBe(true)
    plain.unmount()
  })

  it('renders a carousel node without children', () => {
    const wrapper = mount(PoboContent, {
      props: { content: contentWith([{ tag: 'div', class: 'pb-carousel-container' }]) }
    })

    expect(wrapper.findAll('.pb-carousel-container > div')).toHaveLength(2)
    wrapper.unmount()
  })

  it('does nothing without an inner element', async () => {
    const wrapper = mount(PoboCarousel, { props: { tag: 'div', labels: ['Previous', 'Next'] as const } })
    const event = new MouseEvent('click', { cancelable: true })

    wrapper.find('.pb-carousel-inner__trigger-right').element.dispatchEvent(event)
    await nextTick()

    expect(event.defaultPrevented).toBe(true)
    expect(wrapper.find('.pb-carousel-inner__trigger-right').element.parentElement?.style.visibility).toBe('hidden')
    wrapper.unmount()
  })
})
