# @pobo/react

Render [Pobo Page Builder](https://www.pobo.space) content in React and Next.js from its JSON tree,
instead of injecting finished HTML. Widgets keep their CSS classes, so `generic.css` and the
eshop's template CSS style them exactly as in the Pobo editor.

> **Preview.** The content tree endpoint of the Pobo API (`GET /api/v3/content-tree/{entity}/{id}`) is not deployed
> yet, so there is no production data to render. The tree shape may change until 1.0.

```bash
npm install @pobo/react
```

Loading the content in a Next.js server component or a Vite app is shown in the
[repository README](https://github.com/pobo-builder/pobo-render#loading-content-from-the-pobo-api).

## Usage

```tsx
import { PoboContent, collectProductIds } from '@pobo/react'
import type { PoboContentData } from '@pobo/react'

export const Description = ({ content }: { content: PoboContentData }) => <PoboContent content={content} />
```

Load the stylesheets from `content.css` (`getStylesheets()` from `@pobo/core`) in the document head.

### Next.js App Router

The package is marked `'use client'` (carousels need hooks). Load the content in a server component
and pass it down; pass functions (`onAddToCart`, `productCard`, `components`) from a client component.

## Props

| Prop | Type | What it does |
| --- | --- | --- |
| `content` | `PoboContentData` | The tree from the Pobo API (required) |
| `components` | `Record<string, ComponentType<{ node }>>` | Replaces a node by tag, e.g. `{ img: NextImage }` |
| `products` | `PoboProductOverrides` | Your own prices and stock, keyed by product id |
| `productCard` | `ComponentType<ProductCardProps>` | Replaces the product card; gets `product` and `addToCart` |
| `onAddToCart` | `(product) => void` | Your cart; without it the cart button stays a link |
| `rootId` | `string` | Wrapper id, `pobo-all-content` by default |

```tsx
const { ids, externalIds } = collectProductIds(content)
const products = await myCatalog.cards([...ids, ...externalIds])

<PoboContent content={content} products={products} onAddToCart={(product) => cart.add(product.code)} />
```

Products with variants and sold-out products always follow the link. Carousels get the same
arrows as on Pobo eshops, labelled in the content language.

## License

[MIT](LICENSE) © Page Builder s.r.o.
