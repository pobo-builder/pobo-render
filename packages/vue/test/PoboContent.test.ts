import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import type { PropType } from 'vue'
import type { PoboNode } from '@pobo/core'
import { PoboContent } from '../src'
import { loadFixture, normalizeHtml } from '../../../fixtures'

describe('PoboContent', () => {
  it('renders the generic fixture exactly', () => {
    const { content, html } = loadFixture('generic')
    const wrapper = mount(PoboContent, { props: { content } })

    expect(wrapper.attributes('id')).toBe('pobo-all-content')
    expect(normalizeHtml(wrapper.element.innerHTML)).toBe(normalizeHtml(html))
  })

  it('replaces a node by tag with a custom component', () => {
    const { content } = loadFixture('generic')
    const Picture = defineComponent({
      props: { node: { type: Object as PropType<PoboNode>, required: true } },
      setup: (props) => () => h('picture', { 'data-src': props.node.attrs?.src })
    })
    const wrapper = mount(PoboContent, { props: { content, components: { img: Picture } } })

    expect(wrapper.find('picture').attributes('data-src')).toBe('https://image.pobo.space/demo/mug.webp')
    expect(wrapper.find('img').exists()).toBe(false)
  })
})
