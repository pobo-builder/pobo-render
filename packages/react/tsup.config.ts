import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  external: ['react', 'react/jsx-runtime'],
  // The carousel uses hooks: in the Next.js App Router the components must be client components.
  banner: { js: "'use client'" }
})
