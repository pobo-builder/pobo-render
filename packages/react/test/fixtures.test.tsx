import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { PoboContent } from '../src'
import { canonicalHtml, listFixtures, loadFixture } from '../../../fixtures'

// The wrapper carries the data attributes of `root.attrs` too; those are checked in the component tests.
const ROOT = /^<div [^>]*\bid="pobo-all-content"[^>]*>([\s\S]*)<\/div>$/

describe.each(listFixtures())('fixture %s', (name: string) => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the expected markup on the server without React warnings', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { content, html } = loadFixture(name)
    const markup: string = renderToStaticMarkup(<PoboContent content={content} />)
    const inner: string | undefined = ROOT.exec(markup)?.[1]

    expect(inner).toBeDefined()
    expect(canonicalHtml(inner ?? '')).toBe(canonicalHtml(html))
    expect(errors).not.toHaveBeenCalled()
  })
})
