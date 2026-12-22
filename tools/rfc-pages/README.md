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

## What the checker covers

`--check` prints three kinds of line. `fail` stops the build. `warn` is a prompt: fix it, or keep it and say why. `info` reports every page's words on the surface (what a reader sees before opening anything, tables counted, Detail closed), whether or not a page is over budget.

- **The Overview's seven sections:** The problem, The job, The MVP, After the MVP, Beyond this RFC, What we need, Go deeper. Beyond this RFC is a warning when missing; the other six are required.
- **Length:** one budget per page, in words on the surface (Overview 1,000, Customers 1,500, Design 1,800, UI/UX 2,000, Plan 2,000, Decisions 1,400, Evidence 800), and one line per table cell on the Overview.
- **Links:** every file exists, and every `#anchor` lands on a heading of the page it points at.
- **The Job Spec:** `serves` with a `serves_link`, or `serves: none yet` with the gap listed on Evidence.
- **The summary box:** "This page answers", "Read this if you're" and, off the Overview, "Details Overview step".
- **The tables:** stop points, "Beyond this RFC", the Plan's "Phases on their own", acceptance criteria, the four failure modes, decisions with owners and due dates, the changelog's versions, and a "What each system sees" section on UI/UX.

## Phones and dark mode

Under 640px a table row becomes a card, with each cell under its column name, so no table scrolls sideways. A timeline row becomes the phase and its weeks. Diagrams are SVG files drawn on a light ground; in dark mode the renderer keeps that ground as a card.
