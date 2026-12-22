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

## Where you are, and what to read next

The renderer builds the navigation, so every RFC behaves the same:

- The header and the page menu say which page this is of how many.
- The section list highlights the section in view and counts it ("Section 3 of 6").
- Every page ends with the previous page, the next page and the question the next page answers (its "This page answers" line), then every page as a numbered chip.
- With two or more Detail blocks, the summary box gets one button that opens or closes them all. A link to anything inside a closed block opens it.

The checker also enforces the Overview's six sections (The problem, The job, The MVP, After the MVP, What we need, Go deeper), the stop-points table, the Overview's surface budget (about 1,000 words with tables counted and Detail closed, one line per cell), the "Beyond this RFC" table when the section is present (a warning when it is missing), the Plan's "Phases on their own" table and the changelog's versions table.
