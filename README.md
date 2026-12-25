# pobo-render

Render [Pobo Page Builder](https://www.pobo.space) content in Vue and React from its JSON tree, instead of injecting
finished HTML.

> **Status: early skeleton, not published.** The JSON endpoint (`?format=tree`) does not exist yet
> and the tree shape may change until version 0.1.

| Package                         | What it does                                                    |
|---------------------------------|-----------------------------------------------------------------|
| [`@pobo/core`](packages/core)   | Types of the tree, version check, stylesheet list, node helpers |
| [`@pobo/vue`](packages/vue)     | `<PoboContent>` for Vue 3 (Nuxt module planned)                 |
| [`@pobo/react`](packages/react) | `<PoboContent>` for React 18/19 and Next.js                     |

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

Load the stylesheets from `content.css` (`getStylesheets()` in `@pobo/core`) in your document head. Replace any node
with your own component through the `components` prop, e.g. `{ img: NuxtImg }`.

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
