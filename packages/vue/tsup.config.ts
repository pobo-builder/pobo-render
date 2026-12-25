import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts', 'src/nuxt.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  external: ['vue', 'nuxt', '@nuxt/kit', '@nuxt/schema', '@pobo/vue']
})
