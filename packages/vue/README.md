# @pobo/vue

Render [Pobo Page Builder](https://www.pobo.space) content in Vue 3 from its JSON tree,
instead of injecting finished HTML. Widgets keep their CSS classes, so `generic.css` and the
eshop's template CSS style them exactly as in the Pobo editor.

> **Preview.** The content tree endpoint of the Pobo API (`GET /api/v3/content-tree/{entity}/{id}`) is not deployed
> yet, so there is no production data to render. The tree shape may change until 1.0.

```bash
npm install @pobo/vue
```

Loading the content in Nuxt or a Vite app is shown in the
[repository README](https://github.com/pobo-builder/pobo-render#loading-content-from-the-pobo-api).

## Vue

```vue
<script setup lang="ts">
import { PoboContent } from '@pobo/vue'
import type { PoboContentData } from '@pobo/vue'

const props = defineProps<{ content: PoboContentData }>()
</script>

<template>
  <PoboContent :content="props.content" />
</template>
```

Load the stylesheets from `content.css` (`getStylesheets()` from `@pobo/core`) in the document head.

## Nuxt

Use the Nuxt module [`@pobo/nuxt`](https://www.npmjs.com/package/@pobo/nuxt): it auto-imports
`<PoboContent>` and adds `generic.css` to the head.

## Props

| Prop | Type | What it does |
| --- | --- | --- |
| `content` | `PoboContentData` | The tree from the Pobo API (required) |
| `components` | `Record<string, Component>` | Replaces a node by tag, e.g. `{ img: NuxtImg }`; gets the node as `node` |
| `products` | `PoboProductOverrides` | Your own prices and stock, keyed by product id |
| `productCard` | `Component` | Replaces the product card; gets `product` and `addToCart` |
| `rootId` | `string` | Wrapper id, `pobo-all-content` by default |
| `@add-to-cart` | `(product) => void` | Your cart; without it the cart button stays a link |

Products with variants and sold-out products always follow the link. Carousels get the same
arrows as on Pobo eshops, labelled in the content language.

## License

[MIT](LICENSE) © Page Builder s.r.o.
