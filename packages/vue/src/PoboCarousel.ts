import { defineComponent, h, onBeforeUnmount, onMounted, ref } from 'vue'
import type { PropType, Ref, VNode } from 'vue'
import { CAROUSEL_INNER_CLASS, carouselArrowStyle, carouselArrows, carouselTarget } from '@pobo/core'

/**
 * `.pb-carousel-container` with the two arrows pobo-plugin adds in the browser. Arrows start
 * hidden (also on the server) and show once the carousel is measured and has somewhere to go.
 */
export const PoboCarousel = defineComponent({
  name: 'PoboCarousel',
  props: {
    tag: { type: String, required: true },
    attrs: { type: Object as PropType<Record<string, string>>, default: () => ({}) },
    labels: { type: Array as unknown as PropType<readonly [string, string]>, required: true }
  },
  setup(props, { slots }) {
    const root: Ref<HTMLElement | null> = ref(null)
    const left: Ref<boolean> = ref(false)
    const right: Ref<boolean> = ref(false)
    let inner: HTMLElement | null = null
    let observer: ResizeObserver | null = null
    let onScroll: (() => void) | null = null

    const sync = (element: HTMLElement): void => {
      const arrows = carouselArrows(element)
      left.value = arrows.left
      right.value = arrows.right
    }

    const move = (event: Event, direction: 1 | -1): void => {
      event.preventDefault()

      if (inner !== null) {
        inner.scrollLeft = carouselTarget(inner, direction)
        sync(inner)
      }
    }

    onMounted((): void => {
      const element: HTMLElement | null = root.value?.querySelector<HTMLElement>('.' + CAROUSEL_INNER_CLASS) ?? null

      if (element === null) {
        return
      }

      const update = (): void => sync(element)
      inner = element
      onScroll = update
      element.addEventListener('scroll', update, { passive: true })

      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(update)
        observer.observe(element)
      }

      update()
    })

    onBeforeUnmount((): void => {
      if (inner !== null && onScroll !== null) {
        inner.removeEventListener('scroll', onScroll)
      }
      observer?.disconnect()
    })

    const arrow = (side: 'left' | 'right', visible: boolean, label: string, direction: 1 | -1): VNode =>
      h('div', { style: carouselArrowStyle(visible) }, [
        h('a', {
          class: 'pb-carousel-inner__trigger-' + side,
          href: '#',
          'aria-label': label,
          onClick: (event: Event): void => move(event, direction)
        })
      ])

    return (): VNode =>
      h(props.tag, { ...props.attrs, ref: root }, [
        ...(slots.default?.() ?? []),
        arrow('left', left.value, props.labels[0], -1),
        arrow('right', right.value, props.labels[1], 1)
      ])
  }
})
