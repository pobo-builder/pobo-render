import { describe, expect, it } from 'vitest'
import {
  PoboUnsupportedVersionError,
  assertSupportedVersion,
  getStylesheets,
  isRenderableTag,
  isVoidTag,
  nodeAttributes
} from '../src'

describe('version', () => {
  it('accepts version 1 and refuses an unknown one', () => {
    expect(() => assertSupportedVersion(1)).not.toThrow()
    expect(() => assertSupportedVersion(99)).toThrow(PoboUnsupportedVersionError)
  })
})

describe('nodes', () => {
  it('prints ordinary tags and refuses active or malformed ones', () => {
    expect(isRenderableTag('div')).toBe(true)
    expect(isRenderableTag('custom-element')).toBe(true)
    expect(isRenderableTag('script')).toBe(false)
    expect(isRenderableTag('div onclick')).toBe(false)
  })

  it('knows void tags', () => {
    expect(isVoidTag('img')).toBe(true)
    expect(isVoidTag('div')).toBe(false)
  })

  it('merges the class into the attributes', () => {
    expect(nodeAttributes({ tag: 'img', class: 'widget-image', attrs: { src: 'a.webp', alt: '' } })).toEqual({
      src: 'a.webp',
      alt: '',
      class: 'widget-image'
    })
  })
})

describe('stylesheets', () => {
  it('keeps the order and drops duplicates', () => {
    expect(getStylesheets({ css: ['generic.css', 'design/1.css', 'generic.css'] })).toEqual(['generic.css', 'design/1.css'])
  })
})
