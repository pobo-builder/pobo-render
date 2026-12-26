// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  CAROUSEL_CONTAINER_CLASS,
  CAROUSEL_EDGE_TOLERANCE,
  CAROUSEL_INNER_CLASS,
  carouselArrowLabels,
  carouselArrowStyle,
  carouselArrows,
  carouselTarget,
  isCarouselNode,
  measureCarousel
} from '../src'

interface Layout {
  clientWidth: number
  scrollWidth: number
  scrollLeft?: number
  cards?: { left: number; width: number }[]
}

export const carouselElement = ({ clientWidth, scrollWidth, scrollLeft = 0, cards = [] }: Layout): HTMLElement => {
  const inner: HTMLElement = document.createElement('div')
  let position: number = scrollLeft

  Object.defineProperty(inner, 'clientWidth', { value: clientWidth })
  Object.defineProperty(inner, 'scrollWidth', { value: scrollWidth })
  Object.defineProperty(inner, 'scrollLeft', {
    get: (): number => position,
    set: (value: number): void => {
      position = value
    }
  })

  for (const card of cards) {
    const element: HTMLElement = document.createElement('div')
    element.getBoundingClientRect = (): DOMRect => ({ left: card.left, width: card.width }) as DOMRect
    inner.appendChild(element)
  }

  return inner
}

// Four cards 100 px wide, 10 px apart, 250 px visible: two whole cards per click.
const fourCards = (scrollLeft: number = 0): HTMLElement =>
  carouselElement({
    clientWidth: 250,
    scrollWidth: 430,
    scrollLeft,
    cards: [0, 110, 220, 330].map((left: number) => ({ left, width: 100 }))
  })

afterEach(() => {
  vi.restoreAllMocks()
})

describe('carousel nodes and labels', () => {
  it('recognises the container class among others', () => {
    expect(CAROUSEL_CONTAINER_CLASS).toBe('pb-carousel-container')
    expect(CAROUSEL_INNER_CLASS).toBe('pb-carousel-inner')
    expect(isCarouselNode({ tag: 'div', class: 'rc-product-carousel  pb-carousel-container' })).toBe(true)
    expect(isCarouselNode({ tag: 'div', class: 'pb-carousel-container-x' })).toBe(false)
    expect(isCarouselNode({ tag: 'div' })).toBe(false)
  })

  it('labels the arrows in the content language, English otherwise', () => {
    expect(carouselArrowLabels('cs')).toEqual(['Předchozí', 'Další'])
    expect(carouselArrowLabels('de-AT')).toEqual(['Zurück', 'Weiter'])
    expect(carouselArrowLabels('HU')).toEqual(['Előző', 'Következő'])
    expect(carouselArrowLabels('vi')).toEqual(['Previous', 'Next'])
  })
})

describe('measureCarousel', () => {
  it('steps by the whole cards that fit', () => {
    expect(measureCarousel(fourCards())).toEqual({ step: 220, pitch: 110 })
  })

  it('steps at least one card when a card is wider than the carousel', () => {
    const inner = carouselElement({
      clientWidth: 80,
      scrollWidth: 400,
      cards: [
        { left: 0, width: 100 },
        { left: 110, width: 100 }
      ]
    })

    expect(measureCarousel(inner)).toEqual({ step: 110, pitch: 110 })
  })

  it('falls back to the visible width without cards or without measurable cards', () => {
    expect(measureCarousel(carouselElement({ clientWidth: 300, scrollWidth: 300 }))).toEqual({ step: 300, pitch: null })
    expect(
      measureCarousel(carouselElement({ clientWidth: 300, scrollWidth: 600, cards: [{ left: 0, width: 0 }] }))
    ).toEqual({
      step: 300,
      pitch: null
    })
  })

  it('reads the gap of a single card from CSS, or none', () => {
    const single = (): HTMLElement =>
      carouselElement({ clientWidth: 250, scrollWidth: 250, cards: [{ left: 0, width: 100 }] })

    vi.spyOn(window, 'getComputedStyle').mockReturnValue({ columnGap: '10px' } as CSSStyleDeclaration)
    expect(measureCarousel(single())).toEqual({ step: 220, pitch: 110 })

    vi.spyOn(window, 'getComputedStyle').mockReturnValue({ columnGap: 'normal' } as CSSStyleDeclaration)
    expect(measureCarousel(single())).toEqual({ step: 200, pitch: 100 })
  })

  it('ignores a second card that does not sit to the right', () => {
    const inner = carouselElement({
      clientWidth: 250,
      scrollWidth: 430,
      cards: [
        { left: 0, width: 100 },
        { left: 0, width: 100 }
      ]
    })
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({ columnGap: '20px' } as CSSStyleDeclaration)

    expect(measureCarousel(inner).pitch).toBe(120)
  })
})

describe('carouselTarget', () => {
  it('moves forward by the step and stops exactly at the end', () => {
    expect(carouselTarget(fourCards(0), 1)).toBe(180)
    expect(carouselTarget(fourCards(150), 1)).toBe(180)
  })

  it('moves back to the exact start', () => {
    expect(carouselTarget(fourCards(180), -1)).toBe(0)
  })

  it('snaps to the card grid away from the ends', () => {
    const inner = carouselElement({
      clientWidth: 250,
      scrollWidth: 1000,
      scrollLeft: 400,
      cards: [0, 110, 220].map((left: number) => ({ left, width: 100 }))
    })

    expect(carouselTarget(inner, 1)).toBe(660)
    expect(carouselTarget(inner, -1)).toBe(220)
  })

  it('moves one card when a card is wider than the carousel', () => {
    const inner = carouselElement({
      clientWidth: 100,
      scrollWidth: 1000,
      scrollLeft: 100,
      cards: [
        { left: 0, width: 300 },
        { left: 400, width: 300 }
      ]
    })

    expect(carouselTarget(inner, 1)).toBe(400)
    expect(carouselTarget(inner, -1)).toBe(0)
  })

  it('moves by the visible width without measurable cards', () => {
    expect(carouselTarget(carouselElement({ clientWidth: 200, scrollWidth: 1000, scrollLeft: 100 }), 1)).toBe(300)
  })
})

describe('carouselArrows', () => {
  it('hides both arrows when the cards fit', () => {
    expect(carouselArrows({ scrollLeft: 0, scrollWidth: 300, clientWidth: 300 })).toEqual({ left: false, right: false })
  })

  it('shows only the way that is left', () => {
    expect(carouselArrows({ scrollLeft: 0, scrollWidth: 600, clientWidth: 300 })).toEqual({ left: false, right: true })
    expect(carouselArrows({ scrollLeft: 150, scrollWidth: 600, clientWidth: 300 })).toEqual({ left: true, right: true })
    expect(carouselArrows({ scrollLeft: 300, scrollWidth: 600, clientWidth: 300 })).toEqual({
      left: true,
      right: false
    })
  })

  it('counts the last pixels before an edge as the edge', () => {
    expect(carouselArrows({ scrollLeft: CAROUSEL_EDGE_TOLERANCE - 1, scrollWidth: 600, clientWidth: 300 }).left).toBe(
      false
    )
    expect(
      carouselArrows({ scrollLeft: 300 - CAROUSEL_EDGE_TOLERANCE + 1, scrollWidth: 600, clientWidth: 300 }).right
    ).toBe(false)
  })

  it('styles a hidden arrow so it keeps its place', () => {
    expect(carouselArrowStyle(true)).toEqual({ visibility: 'visible', opacity: '100%' })
    expect(carouselArrowStyle(false)).toEqual({ visibility: 'hidden', opacity: '0%' })
  })
})
