# @pobo/nuxt

## 0.3.3

### Patch Changes

- No changes of its own; the packages are now checked with publint and attw before every release.
- Updated dependencies
  - @pobo/core@0.3.3
  - @pobo/vue@0.3.3

## 0.3.2

### Patch Changes

- Documentation: the content tree endpoint is live on `api.pobo.space`; the preview notice is gone. No code changes.
- Updated dependencies
  - @pobo/core@0.3.2
  - @pobo/vue@0.3.2

## 0.3.1

### Patch Changes

- Documentation: loading the content tree with the server token kept on the server (Nuxt `runtimeConfig` with a cached
  server route, a Next.js server component) and with the public key in a Vite app; where the token and the public key
  are in the Pobo admin (Integrations → Keys and tokens, Integrations → Headless). No code changes.
- Updated dependencies
  - @pobo/core@0.3.1
  - @pobo/vue@0.3.1

## 0.3.0

### Minor Changes

- Content of the Pobo content tree endpoint: `<PoboContent>` puts the `data-*` attributes of `root.attrs` (design id,
  entity, revision) on the `#pobo-all-content` wrapper, so template styles and the Pobo tracker find them. Any other
  attribute from the tree is ignored; the wrapper id and the content language always come from the renderer. New in
  `@pobo/core`: `rootAttributes()`, `isPageWidget()`, `PAGE_WIDGET_TYPE` and the types `PoboRoot`, `PoboWidgetType` —
  a widget of the type `page` is the whole Pobo page of the entity, which the endpoint sends as one widget.

### Patch Changes

- Updated dependencies
  - @pobo/core@0.3.0
  - @pobo/vue@0.3.0

## 0.2.0

### Minor Changes

- The Nuxt module moves from `@pobo/vue/nuxt` to its own package `@pobo/nuxt`, with typed `pobo` options
  in `nuxt.config`. `@pobo/vue` no longer depends on `@nuxt/kit`: install `@pobo/nuxt` and replace
  `'@pobo/vue/nuxt'` with `'@pobo/nuxt'` in `modules`.

### Patch Changes

- Updated dependencies
  - @pobo/core@0.2.0
  - @pobo/vue@0.2.0
