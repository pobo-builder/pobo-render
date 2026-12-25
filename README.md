# pobo-render

Render [Pobo Page Builder](https://www.pobo.space) content in Vue and React from its JSON tree, instead of injecting
finished HTML.

> **Status: preview.** The packages are on npm, but the JSON endpoint of the Pobo API (`?format=tree`)
> is not public yet, so there is no production data to render. The tree shape may change until 1.0.

| Package                         | npm                                                                                     | What it does                                                    |
|---------------------------------|-----------------------------------------------------------------------------------------|-----------------------------------------------------------------|
| [`@pobo/core`](packages/core)   | [![npm](https://img.shields.io/npm/v/@pobo/core)](https://www.npmjs.com/package/@pobo/core)   | Types of the tree, version check, stylesheet list, node helpers |
| [`@pobo/vue`](packages/vue)     | [![npm](https://img.shields.io/npm/v/@pobo/vue)](https://www.npmjs.com/package/@pobo/vue)     | `<PoboContent>` for Vue 3                                       |
| [`@pobo/react`](packages/react) | [![npm](https://img.shields.io/npm/v/@pobo/react)](https://www.npmjs.com/package/@pobo/react) | `<PoboContent>` for React 18/19 and Next.js                     |
| [`@pobo/nuxt`](packages/nuxt)   | [![npm](https://img.shields.io/npm/v/@pobo/nuxt)](https://www.npmjs.com/package/@pobo/nuxt)   | Nuxt module: auto-imports `<PoboContent>`, adds `generic.css`   |

## How it works

Pobo stores every widget as a tree of nodes (`tag`, `class`, text, children). The server prepares the tree (language,
images, scales, hotspots, product cards, sanitizing) and the packages only print it. Widgets keep their CSS classes, so
`generic.css` and the eshop's template CSS style them exactly as in the Pobo editor.

```vue

<script setup lang="ts">
  import {PoboContent} from '@pobo/vue'

  const {data} = await useFetch('/api/pobo/product/123/cs')
</script>

<template>
  <PoboContent v-if="data" :content="data"/>
</template>
```

```tsx
import {PoboContent} from '@pobo/react'

export default async function Product() {
    const content = await fetch('https://…/api/pobo/product/123/cs').then((response) => response.json())

    return <PoboContent content={content}/>
}
```

### Nuxt

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@pobo/nuxt'],
  pobo: {
    prefix: '',       // auto-imported component name prefix
    genericCss: true, // adds generic.css to the head of every page
  },
})
```

`<PoboContent>` is then auto-imported. The template CSS of the eshop still comes from `content.css`.

Load the stylesheets from `content.css` (`getStylesheets()` in `@pobo/core`) in your document head. Replace any node
with your own component through the `components` prop, e.g. `{ img: NuxtImg }`.

## Products and carousels

`product` nodes carry a snapshot of the Pobo products (or only host ids in a white label). Give the
components your own prices and stock, keyed by product id, and your own cart:

```tsx
import { PoboContent, collectProductIds } from '@pobo/react'

const { ids, externalIds } = collectProductIds(content)
const products = await myCatalog.cards([...ids, ...externalIds]) // { '101': { price: '$19.00', inStock: true }, … }

<PoboContent content={content} products={products} onAddToCart={(product) => cart.add(product.code)} />
```

Without `onAddToCart` the cart button stays a link. A product with variants or out of stock always
follows the link. `productCard` replaces the card markup. Carousels (`.pb-carousel-container`) get
the same arrows as on Pobo eshops, labelled in the content language and scrolling by whole cards.

`@pobo/react` is marked `'use client'`: in the Next.js App Router, load the content in a server
component and pass it to `<PoboContent>`; pass functions (`onAddToCart`, `productCard`) from a client component.

## Development

```bash
npm install
npm run build      # core first, then vue and react
npm run typecheck
npm test
```

`fixtures/` holds shared trees with the markup every renderer must produce. Made-up content only, this repository is
public.

Releases go through [changesets](https://github.com/changesets/changesets): `npm run changeset`.

## License

[MIT](LICENSE)
