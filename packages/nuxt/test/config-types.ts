// Type check only (tsc --noEmit): the module adds the `pobo` key to nuxt.config.
import type { NuxtConfig } from '@nuxt/schema'
import '../src/module'

export const valid: NuxtConfig = { modules: ['@pobo/nuxt'], pobo: { prefix: 'Pobo', genericCss: false } }

// @ts-expect-error an unknown option is refused
export const unknownOption: NuxtConfig = { pobo: { colour: 'red' } }

// @ts-expect-error a wrong type is refused
export const wrongType: NuxtConfig = { pobo: { genericCss: 'yes' } }
