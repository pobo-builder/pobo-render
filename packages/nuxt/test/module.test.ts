import { existsSync } from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const addComponent = vi.fn()

vi.mock('@nuxt/kit', () => ({
  addComponent,
  defineNuxtModule: (definition: unknown) => definition
}))

interface ModuleDefinition {
  meta: { name: string; configKey: string; compatibility: { nuxt: string } }
  defaults: { prefix: string; genericCss: boolean }
  setup: (options: { prefix: string; genericCss: boolean }, nuxt: unknown) => void
}

type FakeNuxt = { options: { app: { head: { link?: Record<string, string>[] } } } }

const fakeNuxt = (): FakeNuxt => ({ options: { app: { head: { link: [{ rel: 'icon', href: '/favicon.ico' }] } } } })

const load = async (): Promise<ModuleDefinition> =>
  (await import('../src/module')).default as unknown as ModuleDefinition

describe('Nuxt module', () => {
  beforeEach(() => {
    addComponent.mockClear()
  })

  it('describes itself for Nuxt', async () => {
    const module = await load()

    expect(module.meta).toEqual({ name: '@pobo/nuxt', configKey: 'pobo', compatibility: { nuxt: '>=3.13.0' } })
    expect(module.defaults).toEqual({ prefix: '', genericCss: true })
  })

  it('registers PoboContent from the @pobo/vue build and adds generic.css by default', async () => {
    const module = await load()
    const nuxt = fakeNuxt()

    module.setup(module.defaults, nuxt)

    const registration = addComponent.mock.calls[0]?.[0] as { name: string; export: string; filePath: string }
    expect(registration.name).toBe('PoboContent')
    expect(registration.export).toBe('PoboContent')
    expect(registration.filePath.replace(/\\/g, '/')).toMatch(/\/vue\/dist\/index\.js$/)
    expect(nuxt.options.app.head.link).toEqual([
      { rel: 'icon', href: '/favicon.ico' },
      { rel: 'stylesheet', href: 'https://image.pobo.space/assets/generic.css' }
    ])
  })

  it('points at a file that exists once @pobo/vue is built', async () => {
    const { resolveVueEntry } = await import('../src/module')

    expect(existsSync(resolveVueEntry())).toBe(true)
  })

  it('adds generic.css to a head without any links yet', async () => {
    const module = await load()
    const nuxt: FakeNuxt = { options: { app: { head: {} } } }

    module.setup(module.defaults, nuxt)

    expect(nuxt.options.app.head.link).toEqual([
      { rel: 'stylesheet', href: 'https://image.pobo.space/assets/generic.css' }
    ])
  })

  it('uses the prefix and leaves the head alone without generic.css', async () => {
    const module = await load()
    const nuxt = fakeNuxt()

    module.setup({ prefix: 'Pobo', genericCss: false }, nuxt)

    expect(addComponent).toHaveBeenCalledWith(expect.objectContaining({ name: 'PoboPoboContent' }))
    expect(nuxt.options.app.head.link).toHaveLength(1)
  })
})
