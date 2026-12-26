import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import type { PropType } from 'vue'
import type { PoboContent as PoboContentData, PoboNode } from '@pobo/core'
import { PoboContent } from '../src'
import { loadFixture } from '../../../fixtures'

const Picture = defineComponent({
  props: { node: { type: Object as PropType<PoboNode>, required: true } },
  setup: (props) => () => h('picture', { 'data-src': props.node.attrs?.src, 'data-tag': props.node.tag })
})

const withNodes = (nodes: PoboNode[], version: number = 1): PoboContentData => ({
  version,
  lang: 'en',
  designId: null,
  css: [],
  widgets: [{ id: 1, widgetId: 1, rootClass: null, type: null, nodes }]
})

describe('PoboContent', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('wraps the content in #pobo-all-content with the content language', () => {
    const wrapper = mount(PoboContent, { props: { content: loadFixture('generic').content } })

    expect(wrapper.attributes('id')).toBe('pobo-all-content')
    expect(wrapper.attributes('lang')).toBe('en')
  })

  it('puts the data attributes of the eshop wrapper on the root and keeps its id and language', () => {
    const { content } = loadFixture('page')
    const wrapper = mount(PoboContent, {
      props: { content: { ...content, root: { attrs: { ...content.root?.attrs, id: 'x', onclick: 'alert(1)' } } } }
    })

    expect(wrapper.attributes()).toEqual({
      'data-pobo-content': 'product',
      'data-pobo-design-id': '1',
      'data-pobo-page-id': '101',
      'data-pobo-lang': 'default',
      'data-pobo-version': '2.0',
      id: 'pobo-all-content',
      lang: 'en'
    })
    expect(wrapper.find('#pobo-inner-content #pobo-standard-widget [data-pobo-widget-id="8"]').exists()).toBe(true)
  })

  it('takes another wrapper id', () => {
    const wrapper = mount(PoboContent, { props: { content: withNodes([]), rootId: 'pobo-detail' } })

    expect(wrapper.attributes('id')).toBe('pobo-detail')
  })

  it('replaces a node by tag with a custom component, nested too', () => {
    const content = withNodes([{ tag: 'div', children: [{ tag: 'img', attrs: { src: 'a.webp' } }] }])
    const wrapper = mount(PoboContent, { props: { content, components: { img: Picture } } })

    expect(wrapper.find('picture').attributes('data-src')).toBe('a.webp')
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('lets a custom component render a tag the renderer would block', () => {
    const wrapper = mount(PoboContent, {
      props: { content: withNodes([{ tag: 'iframe', attrs: { src: 'video' } }]), components: { iframe: Picture } }
    })

    expect(wrapper.find('picture').attributes('data-tag')).toBe('iframe')
  })

  it('warns about an unsupported version and renders the content anyway', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const wrapper = mount(PoboContent, { props: { content: withNodes([{ tag: 'p', text: 'new shape' }], 2) } })

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Unsupported content version 2'))
    expect(wrapper.find('p').text()).toBe('new shape')
  })

  it('stays quiet about a supported version', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    mount(PoboContent, { props: { content: withNodes([]) } })

    expect(warn).not.toHaveBeenCalled()
  })

  it('leaves no comment placeholders where nodes were skipped', () => {
    const wrapper = mount(PoboContent, {
      props: {
        content: withNodes([
          { tag: 'script', text: 'x' },
          { tag: 'p', text: 'a' }
        ])
      }
    })

    expect(wrapper.html()).not.toContain('<!--')
  })
})
