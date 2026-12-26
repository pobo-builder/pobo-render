import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { PoboContent as PoboContentData, PoboNode } from '@pobo/core'
import { PoboContent } from '../src'
import { loadFixture } from '../../../fixtures'

const Picture = ({ node }: { node: PoboNode }) => <picture data-src={node.attrs?.src} data-tag={node.tag} />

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
    const markup = renderToStaticMarkup(<PoboContent content={loadFixture('generic').content} />)

    expect(markup.startsWith('<div id="pobo-all-content" lang="en">')).toBe(true)
  })

  it('puts the data attributes of the eshop wrapper on the root and keeps its id and language', () => {
    const { content } = loadFixture('page')
    const markup = renderToStaticMarkup(
      <PoboContent
        content={{ ...content, root: { attrs: { ...content.root?.attrs, id: 'x', onclick: 'alert(1)' } } }}
      />
    )

    expect(
      markup.startsWith(
        '<div data-pobo-content="product" data-pobo-design-id="1" data-pobo-page-id="101" data-pobo-lang="default" data-pobo-version="2.0" id="pobo-all-content" lang="en">'
      )
    ).toBe(true)
    expect(markup).not.toContain('onclick')
    expect(markup).toContain('<div id="pobo-inner-content"><div id="pobo-standard-widget">')
  })

  it('takes another wrapper id', () => {
    expect(renderToStaticMarkup(<PoboContent content={withNodes([])} rootId="pobo-detail" />)).toBe(
      '<div id="pobo-detail" lang="en"></div>'
    )
  })

  it('replaces a node by tag with a custom component, nested too', () => {
    const content = withNodes([{ tag: 'div', children: [{ tag: 'img', attrs: { src: 'a.webp' } }] }])
    const markup = renderToStaticMarkup(<PoboContent content={content} components={{ img: Picture }} />)

    expect(markup).toContain('<picture data-src="a.webp" data-tag="img">')
    expect(markup).not.toContain('<img')
  })

  it('lets a custom component render a tag the renderer would block', () => {
    const markup = renderToStaticMarkup(
      <PoboContent content={withNodes([{ tag: 'iframe', attrs: { src: 'video' } }])} components={{ iframe: Picture }} />
    )

    expect(markup).toContain('data-tag="iframe"')
  })

  it('warns about an unsupported version and renders the content anyway', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const markup = renderToStaticMarkup(<PoboContent content={withNodes([{ tag: 'p', text: 'new shape' }], 2)} />)

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Unsupported content version 2'))
    expect(markup).toContain('<p>new shape</p>')
  })

  it('stays quiet about a supported version', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    renderToStaticMarkup(<PoboContent content={withNodes([])} />)

    expect(warn).not.toHaveBeenCalled()
  })
})
