import { createElement, useEffect, useRef, useState } from 'react'
import type { MouseEvent, ReactElement, ReactNode } from 'react'
import { CAROUSEL_INNER_CLASS, carouselArrowStyle, carouselArrows, carouselTarget } from '@pobo/core'

export interface PoboCarouselProps {
  tag: string
  props: Record<string, unknown>
  labels: readonly [string, string]
  children?: ReactNode
}

/**
 * `.pb-carousel-container` with the two arrows pobo-plugin adds in the browser. Arrows start
 * hidden (also on the server) and show once the carousel is measured and has somewhere to go.
 */
export const PoboCarousel = ({ tag, props, labels, children }: PoboCarouselProps): ReactElement => {
  const root = useRef<HTMLElement | null>(null)
  const [arrows, setArrows] = useState<{ left: boolean; right: boolean }>({ left: false, right: false })

  const inner = (): HTMLElement | null => root.current?.querySelector<HTMLElement>('.' + CAROUSEL_INNER_CLASS) ?? null

  useEffect((): (() => void) | undefined => {
    const element: HTMLElement | null = inner()

    if (element === null) {
      return undefined
    }

    const update = (): void => setArrows(carouselArrows(element))
    const observer: ResizeObserver | null = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)

    element.addEventListener('scroll', update, { passive: true })
    observer?.observe(element)
    update()

    return (): void => {
      element.removeEventListener('scroll', update)
      observer?.disconnect()
    }
  }, [])

  const move = (event: MouseEvent, direction: 1 | -1): void => {
    event.preventDefault()
    const element: HTMLElement | null = inner()

    if (element !== null) {
      element.scrollLeft = carouselTarget(element, direction)
      setArrows(carouselArrows(element))
    }
  }

  return createElement(
    tag,
    // Hands the ref to the element; nothing reads `root.current` during render.
    // eslint-disable-next-line react-hooks/refs
    { ...props, ref: root },
    children,
    <div key="pobo-arrow-left" style={carouselArrowStyle(arrows.left)}>
      <a
        className="pb-carousel-inner__trigger-left"
        href="#"
        aria-label={labels[0]}
        onClick={(event) => move(event, -1)}
      />
    </div>,
    <div key="pobo-arrow-right" style={carouselArrowStyle(arrows.right)}>
      <a
        className="pb-carousel-inner__trigger-right"
        href="#"
        aria-label={labels[1]}
        onClick={(event) => move(event, 1)}
      />
    </div>
  )
}
