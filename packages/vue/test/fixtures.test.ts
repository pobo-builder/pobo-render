import { describe, expect, it } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { PoboContent } from '../src'
import { canonicalHtml, listFixtures, loadFixture } from '../../../fixtures'

const ROOT = /^<div id="pobo-all-content" lang="[a-z]+">([\s\S]*)<\/div>$/

describe.each(listFixtures())('fixture %s', (name: string) => {
  const { content, html } = loadFixture(name)

  it('renders the expected markup on the server', async () => {
    const markup: string = await renderToString(createSSRApp({ render: () => h(PoboContent, { content }) }))
    const inner: string | undefined = ROOT.exec(markup)?.[1]

    expect(inner).toBeDefined()
    expect(canonicalHtml(inner ?? '')).toBe(canonicalHtml(html))
  })

  it('renders the expected markup in the browser', () => {
    const wrapper = mount(PoboContent, { props: { content } })

    expect(wrapper.attributes('lang')).toBe(content.lang)
    expect(canonicalHtml(wrapper.element.innerHTML)).toBe(canonicalHtml(html))
  })
})
