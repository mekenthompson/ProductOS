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

| Tool | What it does | Needs |
|---|---|---|
| `build.mjs` | Checks the markdown and renders the pages | Node |
| `diagram.mjs` | Draws diagrams from a list of boxes, and adds a proof strip to one drawn elsewhere | Node |
| `diagram-set/kit.py` | Draws the five pictures every Design page shares: the system today and proposed, the journey, what we store, and the states | Python 3; Pillow for measured text |
| `inventory.mjs` | On a rewrite, lists what the old RFC carries and what the new one hasn't accounted for | Node |
| `browser-test.mjs` | Checks every label fits its box, and walks the rendered pages at desktop and phone width | Playwright and Chrome |

## Where you are, and what to read next

The renderer builds the navigation, so every RFC behaves the same:

- The header and the page menu say which page this is of how many.
- On a desktop the page menu shows every page. When the links don't fit, they tighten, then wrap onto a second row. Only a phone gets one "All pages" button.
- The section list highlights the section in view and counts it ("Section 3 of 6").
- Every page ends with the previous page, the next page and the question the next page answers (its "This page answers" line), then every page as a numbered chip.
- With two or more Detail blocks, the summary box gets one button that opens or closes them all. A link to anything inside a closed block opens it.

## Opening one page from a link or a hub

Every page of a set carries a short script for two cases:

- **From a link:** end the Overview's link with `#page-` and the page's file name, such as `#page-plan`.
- **From a hub,** a page that shows the set inside it as a Claude artifact: pass `input: { slug, input: { … } }` to `embed.render`. Publish the set with a runtime contract (tested on 0.2.111). Don't use `#page-plan` in an embed: it opens, but about five seconds later.

| Input | What the set does |
|---|---|
| `page: 'plan'`, `id` | Opens that page. Send a new `id` for each click. Each id counts once, so the set's own Overview tab still opens the Overview. |
| `fit: true` | For a hub that does the scrolling, such as a phone layout. The page follows its own height, the section list stops tracking the scroll, and pictures no longer open full screen. |
| `menu: true` | Hides the set's page bar, for a hub that shows its own page menu. |

Each page then tells the hub where the reader is with `embed.emit({ page, anchor })`, which the hub hears in `onMessage`. A hub can use it to follow a reader who moves with the set's own Next link. A set built before this script went on every page stays silent, so a hub should fall back when it hears nothing.

## What the checker covers

`--check` prints three kinds of line. `fail` stops the build. `warn` is a prompt: fix it, or keep it and say why. `info` reports every page's words on the surface (what a reader sees before opening anything, tables counted, Detail closed), whether or not a page is over budget, and how many links leave the set by URL. The checker can't follow those, so open each once.

- **The Overview's seven sections:** The problem, The job, The MVP, After the MVP, Beyond this RFC, What we need, Go deeper. Beyond this RFC is a warning when missing; the other six are required.
- **Length:** one budget per page, in words on the surface (Overview 1,000, Customers 1,500, Design 1,800, UI/UX 2,000, Working example 900, Plan 2,000, Decisions 1,400, Evidence 800, References 800, Changelog 600), and one line per table cell on the Overview. It warns past 5% over. Not counted: the Overview's Go deeper table (the page map), captions off the Overview, and the Changelog's "In the draft". It warns when the Stat tiles are folded into a Detail block.
- **Status:** `status` is one of Research, Draft, In review, Approved, Building, Shipped or Archived. From Approved on it needs an `approval_date`. A Research RFC has none, and every page of it, extra pages too, needs an Important callout that says nothing is locked in: on its own, after a blank line, outside any Detail block or code fence.
- **Placeholders:** a `{{placeholder}}` left in a page or in its frontmatter.
- **People:** an owner, approver, Job Spec or decision owner nobody has named. Asked for in "What we need" (decisions by ID: "Owners for D8 to D11"), it is one `info` line saying what the RFC is waiting on. Asked for nowhere, it is a warning. A value such as "Product (not stated)" counts as not named, so guessing never clears anything. Also a tracker with no `tracker_link`.
- **Counts:** "N open decisions" or "N are decided" on the Overview or Decisions against the rows marked `[open]` and `[decided]`, and "N acceptance criteria" on the Overview or Plan against the rows. Every other count in a summary or a lede is yours to check.
- **IDs:** a row that starts with an ID (D4, A12, S7, W2) defines it. An ID cited on any page that no row defines is a warning.
- **Labels:** a label in square brackets at the start of a heading or cell that the renderer doesn't know. It would print as typed.
- **Pictures:** numbered captions run 1, 2, 3 down the page, and no picture file sits in the folder that no page shows (it would still be published).
- **Tables:** a row with more cells than its header, because the extra ones don't print.
- **Links:** every file exists, and every `#anchor` lands on a heading of the page it points at.
- **The Job Spec:** `serves` with a `serves_link`, or `serves: none yet` with the gap listed on Evidence. "The job" also needs its "What blocks it today" line, and "After the MVP" its "How the phases reach other products" line.
- **The summary box:** "This page answers", "Read this if you're" and, off the Overview, "Details Overview step".
- **The working example:** `example.md` is required, with its six sections and a "From screen to code" table with Screen and Branch columns. The Overview says what the working example is for before "The problem", in a callout that links the page. A missing pull request written up as a gap is a warning: the working branch is the deliverable.
- **The tables:** stop points, "Beyond this RFC", the Plan's "Phases on their own", acceptance criteria, the four failure modes, decisions with owners and due dates, the changelog's versions, and a "What each system sees" section on UI/UX.

## Phones and dark mode

Under 640px a table row becomes a card, with each cell under its column name, so no table scrolls sideways. A timeline row becomes the phase and its weeks. Diagrams are SVG files drawn on a light ground; in dark mode the renderer keeps that ground as a card.

## Labels and timeline cells

A label in square brackets at the start of a heading or a table cell renders as a badge. The renderer knows these and no others: `[live]`, `[in testing]`, `[built, off]`, `[working example]`, `[mock-up]`, `[proposed]` for screens; `[decided]`, `[open]`, `[waiting]` for decisions; `[one-way]`, `[two-way]` for doors; `[not proven]` for a claim nobody has proven.

A table becomes tiles, cards or a Today and After flow only when its columns match (`Tile | Answer | Detail`, `Stat | Meaning`, `Role | Confirm | Where`, `Flow | Today | After`). A table that starts with one of those words but has other columns prints as an ordinary table.

In a Timeline table a cell reading exactly `build`, `preview` or `live` becomes a coloured bar. `wait` becomes a dashed one, for time spent waiting on someone outside the team. `gate` becomes a solid dark one, for the decision that releases the next phase. Keep to seven time columns or fewer: the checker warns past that, because the table then scrolls sideways on a desktop. Long labels can do that with fewer columns; `browser-test.mjs pages` measures it. Any other text in a cell ("not sized") prints as plain words.

## Diagrams

`diagram.mjs` draws the diagrams a page set uses from a short list of boxes, so every RFC's diagrams read the same way and no text runs out of its box:

```
node tools/rfc-pages/diagram.mjs <src-dir> [--accent "#hex"] [--font "family"]
```

It reads `<src-dir>/diagrams.json` and writes one SVG file per diagram beside it. Each box says what it is and how you know: `code` (checked in code), `seen` (seen on a live screen, with the date, or "date not recorded"), `built` (built in the working example), `data` (counted in our data, with the date), `public` (from a public page, with the date), `test` (running in test, not live), `unproven` (not proven yet, drawn dashed) or `vision` (no date, size or RFC yet). A box with no proof is refused; only a panel's last box, its result, may go without. A `date` prints after any proof, so an inherited check can say "18/12/2026, not re-read". A `row` puts two to four small boxes side by side for a fan-out. The format is at the top of the file, and [Tempo's diagrams.json](../../examples/tempo/rfc-pages/diagrams.json) is a worked one.

For a picture drawn some other way, a `stamp` entry adds its proof tags as a strip beneath it and leaves the drawing alone.

`diagram-set/kit.py` draws the set a team's RFCs share, 960 wide, for a desktop: `lanes()` for the system today and proposed, `journey()`, `data()` for what we store and `states()`. Write the calls in a `diagrams.py` beside the markdown (the renderer leaves that file out of the pages) and run it; [Tempo's](../../examples/tempo/rfc-pages/diagrams.py) is a worked one. `kit.theme(accent, soft, font)` applies your brand. Then run the label check below on the folder.

```
node tools/rfc-pages/browser-test.mjs labels <src-dir> [--webfont "Your Font"] [--shots <dir>]
```

opens every SVG in three fonts and fails on a label that leaves its box, runs into another or falls off the canvas. A box drawn as a `<path>` or `<polygon>` isn't seen as one: put `data-l` and `data-r` on its label.

A hand-drawn picture wider than a phone can have a phone drawing beside it: `name.phone.svg` next to `name.svg` is served under 640px, so nothing scrolls sideways. A sketch, or made-up figures, say so inside the picture.

A folder beside the pages is copied as it is. Use one (`code/`) for reference files: each branch's diff. A `.md` inside a folder is a reference file, not a page, and links to it keep their name.

Each page carries a description for search and link previews, built from the RFC's title and the page's "This page answers" line. When a page is within 5% of its word budget, the check names its three heaviest sections.

It draws mechanisms that read top to bottom. When the problem has another shape, draw that shape by hand as an SVG file, 400 wide, with the same colours and tags.

## When the page set lives outside the repo it links to

A relative link must resolve from the page set's folder, or the check fails. When the pages sit outside the repo that holds the Job Spec and the vision, link those by full URL. The checker counts links that leave by URL and can't open them: open each one once before you share. When the pages are served by a docs site, `--outside-base <url>` rewrites links that leave the folder to that site, resolved against `--repo-root` (default: the current directory).
