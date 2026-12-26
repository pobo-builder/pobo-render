import { describe, expect, it } from 'vitest'
import { parseStyle, toReactProps } from '../src'

describe('parseStyle', () => {
  it('keeps custom properties and camel-cases the rest', () => {
    expect(parseStyle('--pobo-x: 10%; margin-top: 8px; background-color:red')).toEqual({
      '--pobo-x': '10%',
      marginTop: '8px',
      backgroundColor: 'red'
    })
  })

  it('handles vendor prefixes the way React expects them', () => {
    expect(parseStyle('-webkit-line-clamp: 2; -ms-flex: 1; -moz-appearance: none')).toEqual({
      WebkitLineClamp: '2',
      msFlex: '1',
      MozAppearance: 'none'
    })
  })

  it('does not split inside parentheses or quotes', () => {
    expect(parseStyle('background: url(\'data:image/svg+xml;utf8,<svg/>\'); content: "a;b"')).toEqual({
      background: "url('data:image/svg+xml;utf8,<svg/>')",
      content: '"a;b"'
    })
  })

  it('skips empty and broken declarations', () => {
    expect(parseStyle(' ; color ; : red; width:; height: 4px;; ')).toEqual({ height: '4px' })
  })

  it('survives an extra closing parenthesis', () => {
    expect(parseStyle('width: calc(1px)); color: red')).toEqual({ width: 'calc(1px))', color: 'red' })
  })

  it('lowercases property names', () => {
    expect(parseStyle('Margin-Top: 1px')).toEqual({ marginTop: '1px' })
  })
})

describe('toReactProps', () => {
  it('renames HTML attributes React knows under another name', () => {
    expect(
      toReactProps({ class: 'a', for: 'b', tabindex: '0', colspan: '2', srcset: 'x 1x', crossorigin: 'anonymous' })
    ).toEqual({
      className: 'a',
      htmlFor: 'b',
      tabIndex: '0',
      colSpan: '2',
      srcSet: 'x 1x',
      crossOrigin: 'anonymous'
    })
  })

  it('turns boolean attributes into booleans', () => {
    expect(toReactProps({ controls: '', muted: 'muted', playsinline: '', autoplay: 'false', hidden: '' })).toEqual({
      controls: true,
      muted: true,
      playsInline: true,
      autoPlay: false,
      hidden: true
    })
  })

  it('parses the style string into an object', () => {
    expect(toReactProps({ style: 'left: 5px' })).toEqual({ style: { left: '5px' } })
  })

  it('passes unknown, data and aria attributes through unchanged', () => {
    expect(toReactProps({ 'data-pobo-id': '1', 'aria-label': 'x', loading: 'lazy', Title: 'T' })).toEqual({
      'data-pobo-id': '1',
      'aria-label': 'x',
      loading: 'lazy',
      Title: 'T'
    })
  })

  it('matches attribute names case-insensitively', () => {
    expect(toReactProps({ CLASS: 'a', STYLE: 'top: 0', CONTROLS: '' })).toEqual({
      className: 'a',
      style: { top: '0' },
      controls: true
    })
  })
})
