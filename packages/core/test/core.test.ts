import { describe, expect, it } from 'vitest'
import {
  GENERIC_CSS_URL,
  PAGE_WIDGET_TYPE,
  PoboUnsupportedVersionError,
  SUPPORTED_VERSIONS,
  VOID_TAGS,
  assertSupportedVersion,
  getStylesheets,
  isRenderableTag,
  isSupportedVersion,
  isPageWidget,
  isVoidTag,
  nodeAttributes,
  rootAttributes
} from '../src'
import type { PoboContent } from '../src'

describe('version', () => {
  it('supports version 1', () => {
    expect(SUPPORTED_VERSIONS).toEqual([1])
    expect(isSupportedVersion(1)).toBe(true)
    expect(isSupportedVersion(0)).toBe(false)
    expect(() => assertSupportedVersion(1)).not.toThrow()
  })

  it('refuses an unknown version with a descriptive error', () => {
    expect(() => assertSupportedVersion(99)).toThrow(PoboUnsupportedVersionError)

    try {
      assertSupportedVersion(99)
    } catch (error) {
      expect(error).toBeInstanceOf(Error)
      expect((error as PoboUnsupportedVersionError).name).toBe('PoboUnsupportedVersionError')
      expect((error as PoboUnsupportedVersionError).version).toBe(99)
      expect((error as PoboUnsupportedVersionError).message).toBe('Unsupported Pobo content version 99, supported: 1')
    }
  })
})

describe('tags', () => {
  it.each(['div', 'h2', 'custom-element', 'my-element-2', 'svg'])('prints %s', (tag: string) => {
    expect(isRenderableTag(tag)).toBe(true)
  })

  it.each(['script', 'style', 'iframe', 'object', 'embed', 'div onclick', '1div', 'DIV', '', '-div', 'div>'])(
    'refuses %j',
    (tag: string) => {
      expect(isRenderableTag(tag)).toBe(false)
    }
  )

  it('knows void tags', () => {
    expect([...VOID_TAGS].sort()).toEqual(['br', 'hr', 'img', 'source', 'wbr'])
    expect(isVoidTag('img')).toBe(true)
    expect(isVoidTag('div')).toBe(false)
  })
})

describe('nodeAttributes', () => {
  it('merges the class into the attributes', () => {
    expect(nodeAttributes({ tag: 'img', class: 'widget-image', attrs: { src: 'a.webp', alt: '' } })).toEqual({
      src: 'a.webp',
      alt: '',
      class: 'widget-image'
    })
  })

  it('returns an empty object for a bare node', () => {
    expect(nodeAttributes({ tag: 'div' })).toEqual({})
  })

  it('skips an empty class', () => {
    expect(nodeAttributes({ tag: 'div', class: '', attrs: { id: 'x' } })).toEqual({ id: 'x' })
  })

  it('lets the node class win over a class in attrs', () => {
    expect(nodeAttributes({ tag: 'div', class: 'node', attrs: { class: 'attr' } })).toEqual({ class: 'node' })
  })

  it('does not change the node', () => {
    const attrs: Record<string, string> = { id: 'x' }
    nodeAttributes({ tag: 'div', class: 'a', attrs })

    expect(attrs).toEqual({ id: 'x' })
  })
})

describe('stylesheets', () => {
  it('keeps the order and drops duplicates', () => {
    expect(getStylesheets({ css: ['generic.css', 'design/1.css', 'generic.css'] })).toEqual([
      'generic.css',
      'design/1.css'
    ])
  })

  it('returns nothing for content without styles', () => {
    expect(getStylesheets({ css: [] })).toEqual([])
  })

  it('points at the Pobo CDN for generic.css', () => {
    expect(GENERIC_CSS_URL).toBe('https://image.pobo.space/assets/generic.css')
  })
})

describe('root', () => {
  const content = (attrs?: Record<string, string>): Pick<PoboContent, 'lang' | 'root'> =>
    attrs === undefined ? { lang: 'cs' } : { lang: 'cs', root: { attrs } }

  it('keeps the data attributes of the eshop wrapper and puts the wrapper id and language last', () => {
    expect(
      rootAttributes(
        content({ 'data-pobo-content': 'product', 'data-pobo-design-id': '1', id: 'other', lang: 'de' }),
        'pobo-all-content'
      )
    ).toEqual({ 'data-pobo-content': 'product', 'data-pobo-design-id': '1', id: 'pobo-all-content', lang: 'cs' })
  })

  it('drops anything that is not a data attribute', () => {
    expect(
      rootAttributes(
        content({ onclick: 'alert(1)', style: 'display:none', class: 'x', 'data-': 'empty', 'data-Upper': 'x' }),
        'pobo-all-content'
      )
    ).toEqual({ id: 'pobo-all-content', lang: 'cs' })
  })

  it('works for trees without a root', () => {
    expect(rootAttributes(content(), 'pobo-detail')).toEqual({ id: 'pobo-detail', lang: 'cs' })
  })

  it('tells the whole page from one widget', () => {
    expect(PAGE_WIDGET_TYPE).toBe('page')
    expect(isPageWidget({ type: 'page' })).toBe(true)
    expect(isPageWidget({ type: 'section' })).toBe(false)
    expect(isPageWidget({ type: null })).toBe(false)
  })
})
