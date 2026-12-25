import type { PoboContent } from './types'

export const GENERIC_CSS_URL: string = 'https://image.pobo.space/assets/generic.css'

/** Stylesheets the content needs, in the order the server sent them, without duplicates. */
export const getStylesheets = (content: Pick<PoboContent, 'css'>): string[] => [...new Set(content.css)]
