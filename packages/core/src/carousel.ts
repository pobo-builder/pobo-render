import type { PoboNode } from './types'

export const CAROUSEL_CONTAINER_CLASS: string = 'pb-carousel-container'
export const CAROUSEL_INNER_CLASS: string = 'pb-carousel-inner'

// Below this many pixels from an edge the carousel counts as scrolled to that edge.
export const CAROUSEL_EDGE_TOLERANCE: number = 20

const ARROW_LABELS: Readonly<Record<string, readonly [string, string]>> = {
  cs: ['Předchozí', 'Další'],
  sk: ['Predchádzajúce', 'Ďalšie'],
  pl: ['Poprzednie', 'Następne'],
  hu: ['Előző', 'Következő'],
  de: ['Zurück', 'Weiter'],
  ro: ['Anterior', 'Următor'],
  en: ['Previous', 'Next']
}

export const carouselArrowLabels = (lang: string): readonly [string, string] =>
  ARROW_LABELS[lang.slice(0, 2).toLowerCase()] ?? ['Previous', 'Next']

export const isCarouselNode = (node: PoboNode): boolean =>
  (node.class ?? '').split(/\s+/).includes(CAROUSEL_CONTAINER_CLASS)

interface CarouselMeasure {
  step: number
  pitch: number | null
}

/**
 * Distance from one card to the next. Measured, not read from `gap`: older carousels space
 * their inline-block cards with margins.
 */
const cardPitch = (first: Element, cardWidth: number, inner: HTMLElement): number => {
  const second: Element | null = first.nextElementSibling
  const measured: number =
    second === null ? 0 : second.getBoundingClientRect().left - first.getBoundingClientRect().left

  if (measured > 0) {
    return measured
  }

  const gap: number = parseFloat(window.getComputedStyle(inner).columnGap)

  return cardWidth + (Number.isNaN(gap) ? 0 : gap)
}

/** How far one arrow click moves: as many whole cards as fit, at least one. */
export const measureCarousel = (inner: HTMLElement): CarouselMeasure => {
  const first: Element | null = inner.firstElementChild
  const visibleWidth: number = inner.clientWidth
  const cardWidth: number = first === null ? 0 : first.getBoundingClientRect().width

  if (first === null || cardWidth <= 0) {
    return { step: visibleWidth, pitch: null }
  }

  const pitch: number = cardPitch(first, cardWidth, inner)
  const visibleCards: number = Math.max(1, Math.floor((visibleWidth + pitch - cardWidth) / pitch))

  return { step: visibleCards * pitch, pitch }
}

/** Where one arrow click scrolls to, snapped to the card grid; the ends stay exact. */
export const carouselTarget = (inner: HTMLElement, direction: 1 | -1): number => {
  const { step, pitch } = measureCarousel(inner)
  const max: number = Math.max(0, inner.scrollWidth - inner.clientWidth)
  const raw: number = Math.min(max, Math.max(0, inner.scrollLeft + direction * step))

  if (pitch === null || raw === max || raw === 0) {
    return raw
  }

  // The step is a whole number of pitches, so the snapped target always moves in the click's
  // direction (pobo-plugin also checks that, the check can never fail).
  return Math.min(max, Math.round(raw / pitch) * pitch)
}

/** An arrow shows only when there is somewhere to go. */
export const carouselArrows = (
  inner: Pick<HTMLElement, 'scrollLeft' | 'scrollWidth' | 'clientWidth'>
): { left: boolean; right: boolean } => {
  const overflows: boolean = inner.scrollWidth > inner.clientWidth

  return {
    left: overflows && inner.scrollLeft >= CAROUSEL_EDGE_TOLERANCE,
    right: overflows && inner.scrollWidth - inner.clientWidth - CAROUSEL_EDGE_TOLERANCE >= inner.scrollLeft
  }
}

/** Style of an arrow: hidden arrows keep their place, so showing one never moves the cards. */
export const carouselArrowStyle = (visible: boolean): Record<string, string> => ({
  visibility: visible ? 'visible' : 'hidden',
  opacity: visible ? '100%' : '0%'
})
