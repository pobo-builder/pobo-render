# pobo-render

Render [Pobo Page Builder](https://www.pobo.space) content in Vue and React from its JSON tree, instead of injecting
finished HTML.

> **Status: preview.** The packages are on npm; the content tree endpoint of the Pobo API (below) is not deployed
> yet, so there is no production data to render. The tree shape may change until 1.0.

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

## Loading content from the Pobo API

```
GET https://api.pobo.space/api/v3/content-tree/{entity}/{id}?lang=cs
```

`entity` is `product`, `category` or `blog`; `id` is the id of the entity in your eshop platform (on the Pobo
platform, the Pobo id). Without `lang` you get the main language of the eshop. One entity per request — there is no
list. The endpoint is part of the SaaS tariff. In the Pobo admin you find:

- the **server token** under **Integrations → Keys and tokens** — create one with the purpose *Headless content (read
  only)*; it is shown only once,
- the **public key** and the **allowed domains** under **Integrations → Headless (Vue and React)**.

Which one to use depends on where your website loads the content:

| Your website                              | Credential                                   | Example                               |
|-------------------------------------------|----------------------------------------------|---------------------------------------|
| renders on a server (Nuxt SSR, Next.js)    | server token in `Authorization: Bearer`      | [Nuxt](#nuxt-ssr), [Next.js](#nextjs-app-router) |
| runs only in the browser (Vite SPA)        | public key in `?key=`, allowed domains only  | [Vite](#vue-or-react-without-a-server-vite) |

> Never put the server token into a variable the browser gets — `NUXT_PUBLIC_*`, `NEXT_PUBLIC_*` or `VITE_*` are
> bundled into the page. The token reads only, but whoever has it can read all of your Pobo content.

### Nuxt (SSR)

The token lives in the private `runtimeConfig`, a server route calls Pobo and caches the answer, the page calls the
server route — the browser never sees the token.

```bash
# .env
NUXT_POBO_CONTENT_TREE_TOKEN=pst_…
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@pobo/nuxt'],
  runtimeConfig: {
    poboContentTreeToken: '', // filled from NUXT_POBO_CONTENT_TREE_TOKEN, server only
  },
})
```

```ts
// server/api/pobo/[entity]/[id].get.ts
const ENTITY = ['product', 'category', 'blog']

export default defineCachedEventHandler(
  async (event) => {
    const { entity, id } = getRouterParams(event)
    const { lang } = getQuery(event)

    if (!ENTITY.includes(entity)) {
      throw createError({ statusCode: 404 })
    }

    return $fetch(`https://api.pobo.space/api/v3/content-tree/${entity}/${encodeURIComponent(id)}`, {
      query: { lang },
      headers: { Authorization: `Bearer ${useRuntimeConfig(event).poboContentTreeToken}` },
    })
  },
  { maxAge: 60, getKey: (event) => event.path },
)
```

```vue
<!-- pages/product/[id].vue -->
<script setup lang="ts">
  const route = useRoute()
  const { data } = await useFetch(`/api/pobo/product/${route.params.id}`, { query: { lang: 'cs' } })
</script>

<template>
  <PoboContent v-if="data" :content="data" />
</template>
```

### Next.js (App Router)

A server component reads the token from the environment; `revalidate` keeps the answer for a minute.

```bash
# .env.local
POBO_CONTENT_TREE_TOKEN=pst_…
```

```tsx
// app/product/[id]/page.tsx
import { PoboContent } from '@pobo/react'
import type { PoboContentData } from '@pobo/react'

async function loadPobo(id: string): Promise<PoboContentData | null> {
  const response = await fetch(`https://api.pobo.space/api/v3/content-tree/product/${encodeURIComponent(id)}?lang=cs`, {
    headers: { Authorization: `Bearer ${process.env.POBO_CONTENT_TREE_TOKEN}` },
    next: { revalidate: 60 },
  })

  return response.ok ? response.json() : null
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const content = await loadPobo((await params).id)

  return content ? <PoboContent content={content} /> : null
}
```

### Vue or React without a server (Vite)

A single-page app has no place to hide a token, so it uses the public key. The key is meant to be visible; Pobo
answers it only from the eshop's own domain and the domains allowed on the Headless page — add `localhost` there for
development.

```bash
# .env
VITE_POBO_PUBLIC_KEY=pobo_pk_…
```

```ts
import type { PoboContentData } from '@pobo/vue' // or '@pobo/react'

export async function loadPobo(entity: 'product' | 'category' | 'blog', id: string, lang: string): Promise<PoboContentData | null> {
  const url = new URL(`https://api.pobo.space/api/v3/content-tree/${entity}/${encodeURIComponent(id)}`)
  url.searchParams.set('lang', lang)
  url.searchParams.set('key', import.meta.env.VITE_POBO_PUBLIC_KEY)

  const response = await fetch(url)

  return response.ok ? response.json() : null
}
```

**Cache the answer on your side** (e.g. Nuxt `routeRules` with `swr`, Next.js `revalidate`) for a minute or more. The
endpoint is rate limited — a token to 600 requests a minute, a key to 120 a minute per visitor IP — and Pobo already
serves the latest content right after it is edited.

| Status | Meaning                                                                                  |
|--------|------------------------------------------------------------------------------------------|
| `200`  | The tree; an entity without Pobo content answers an empty `widgets` list                  |
| `401`  | No valid token or key                                                                    |
| `403`  | A token of another kind, a domain that is not allowed, or an eshop without the SaaS tariff |
| `404`  | The entity does not exist, is hidden, or belongs to another eshop (the same answer for all) |
| `429`  | Over the rate limit                                                                      |

When the SaaS tariff ends, the endpoint keeps serving the content as it was on the last day; new edits and new
entities do not appear.

The endpoint sends the whole Pobo page of the entity as one widget of the type `page`, with the attributes of the
eshop's `#pobo-all-content` wrapper in `root.attrs`. `<PoboContent>` copies their `data-*` attributes to its wrapper,
because template styles address blocks by their position on that page. Keep the default `rootId`.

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
