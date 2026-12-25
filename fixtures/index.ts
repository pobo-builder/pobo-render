import { readFileSync } from 'node:fs'
import type { PoboContent } from '../packages/core/src'

const read = (file: string): string => readFileSync(new URL(file, import.meta.url), 'utf8')

export const loadFixture = (name: string): { content: PoboContent; html: string } => ({
  content: JSON.parse(read(name + '.json')) as PoboContent,
  html: read(name + '.html')
})

export const normalizeHtml = (html: string): string => html.replace(/>\s+</g, '><').trim()
