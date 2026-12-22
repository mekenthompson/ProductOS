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

`--check` prints three kinds of line. `fail` stops the build. `warn` is a prompt: fix it, or keep it and say why. `info` reports every page's words on the surface (what a reader sees before opening anything, tables counted, Detail closed), whether or not a page is over budget, and how many links leave the set by URL. The checker can't follow those, so open each once.

- **The Overview's seven sections:** The problem, The job, The MVP, After the MVP, Beyond this RFC, What we need, Go deeper. Beyond this RFC is a warning when missing; the other six are required.
- **Length:** one budget per page, in words on the surface (Overview 1,000, Customers 1,500, Design 1,800, UI/UX 2,000, Plan 2,000, Decisions 1,400, Evidence 800), and one line per table cell on the Overview. The Overview's Go deeper table is the page map and isn't counted. It warns when the Stat tiles are folded into a Detail block.
- **People:** an owner or approver of `not set`, a tracker with no `tracker_link`, and the rows whose Owner cell is empty or `not set`, named, one warning a page. The row that asks who the owners are is left out. The warning is cleared by a person naming a role, never by guessing one.
- **Counts:** "N open decisions" on the Overview or Decisions against the rows marked `[open]`, and "N acceptance criteria" on the Overview or Plan against the rows. Every other count in a summary or a lede is yours to check.
- **IDs:** a row that starts with an ID (D4, A12, S7, W2) defines it. An ID cited on any page that no row defines is a warning.
- **Labels:** a label in square brackets at the start of a heading or cell that the renderer doesn't know. It would print as typed.
- **Links:** every file exists, and every `#anchor` lands on a heading of the page it points at.
- **The Job Spec:** `serves` with a `serves_link`, or `serves: none yet` with the gap listed on Evidence. "The job" also needs its "What blocks it today" line, and "After the MVP" its "How the phases reach other products" line.
- **The summary box:** "This page answers", "Read this if you're" and, off the Overview, "Details Overview step".
- **The tables:** stop points, "Beyond this RFC", the Plan's "Phases on their own", acceptance criteria, the four failure modes, decisions with owners and due dates, the changelog's versions, and a "What each system sees" section on UI/UX.

## Phones and dark mode

Under 640px a table row becomes a card, with each cell under its column name, so no table scrolls sideways. A timeline row becomes the phase and its weeks. Diagrams are SVG files drawn on a light ground; in dark mode the renderer keeps that ground as a card.

## Labels and timeline cells

A label in square brackets at the start of a heading or a table cell renders as a badge. The renderer knows these and no others: `[live]`, `[in testing]`, `[built, off]`, `[working example]`, `[mock-up]`, `[proposed]` for screens; `[decided]`, `[open]`, `[waiting]` for decisions; `[one-way]`, `[two-way]` for doors; `[not proven]` for a claim nobody has proven.

In a Timeline table a cell reading exactly `build`, `preview` or `live` becomes a coloured bar. `wait` becomes a dashed one, for time spent waiting on someone outside the team. `gate` becomes a solid dark one, for the decision that releases the next phase. Keep to seven time columns or fewer: the checker warns past that, because the table then scrolls sideways on a desktop.

## Diagrams

`diagram.mjs` draws the diagrams a page set uses from a short list of boxes, so every RFC's diagrams read the same way and no text runs out of its box:

```
node tools/rfc-pages/diagram.mjs <src-dir> [--accent "#hex"] [--font "family"]
```

It reads `<src-dir>/diagrams.json` and writes one SVG file per diagram beside it. Each box says what it is and how you know: `code` (checked in code), `seen` (seen on a live screen, with the date), `built` (built in the working example), `unproven` (not proven yet, drawn dashed) or `vision` (no date, size or RFC yet). A box with no proof is refused; only a panel's last box, its result, may go without. A `row` puts two to four small boxes side by side for a fan-out. The format is at the top of the file, and [Tempo's diagrams.json](../../examples/tempo/rfc-pages/diagrams.json) is a worked one.

A hand-drawn picture wider than a phone can have a phone drawing beside it: `name.phone.svg` next to `name.svg` is served under 640px, so nothing scrolls sideways. A sketch, or made-up figures, say so inside the picture.

It draws mechanisms that read top to bottom. When the problem has another shape, draw that shape by hand as an SVG file, 400 wide, with the same colours and tags.

## When the page set lives outside the repo it links to

A relative link must resolve from the page set's folder, or the check fails. When the pages sit outside the repo that holds the Job Spec and the vision, link those by full URL. The checker counts links that leave by URL and can't open them: open each one once before you share. When the pages are served by a docs site, `--outside-base <url>` rewrites links that leave the folder to that site, resolved against `--repo-root` (default: the current directory).
