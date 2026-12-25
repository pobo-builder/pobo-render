import type { PoboContent } from './types'

/** Stylesheets the content needs, in the order the server sent them, without duplicates. */
export const getStylesheets = (content: Pick<PoboContent, 'css'>): string[] => [...new Set(content.css)]
