import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { PoboNode } from '@pobo/core'
import { PoboContent } from '../src'
import { loadFixture, normalizeHtml } from '../../../fixtures'

const inner = (markup: string): string => markup.replace(/^<div[^>]*>/, '').replace(/<\/div>$/, '')

describe('PoboContent', () => {
  it('renders the generic fixture exactly on the server', () => {
    const { content, html } = loadFixture('generic')
    const markup = renderToStaticMarkup(<PoboContent content={content} />)

    expect(markup.startsWith('<div id="pobo-all-content" lang="cs">')).toBe(true)
    expect(normalizeHtml(inner(markup)).replace(/"\/>/g, '">')).toBe(normalizeHtml(html))
  })

  it('replaces a node by tag with a custom component', () => {
    const { content } = loadFixture('generic')
    const Picture = ({ node }: { node: PoboNode }) => <picture data-src={node.attrs?.src} />
    const markup = renderToStaticMarkup(<PoboContent content={content} components={{ img: Picture }} />)

    expect(markup).toContain('<picture data-src="https://image.pobo.space/demo/mug.webp">')
    expect(markup).not.toContain('<img')
  })
})
