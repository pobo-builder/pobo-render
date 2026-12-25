import { beforeEach, describe, expect, it, vi } from 'vitest'

const addComponent = vi.fn()

vi.mock('@nuxt/kit', () => ({
  addComponent,
  defineNuxtModule: (definition: unknown) => definition
}))

interface ModuleDefinition {
  meta: { configKey: string }
  defaults: { prefix: string; genericCss: boolean }
  setup: (options: { prefix: string; genericCss: boolean }, nuxt: unknown) => void
}

const fakeNuxt = (): { options: { app: { head: { link?: Record<string, string>[] } } } } => ({
  options: { app: { head: { link: [{ rel: 'icon', href: '/favicon.ico' }] } } }
})

describe('Nuxt module', () => {
  beforeEach(() => {
    addComponent.mockClear()
  })

  it('registers PoboContent and adds generic.css by default', async () => {
    const module = (await import('../src/nuxt')).default as unknown as ModuleDefinition
    const nuxt = fakeNuxt()

    module.setup(module.defaults, nuxt)

    expect(module.meta.configKey).toBe('pobo')
    expect(addComponent).toHaveBeenCalledWith({ name: 'PoboContent', export: 'PoboContent', filePath: '@pobo/vue' })
    expect(nuxt.options.app.head.link).toEqual([
      { rel: 'icon', href: '/favicon.ico' },
      { rel: 'stylesheet', href: 'https://image.pobo.space/assets/generic.css' }
    ])
  })

  it('adds generic.css to a head without any links yet', async () => {
    const module = (await import('../src/nuxt')).default as unknown as ModuleDefinition
    const nuxt: { options: { app: { head: { link?: Record<string, string>[] } } } } = { options: { app: { head: {} } } }

    module.setup(module.defaults, nuxt)

    expect(nuxt.options.app.head.link).toEqual([{ rel: 'stylesheet', href: 'https://image.pobo.space/assets/generic.css' }])
  })

  it('uses the prefix and leaves the head alone without generic.css', async () => {
    const module = (await import('../src/nuxt')).default as unknown as ModuleDefinition
    const nuxt = fakeNuxt()

    module.setup({ prefix: 'Pobo', genericCss: false }, nuxt)

    expect(addComponent).toHaveBeenCalledWith(expect.objectContaining({ name: 'PoboPoboContent' }))
    expect(nuxt.options.app.head.link).toHaveLength(1)
  })
})
