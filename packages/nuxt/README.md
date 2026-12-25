# @pobo/nuxt

Nuxt module for [Pobo Page Builder](https://www.pobo.space): renders product descriptions, categories
and articles from their JSON tree with [`@pobo/vue`](https://www.npmjs.com/package/@pobo/vue), server
side, styled exactly as in the Pobo editor.

> **Preview.** The content tree endpoint of the Pobo API (`GET /api/v3/content-tree/{entity}/{id}`) is not deployed
> yet, so there is no production data to render. The tree shape may change until 1.0.

Works with Nuxt 3.13 and newer, Nuxt 4 included.

```bash
npx nuxt module add @pobo/nuxt
# or
npm install @pobo/nuxt
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@pobo/nuxt'],
  pobo: {
    prefix: '',       // auto-imported component name prefix, 'Pobo' gives <PoboPoboContent>
    genericCss: true, // adds generic.css (base styles of every widget) to the head of every page
  },
})
```

```vue
<script setup lang="ts">
const { data: content } = await useFetch('/api/pobo/product/123')
</script>

<template>
  <PoboContent v-if="content" :content="content" />
</template>
```

`<PoboContent>` is auto-imported; its props (your own product prices, cart callback, custom
components) are described in [`@pobo/vue`](https://www.npmjs.com/package/@pobo/vue). The eshop's
template CSS comes with the content (`content.css`).

Loading the content with the token kept on the server (private `runtimeConfig`, a cached server route) is shown in
the [repository README](https://github.com/pobo-builder/pobo-render#nuxt-ssr).

## Options

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `prefix` | `string` | `''` | Prefix of the auto-imported component name |
| `genericCss` | `boolean` | `true` | Adds `generic.css` to the head of every page |

## License

[MIT](LICENSE) © Page Builder s.r.o.
