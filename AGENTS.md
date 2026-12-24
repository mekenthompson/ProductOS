---
title: Agent Guidance
description: "The operating contract for agents working in ProductOS: the artefact hierarchy, verdict rule, triggers, and reviewer checklist."
last_reviewed: 2026-12-13
---

# ProductOS: Agent Guidance

This repository is **ProductOS**, a reusable, product-agnostic **agentic-delivery operating system**: the anchors, Job Specs, templates, and agent-executable skills that make delivery *run*. Anything specific to a real product (vision, principles, invariants) is documented as a *guide*: what good looks like, when it's "done," and how to write your own.

The human product craft (the six-phase loop, discovery, RICE, personas, and the judgement system: craft, with predictions written and scored inside the working artefacts) is a **separate, human-owned layer** covering the whole product function, kept in `product-playbook/`. It's now **published as a top-level section of the live site**, sitting alongside the agentic method, but it stays a distinct layer with a one-way dependency: product-playbook may reference the core (anchors, guides, templates), the core crosses back only over the named bridges below.

ProductOS stays independent of the day-to-day craft. Three bridges cross the line on purpose:

- **Path-tiering** (Quick Win / Lightweight / Full Spec), the craft's, sets *how* the verdict rule scales.
- **Evidence**: the templates point at the playbook's discovery guidance for how the evidence behind a job gets gathered.
- **Measurement**: the Commercial Frame in the measurement-chain anchor points at the playbook's churn-tagging workflow and the craft doc's prediction scoring for how revenue-quality reads are produced and how judgement gets scored. The verdict rule is untouched: prediction scoring is a learning gate, never a shipping gate.

The gates never disappear. Their depth tracks the stakes.

## Scope

- **Purpose**: Product practices, processes, and principles across the whole product craft
- **Audience**: Product leaders adopting or adapting this for their team
- **Format**: Markdown. Humans read it via the Starlight site; agents read the raw markdown.

## Agentic Delivery: operating contract

The terse, executable contract for the method narrated in [`guides/agentic-delivery.md`](./guides/agentic-delivery.md). That guide is the human narrative; this is the gate. Four working parts: **anchors · Job Specs · design loops · outcome UAT.** ("Four" is this method's anatomy, not a law for products; a product picks its own small number of vision outcomes, principles, and invariants.)

**Artefact hierarchy (top to bottom).** Three **anchors**, vision (why) · principles (built-well) · invariants (lines we won't cross by construction), hold for the whole product.

Beside them as a sibling, **Strategy** (STRATEGY.md) is the 12+ month, market-driven layer: given finite capacity, which jobs are funded this period and which are explicitly deferred. It references the anchors and links down to the Job Specs that matter now; it changes as business needs, market dynamics, and competitors change while the anchors stay stable.

Beneath the anchors, a **Product Spec** (one per product) names the product's outcomes, says how the product functions, and owns the list of jobs. Beneath that, **Job Specs** (one per job) are the durable, outcome-focused, UAT-verifiable contracts. **RFCs / PRs** are the ship-coupled, per-initiative delivery layer that references a Job Spec. They are NOT a named spec tier of their own.

**Verdict rule (the gate).** A change ships only when ALL hold:

1. it advances a named vision outcome (it's in scope at all);
2. it satisfies its Job Spec (does the user's job), proven by its outcome UAT;
3. it passes every principle check: product AND engineering standards (a "no" is a redesign, not a follow-up);
4. it crosses no invariant (the lines you won't cross by construction).

Else: out of scope, however clever.

**Triggers: what to do when.**

- **Scoping / designing →** read the vision; name which outcome the work serves. If none, stop.
- **Writing or changing a Job Spec →** use [`templates/job-spec.md`](./templates/job-spec.md); keep `job` / `outcome` / `stakes` stable, narrate retired approaches rather than rewriting the job. Same spine every job, depth scales to the stakes: The job (with the struggling moment), Today's alternatives, The bet, Measures of success, Good / bad (with a named silent failure), What the job requires, Prove it, Verdict, Abandon signal, and an optional Production-readiness bar; the `## Prove it` section must be non-empty. Doc-class by frontmatter key: `job:` = durable Job Spec; `serves:` / `artifact:` = churny artefact (e.g. an RFC) that points up to a job; `backs:` = a design record that elaborates or defends an invariant (stays current, not ship-coupled).
  - **Outcome-drift backstop:** the `job` / `outcome` / `stakes` lines are diff-protected. Narrating a retired *implementation approach* is normal; changing the *outcome itself* is not a silent edit. It is a ratified event needing a recorded decision and re-ratification, the same discipline STRATEGY.md demands. A change to those three lines fails review unless it cites its decision record. Otherwise a "durable" Job Spec decays into a description of whatever shipped.
- **Writing an RFC as a page set →** copy [`templates/rfc-pages/`](./templates/rfc-pages/index.md), write markdown only, run `node tools/rfc-pages/build.mjs --check <dir>` until it passes, then render the HTML for people. Never edit the HTML. Every page set has a Working example page (`example.md`): the working example lives on working branches in the product's repos, needs no pull request, and is never the build. The page set links up to its Job Spec and never restates or changes the job.
- **Reviewing →** dispatch a SEPARATE fresh-process reviewer (never the author; it rubber-stamps). It returns APPROVE / REQUEST_CHANGES / BLOCK citing file:line; iterate to APPROVE. Do NOT let an automated merge fire before APPROVE. For documents, the reviewer is [`skills/review-doc`](./skills/review-doc/SKILL.md); for changes to diff-protected lines, the edit routes through [`skills/amend-durable-doc`](./skills/amend-durable-doc/SKILL.md) first.
- **Shipping →** run the outcome UAT (job × surface, real path, independent of unit tests) AND the production-readiness check. Unit-green ≠ outcome-validated ≠ production-ready: three gates, none implies the others.

**Fresh-process reviewer checklist** (hand the reviewer these; an unscoped reviewer rubber-stamps):

1. advances the named outcome and passes the verdict gate incl. the invariant clause;
2. satisfies the cited Job Spec; does not silently rewrite the job;
3. outcome UAT present and actually re-proves the job (not just unit-green);
4. passes every principle check: product AND engineering standards;
5. Production-readiness met to the level the stakes demand (security, scale, availability, reliability);
6. the reviewer is a separate process and cites a location for every blocker.

**Ownership invariant** (extends "augmentation, not automation"; does not replace it). Agents own *delivery execution within the gates*: drafting Job Specs, implementing, running loops and UATs. Humans own the *gates and the judgement*: the vision, the principles, the invariants, ratifying the job statement, and engineering oversight. Agents consume the anchors; they never author them. This does NOT loosen the "Do NOT" rules below: changing the method's own policy (this contract, the AI stance, the anchors) is a human-ratified policy change, not routine agent delivery.

## Repo structure

- Start with [one request](./guides/try-it.md), [how the pieces fit](./guides/what-is-productos.md) or [adoption in an existing repo](./guides/adopting.md).
- `anchors/` holds guides to vision, principles, invariants and the measurement chain. The team owns its anchors.
- `guides/` explains the method. [Tempo](./examples/tempo/README.md) illustrates it. Its evidence is fictional.
- [Skills](./skills/README.md) are executable instructions. The [Product Playbook](./product-playbook/README.md) is the separate, human-owned craft layer.
- Edit the source Markdown. Starlight uses symlinks in `src/content/docs/` except for the homepage. The interactive diagrams live in `src/components/decisions.ts`. Check both the custom domain and project path builds described in `README.md`.

## Template Strategy

[Choose by decision](./guides/templates.md). Look for the team's existing record first. Follow the evidence before asking the team to supply it again. Link to the specific answer and explain what changes here.

| Where to write | What belongs there |
| --- | --- |
| `templates/product-spec.md` | Current outcomes, measures, targets, customer model and job index. |
| `templates/job-spec.md` | The durable job, failure modes and runnable proof. Its `serves` names an outcome. |
| `templates/job-links.md` | Dated account evidence, identifiers, revenue and renewals. Its `serves` names a job. Update the structured fields once. |
| `templates/strategy.md` | Funded jobs, allocation, deferrals and what might change the choice. |
| `templates/decision-record.md` | Why a material change was made and the commit that records it. |
| `templates/rfc.md` | One Full Spec initiative from proposal to delivery, including its original prediction. |
| `templates/copy-kit.md` | Claims the product can support, their proof and wording for the surfaces in use. |

The six human-owned templates live in `product-playbook/templates/`.

- **Evidence** · `customer-call.md` for one conversation, `research.md` for a study or synthesis, `ritual-review.md` for a recurring walkthrough.
- **Scope** · Use the tracker for a Quick Win, `lightweight-brief.md` for Lightweight work or the RFC above for Full Spec. Choose one path with the Tech Lead.
- **Release** · `release-record.md` holds readiness, approval, actual exposure and the two-week decision for one phase. Use `post-launch-review.md` for the later investment decision. Score against the approved revision even if the live target has moved.

**Key decisions:**

- **No PRD vs Spec split**: there used to be a separate PRD (approval) and delivery spec. They were collapsed into a single living **RFC** because the split caused drift and required restating "the why" twice.
- **JTBD-led**: every spec opens with the user's job, not the feature. If the job statement isn't crisp, drop down to discovery before writing.
- **User success and failure modes are first-class sections**: success and failure are framed from the user's perspective (hard / soft / silent / adoption failure), each with detection signals and explicit pivot/stop triggers.
- **Solution space, not blueprint**: the spec defines must-do / must-not-do / free-to-vary. *How* to build it is the team's (and the AI's) creative work.
- **AI- and human-readable**: predictable section headers, structured fields where possible, anti-goals explicit, evidence linked out (not pasted in).
- **No separate Design Spec or Tech Spec**: design coverage and technical approach are sections inside the RFC.
- **No Project Template**: Projects are operational entities in your tracker, not copyable templates.
- **JTBD Guide in guides/**: located at `guides/jtbd-guide.md`.

## Markdown Standards

### Supported Formatting

**Use freely:**
- Headings (`#`, `##`, `###`)
- Bold/italic, bullet/numbered lists
- Links, inline code, code blocks
- Blockquotes, horizontal rules
- Simple tables, checkboxes

**Keep it readable:** standard Markdown and MDX render fine in the Starlight
site: favour clarity over cleverness; deep nesting and giant tables read
poorly regardless of the tool.

### File Naming

- Lowercase with hyphens: `writing-an-rfc.md`
- Use `index.md` for directory landing pages

### Frontmatter

```yaml
---
title: Page Title
description: Brief description
last_reviewed: YYYY-MM-DD
---
```

## Content Guidelines

### Writing Style

- Clear, direct language
- Active voice
- Short paragraphs (walls of text display poorly)
- Scannable headings every 2-4 paragraphs
- Link to related pages

### Visual Formatting

- **Callouts** (`> ⚠️`, `> 💡`) -- Warnings, tips, important context
- **Checklists** -- Actionable items, review gates
- **Tables** -- Comparisons, reference data
- **Numbered lists** -- Sequential steps
- **Bullet lists** -- Non-sequential collections

## Key Concepts (the templates teach these in detail)

### RFC Status Values

| Status | Meaning |
| ------ | ------- |
| **Research** | Early thinking. Nothing is defined or locked in, and it isn't up for approval |
| **Draft** | Work in progress |
| **In Review** | Awaiting approval |
| **Approved** | Ready to proceed |
| **Building** | Approved and under active delivery |
| **Shipped** | Delivered and live |
| **Archived** | No longer active |

## Agent Guidelines

### When Creating Content

1. Ask clarifying questions about scope
2. Propose outline before drafting
3. Follow existing patterns
4. Include frontmatter
5. Link to related content

### When Editing Content

1. Read full document first
2. Preserve the author's voice
3. Make minimal changes
4. Don't add unnecessary structure
5. Flag accuracy concerns

### Do NOT

- Make policy changes without human direction
- Add content outside product scope
- Create complex directory structures
- Add automation without explicit request
- Bake a real or single company's product into the *method itself* (anchors, guides, templates): it must stay product-agnostic and reusable. The one sanctioned exception is the fictional **Tempo** worked example under `examples/`, clearly labelled illustrative and kept out of the normative content

> [!CAUTION]
>
> The "Agentic Delivery: operating contract" above does not loosen these rules. Agents own *delivery within the gates*; the vision, principles, invariants, and this policy itself stay human-ratified. Changing the method's own policy is a human-directed policy change, not routine agent work.

## Inspiration

- **GitLab Handbook** -- Thorough, process-oriented
- **PostHog Handbook** -- Clear, opinionated, practical
