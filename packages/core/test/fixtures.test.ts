import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { isSupportedVersion } from '../src'
import type { PoboNode } from '../src'
import { fixturesDirectory, listFixtures, loadFixture } from '../../../fixtures'

// The repository is public: fixtures may only point at the Pobo demo assets or reserved example domains.
const ALLOWED_URL_PREFIXES: readonly string[] = [
  'https://image.pobo.space/demo/',
  'https://image.pobo.space/assets/',
  'https://image.pobo.space/design/1.css',
  'https://example.com',
  'https://schema.org/'
]

const walk = (nodes: PoboNode[], visit: (node: PoboNode) => void): void => {
  for (const node of nodes) {
    visit(node)
    walk(node.children ?? [], visit)
  }
}

const urlsIn = (text: string): string[] => text.match(/https?:\/\/[^\s"'<>,)]+/g) ?? []

describe('fixtures', () => {
  it('has a set to test against', () => {
    expect(listFixtures().length).toBeGreaterThanOrEqual(15)
  })

  describe.each(listFixtures())('%s', (name: string) => {
    const { content, html } = loadFixture(name)

    it('has its expected markup next to it', () => {
      expect(existsSync(join(fixturesDirectory, name + '.html'))).toBe(true)
    })

    it('uses a supported shape', () => {
      expect(isSupportedVersion(content.version)).toBe(true)
      expect(content.lang).toMatch(/^[a-z]{2}$/)
      expect(Array.isArray(content.css)).toBe(true)
      expect(new Set(content.widgets.map((widget) => widget.id)).size).toBe(content.widgets.length)
    })

    it('gives every node a string tag', () => {
      for (const widget of content.widgets) {
        walk(widget.nodes, (node: PoboNode) => {
          expect(typeof node.tag).toBe('string')
        })
      }
    })

    it('points only at demo assets and example domains', () => {
      const urls: string[] = [...urlsIn(JSON.stringify(content)), ...urlsIn(html)]

      for (const url of urls) {
        expect(
          ALLOWED_URL_PREFIXES.some((prefix: string) => url.startsWith(prefix)),
          url
        ).toBe(true)
      }
    })
  })
})
