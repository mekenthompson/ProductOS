# RFC page sets: markdown for agents, HTML for humans

`build.mjs` renders a folder of RFC pages written in markdown into linked HTML pages people can review, and checks the markdown against the page-set rules. One file, no dependencies, Node 18 or later.

```
node tools/rfc-pages/build.mjs --check examples/tempo/rfc-pages
node tools/rfc-pages/build.mjs examples/tempo/rfc-pages out/tempo-rfc
node tools/rfc-pages/build.mjs <src> <out> --theme brand.css
```

- Start from [`templates/rfc-pages/`](../../templates/rfc-pages/index.md).
- Read [Writing an RFC](../../guides/writing-an-rfc.md#can-an-rfc-be-a-set-of-pages) for when to use a page set.
- The conventions (tiles, timeline, status badges, callouts, figures) are listed at the top of `build.mjs`.
- `rfc-pages.css` holds the base styles. Override its CSS variables in a theme file to apply your brand. Don't fork the renderer.
- Edit the markdown, never the HTML.
