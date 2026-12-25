import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { addComponent, defineNuxtModule } from '@nuxt/kit'
import { GENERIC_CSS_URL } from '@pobo/core'

export interface ModuleOptions {
  /** Prefix of the auto-imported component, e.g. `Pobo` gives `<PoboPoboContent>`. */
  prefix: string
  /** Adds generic.css (base styles of every widget) to the head of every page. */
  genericCss: boolean
}

/**
 * The component is resolved from this module, not from the app: with pnpm the app cannot see
 * `@pobo/vue`, which is only a dependency of `@pobo/nuxt`.
 */
export const resolveVueEntry = (from: string = import.meta.url): string =>
  join(dirname(createRequire(from).resolve('@pobo/vue/package.json')), 'dist', 'index.js')

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@pobo/nuxt',
    configKey: 'pobo',
    compatibility: { nuxt: '>=3.13.0' }
  },
  defaults: {
    prefix: '',
    genericCss: true
  },
  setup(options, nuxt) {
    addComponent({
      name: options.prefix + 'PoboContent',
      export: 'PoboContent',
      filePath: resolveVueEntry()
    })

    if (options.genericCss) {
      nuxt.options.app.head.link = [
        ...(nuxt.options.app.head.link ?? []),
        { rel: 'stylesheet', href: GENERIC_CSS_URL }
      ]
    }
  }
})

declare module '@nuxt/schema' {
  interface NuxtConfig {
    pobo?: Partial<ModuleOptions>
  }
  interface NuxtOptions {
    pobo?: ModuleOptions
  }
}
