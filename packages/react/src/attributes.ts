// The tree carries plain HTML attribute names and string values; React wants its own names,
// `true` for boolean attributes and an object for `style` (a string style throws).
const REACT_NAMES: Readonly<Record<string, string>> = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  colspan: 'colSpan',
  rowspan: 'rowSpan',
  srcset: 'srcSet',
  crossorigin: 'crossOrigin',
  referrerpolicy: 'referrerPolicy',
  allowfullscreen: 'allowFullScreen',
  frameborder: 'frameBorder',
  autoplay: 'autoPlay',
  playsinline: 'playsInline',
  readonly: 'readOnly',
  novalidate: 'noValidate',
  itemscope: 'itemScope',
  itemprop: 'itemProp',
  itemtype: 'itemType',
  maxlength: 'maxLength',
  datetime: 'dateTime',
  fetchpriority: 'fetchPriority',
  enterkeyhint: 'enterKeyHint',
  inputmode: 'inputMode',
  accesskey: 'accessKey',
  contenteditable: 'contentEditable',
  spellcheck: 'spellCheck'
}

const BOOLEAN_ATTRIBUTES: ReadonlySet<string> = new Set([
  'allowfullscreen',
  'async',
  'autoplay',
  'checked',
  'controls',
  'default',
  'defer',
  'disabled',
  'hidden',
  'itemscope',
  'loop',
  'multiple',
  'muted',
  'novalidate',
  'open',
  'playsinline',
  'readonly',
  'required',
  'reversed',
  'selected'
])

const splitDeclarations = (style: string): string[] => {
  const declarations: string[] = []
  let current = ''
  let depth = 0
  let quote: string | null = null

  for (const char of style) {
    if (quote !== null) {
      quote = char === quote ? null : quote
    } else if (char === '"' || char === "'") {
      quote = char
    } else if (char === '(') {
      depth++
    } else if (char === ')') {
      depth = Math.max(0, depth - 1)
    } else if (char === ';' && depth === 0) {
      declarations.push(current)
      current = ''
      continue
    }

    current += char
  }

  declarations.push(current)

  return declarations
}

const toReactStyleName = (property: string): string => {
  if (property.startsWith('--')) {
    return property
  }

  const lower: string = property.toLowerCase()
  const withoutMs: string = lower.startsWith('-ms-') ? lower.slice(1) : lower

  return withoutMs.replace(/-([a-z])/g, (_match: string, letter: string): string => letter.toUpperCase())
}

export const parseStyle = (style: string): Record<string, string> => {
  const result: Record<string, string> = {}

  for (const declaration of splitDeclarations(style)) {
    const colon: number = declaration.indexOf(':')
    const property: string = declaration.slice(0, colon).trim()
    const value: string = declaration.slice(colon + 1).trim()

    if (colon > 0 && property !== '' && value !== '') {
      result[toReactStyleName(property)] = value
    }
  }

  return result
}

export const toReactProps = (attributes: Record<string, string>): Record<string, unknown> => {
  const props: Record<string, unknown> = {}

  for (const [name, value] of Object.entries(attributes)) {
    const lower: string = name.toLowerCase()

    if (lower === 'style') {
      props.style = parseStyle(value)
    } else if (BOOLEAN_ATTRIBUTES.has(lower)) {
      props[REACT_NAMES[lower] ?? lower] = value !== 'false'
    } else {
      props[REACT_NAMES[lower] ?? name] = value
    }
  }

  return props
}
