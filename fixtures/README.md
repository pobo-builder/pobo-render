# Fixtures

Shared trees for the renderer: `<name>.json` is the content as the JSON endpoint returns it,
`<name>.html` the markup every renderer must produce for its nodes (whitespace between tags ignored).

The same files are meant to run in pobo-laravel against `BladeWidgetRenderer::buildDOM()`,
so PHP and the packages cannot drift apart.

**Only made-up content or content of the Pobo demo eshop.** This repository is public:
never copy a client's content, product names or image URLs here.
