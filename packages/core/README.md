# @pobo/core

Framework-agnostic building blocks for rendering [Pobo Page Builder](https://www.pobo.space) content
from its JSON tree. Used by [`@pobo/vue`](https://www.npmjs.com/package/@pobo/vue) and
[`@pobo/react`](https://www.npmjs.com/package/@pobo/react); you only need it directly to build a
renderer for another framework.

> **Preview.** The content tree endpoint of the Pobo API (`GET /api/v3/content-tree/{entity}/{id}`) is not deployed
> yet, so there is no production data to render. The tree shape may change until 1.0.

```bash
npm install @pobo/core
```

## What it contains

| Export | What it does |
| --- | --- |
| `PoboContent`, `PoboNode`, `PoboProductCard` | Types of the tree |
| `isSupportedVersion`, `assertSupportedVersion` | Check the tree's `version` |
| `isRenderableTag`, `isVoidTag`, `nodeAttributes` | What to print for a node, and which tags to drop |
| `getStylesheets`, `GENERIC_CSS_URL` | Stylesheets the content needs |
| `collectProductIds`, `resolveProductSlots`, `canAddToCart` | Product cards with the app's own prices and stock |
| `carouselTarget`, `carouselArrows`, `carouselArrowLabels` | Carousel arrows: where a click scrolls, when an arrow shows |

```ts
import { collectProductIds, getStylesheets } from '@pobo/core'

const stylesheets = getStylesheets(content)          // put them in <head>
const { ids, externalIds } = collectProductIds(content) // load your prices and stock for these
```

## License

[MIT](LICENSE) © Page Builder s.r.o.
