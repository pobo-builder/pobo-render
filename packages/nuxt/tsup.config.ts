import { defineConfig } from 'tsup'

// Nuxt loads modules as ES modules, so there is no CommonJS build.
export default defineConfig({
  entry: ['src/module.ts'],
  format: ['esm'],
  dts: true,
  clean: true,
  external: ['nuxt', '@nuxt/kit', '@nuxt/schema', '@pobo/core', '@pobo/vue']
})
