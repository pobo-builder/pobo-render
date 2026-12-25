import { addComponent, defineNuxtModule } from '@nuxt/kit'
import { GENERIC_CSS_URL } from '@pobo/core'

export interface ModuleOptions {
  /** Prefix of the auto-imported component, e.g. `Pobo` gives `<PoboPoboContent>`. */
  prefix: string
  /** Adds generic.css (base styles of every widget) to the head of every page. */
  genericCss: boolean
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@pobo/vue',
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
      filePath: '@pobo/vue'
    })

    if (options.genericCss) {
      nuxt.options.app.head.link = [
        ...(nuxt.options.app.head.link ?? []),
        { rel: 'stylesheet', href: GENERIC_CSS_URL }
      ]
    }
  }
})
