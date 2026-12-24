---
title: Writing an RFC
description: Decide when to write a request for comments, how to frame it around a customer job and who approves it.
last_reviewed: 2026-12-20
icon: "📖"
---

# Writing an RFC

I’d write a [request for comments (RFC)](../templates/rfc.md) when a team needs to agree on a substantial change. Start with the [Job Spec](../templates/job-spec.md). The job might last years. The RFC covers one attempt to do it better.

**Smaller change?** Check [how much to write](../product-playbook/decision-framework.md). An afternoon’s fix may only need a tracker entry. For a few days of work, use the [one-page brief](../product-playbook/templates/lightweight-brief.md).

[See a completed RFC](../examples/tempo/rfc.md) for the fictional scheduling example.

## What changed (and why)

We used to approve a product requirements document, then write a delivery spec. When the design changed, the two drifted apart. Now the same proposal carries the decision through approval, delivery and review.

For delivery, set `serves:` to the Job Spec slug. Archive the RFC when the change ships. If you’re documenting a standing design decision that protects an [invariant](../anchors/invariants.md), use `backs:` with the invariant slug instead. Keep that record current.

---

## Principles

The RFC is built on five principles. If a section of the template doesn't serve one of these, cut it.

### 1. Job first, feature last

The RFC opens with the user's job (in JTBD form), not the feature we want to build. If you can't write the job statement crisply, you don't yet understand the problem. Drop down to discovery before continuing. The job itself lives in a durable [Job Spec](../templates/job-spec.md); the RFC references it. See [JTBD Guide](./jtbd-guide.md).

### 2. Failure is a first-class concept

Every RFC must name how the **user** would fail at the job, not just how our launch would fail.
- **Hard failure** -- user can't complete the job.
- **Soft failure** -- user completes it but is worse off than before.
- **Silent failure** -- user appears to succeed but didn't get the outcome they wanted (often the most damaging because it looks fine in analytics).
- **Adoption failure** -- the right persona never finds the feature.

If you can't articulate at least three plausible user-failure modes, you don't yet understand the job.

### 3. Guardrails, not blueprints

The RFC names what cannot break (principles, performance, trust, scope), but leaves **how to build the thing** open. RFCs that prescribe components, layouts, or data models prematurely waste the team's craft and the AI's pattern-matching strength.

### 4. AI-readable and human-readable

The same RFC gets read by a coding agent drafting a first cut, by an engineer reviewing trade-offs, and by an exec deciding whether to approve. That means:
- Predictable section headers (so agents can locate the right context)
- Structured fields rather than free-form prose where possible
- Explicit anti-goals (so agents don't fabricate them)
- Evidence linked out, not pasted in

### 5. Living document

An RFC is approved in draft and stays alive through ship. Decisions made during delivery update the RFC. When the team learns the job is shaped differently than expected, the RFC changes (or it gets re-approved if the change is large), and if the *job itself* shifted, the durable [Job Spec](../templates/job-spec.md) it references is updated too.

---

## When to write an RFC

| Path | Size | What you write | Who approves |
|------|------|---------------|--------------|
| **Quick Win** | ≤ half a day | Tracker entry. Align and run the applicable checks. Changelog if UX, support notification always. | EM/PM alignment |
| **Lightweight** | Half a day – 2 weeks | [One-page brief](../product-playbook/templates/lightweight-brief.md) | PM + Tech Lead |
| **Full Spec** | > 2 weeks | Full RFC using the [template](../templates/rfc.md) | Head of Product sign-off |

Pick the path by the size and stakes of the work. The [release checks](../product-playbook/gates.md) still apply.

**Don't write a full RFC for:** bug fixes, internal tooling with no customer impact, prototypes (use research docs), or small/obvious fixes.

---

## Who can write an RFC

**Anyone on the team:**

- **Product Managers** -- RFCs are how you scope, justify, and get approval. Core PM skill.
- **Engineers** -- Platform/technical initiatives, infrastructure improvements.
- **Support & Success** -- Operational improvements, workflow enhancements.
- **Sales & Marketing** -- Growth experiments, customer feature requests.
- **Leadership** -- Strategic initiatives.

The RFC author owns shepherding it through approval. Anyone can be the author.

**New to writing RFCs?** Ask in your team's #product channel for a sponsor to help with problem framing, RICE scoring, and template navigation.

---

## RFC lifecycle

| Phase | RFC Status | What's Happening | Tracker Status |
|-------|------------|------------------|----------------|
| **Learn** | (no RFC yet), or Research | Discovery, talking to customers, validating struggling moments. | (Evidence gathering) |
| **Decide** | Draft → In Review | RFC author writes the RFC, refines, submits for approval. | Backlog → Shaping |
| **Shape** | Approved | Team agrees scope and approach. Solution space narrows as design and engineering propose options. RFC updated as decisions land. | Shaping → Readying for Build |
| **Build** | Approved (living) | Build behind a flag. RFC updated when decisions are made; re-approved only if scope changes >20%. | Building → In Preview |
| **Launch** | Approved | GTM activities. The RFC is the source of truth for what we shipped. | GTM Launch Planning → Launched |
| **Sell** | Archived | Document actual vs predicted in a post-launch review. | Launched (Retro) |

**Research is an RFC before it's a proposal.** Use `Research` when the thinking is worth sharing but nothing is defined yet. It says what problem we're trying to solve, which vision outcome and job it ties to, how things work today and where they could be, with each way forward marked as an option. It has no approval date, and where a size, a date or an owner hasn't been given it says `not set` and asks for it in "What we need". Every page says nothing is locked in: in a page set the checker fails any page without an Important callout that says so, and a Research RFC that carries an approval date. Nobody approves a Research RFC: people react to it. Move it to `Draft` once the problem, the job and a first step are agreed.

---

## RFC structure

The [template](../templates/rfc.md) has these sections. The order matters: it's the order a reader (human or agent) needs them.

1. **Status** -- Header block with owner, approver, named outcome advanced, Job Spec link, tracker.
2. **TL;DR** -- Three sentences: the job, what success looks like, the biggest constraint.
3. **The Job** -- JTBD statement and persona.
4. **How Users Fail Today** -- Struggling moments with evidence.
5. **Competing Solutions** -- Why might someone stick with an alternative?
6. **User Success Modes** -- What success looks like *from the user's perspective*, plus (Full Spec) the commercial mechanism the bet claims.
7. **User Failure Modes** -- Hard / soft / silent / adoption failure, with detection signals and pivot/stop triggers.
8. **Guardrails** -- What cannot break (principles, performance, trust, invariants, out of scope).
9. **Solution Space** -- Must do / must not do / free to vary.
10. **Screens to review** (optional) -- Proposals for design to challenge.
11. **Evidence** -- 3 bullets max, linked out.
12. **Bets & Risks** -- The key assumptions check ([LB]/[S] marked, each load-bearing assumption with its 90-day disproof) and top risks.
13. **Rollout** -- Phases, outcome checks, exit criteria, rollback, instrumentation.
14. **Open Questions** -- Who will resolve each question, how and by when?
15. **Related** -- Links to supporting records.

### Can an RFC be a set of pages?

Yes. When many people need to align (engineering, design, leadership, the teams who tell customers), or when you built a working example with agents first (see [working example first](./agentic-delivery.md#working-example-first)), write the RFC as a set of linked pages instead of one file. The sections stay the same. Only the container changes.

**Markdown for agents, HTML for humans.** You write each page in markdown, in the repo, from the [page-set templates](../templates/rfc-pages/index.md). Agents read, write and diff markdown well, and the history stays reviewable. A small renderer turns the folder into linked HTML pages for people to read, comment on and decide from: tiles, a timeline, status badges, screens with captions, and a tab for each page. Nobody edits the HTML. Change the markdown and render again.

```
node tools/rfc-pages/build.mjs --check rfcs/<slug>        # the page-set rules, mechanically
node tools/rfc-pages/build.mjs rfcs/<slug> out/<slug>     # the HTML pages people review
```

The renderer is one file with no dependencies, so any team or agent can run it. Pass `--theme brand.css` to apply your brand. Host the output wherever your team reads pages: the docs site, a static host or a shared-page tool. [See Tempo's page set](../examples/tempo/rfc-pages/index.md) beside the [same RFC as one file](../examples/tempo/rfc.md). For a real product, see [Switchroom's delivery RFC](https://github.com/switchroom/switchroom/blob/main/reference/rfcs/durable-work-execution/index.md): its Working example page maps each screen to merged code and says what has and hasn't run.

**Two layers, two speeds.** The durable specs ([Product Spec](../templates/product-spec.md), [Job Specs](../templates/job-spec.md), the anchors) are short and change rarely, through decision records. They keep long-running products and platforms aligned while many projects move through them. The page set is big, fast and temporary. It exists so people can collaborate, align and decide on one project, and it archives when the project ships. The page set links up to the Job Spec. It never restates or rewrites the job, and the job's wording never changes from inside an RFC.

**The Overview is the exec summary.** Most people read only that page, so it condenses the whole RFC into a two-minute read and links out for the detail. It answers five things, in six sections and in this order, and you should be able to say each in a plain sentence before you write anything: **the problem** (who has it, when, and what it costs, on one real example, drawn today beside after); **the job** it serves and the vision outcome it moves (a project helps people do the job better, or removes what blocks them, but never changes the job); **the MVP** (the least we ship, for whom, by when, what it leaves out and what must be true first); **after the MVP** (the timeline, then each phase as a stop point, and the other products the phases reach); **beyond this RFC** (where it stops, and what it hands to the product vision); and **what we need** (the decisions, each with an owner, including how far to commit now). "After the MVP" and "Beyond this RFC" together are one goal: what follows. It ends with a seventh section, **Go deeper**: one line per page, saying what that page answers and who should read it. If you can't say all five plainly, go back to the interview before any layout.

Use the same Status fields as the template, in the Overview's frontmatter, and set `serves:` to the Job Spec slug.

**Write for the reader who stops early.** People read top-down and stop as soon as they have their answer, so every page and every section is built for that:

1. **Every page opens with its summary.** An "On this page" box (`> [!SUMMARY]`) says what the page answers and who should read it, then gives 3–5 key points, each linking to its section. A reader who stops there has the page's answer.
2. **Every section opens with its conclusion.** The heading is the standard section name, so every RFC reads the same. The lede under it opens with the takeaway in bold, then says what the section shows.
3. **Detail folds away.** Long tables, full lists, specs, code paths and source lists go in collapsible `> [!DETAIL]` blocks. The page reads clearly with every block closed.
4. **One home per fact.** Each fact lives on one page, and other pages link to it. Only the Overview restates, as a line with a link.
5. **Draw what's hard to say.** Diagrams carry the context; the detail sits below them. The Overview's "The problem" opens with a diagram of the mechanism, today beside after, and Design's "How it works" opens with the system diagram. Draw the mechanism, not its name: what flows, the boundary it crosses, and the edge that appears or disappears. Label the arrows with verbs, put one claim in each caption, and highlight only what changes. Draw each panel tall rather than wide (top to bottom), so it stays readable on a phone. Two images on consecutive lines sit side by side and stack on phones. Every screenshot and diagram opens larger on click. Diagrams are SVG files beside the markdown, drawn on a light ground, which the renderer keeps in dark mode. A mechanism that reads top to bottom is drawn by `tools/rfc-pages/diagram.mjs` from a short list of boxes, so the text wraps and every box carries its proof; a problem with another shape is drawn by hand to the same width, colours and tags. The Overview, MVP, Design and UI/UX open with a picture; the Plan's picture is its timeline; Decisions, Evidence and the Changelog are tables. See [Tempo's Overview](../examples/tempo/rfc-pages/index.md#the-problem). **One set of pictures across a team's RFCs:** on Design, draw the same five in the same order and the same look, so a reader who has seen one RFC can read the next: the system today, the system proposed (same parts, same places), the journey today and proposed (one person, one real record: what they do, what the screen shows, what runs behind it), what we store, and the states a record moves through. Leave one out only when the RFC has nothing to show for it, and say so. `tools/rfc-pages/diagram-set/kit.py` draws all five on one canvas and type scale; [Tempo's Design page](../examples/tempo/rfc-pages/design.md#how-it-works-today-and-proposed) shows a worked set.
6. **Say what changed.** People come back to an RFC, and the pages are versioned. A `changelog.md` page lists every update people saw, newest first: the version, the date, what changed and why, the pages it touched, and whether it changes a decision, a date or the scope. A returning reader checks that last column and reads only what moved.
7. **Make every phase a stop point.** Capacity is shared with other projects, so a phase may be followed by a pause. Write each phase as a delivery that finishes on its own: what it delivers, how we know it's done, about how long it takes and with whom, what it needs first, and what stays manual or unsolved if we stop there. Give sizes as build time, not calendar weeks, and say which phases can run in a different order. The Overview carries the stop points as one table, and What we need asks how far to commit now. The RFC states its own half of the trade; it doesn't rank other projects. A plan that runs on gates (a go or no-go, a data check) still has phases: a phase is what people can use when it finishes, and a gate is the decision that releases the next one. Show each gate on the timeline and under What we need. If nothing usable ships between two gates, they are one phase.
8. **Summary on the page, detail in the repo.** The rendered pages exist to give people context quickly. The reference is the documented code and design: the working example on its working branches, the markdown, and the history. Condense on the page and link to the rest.
9. **Never lose the reader.** Navigation is the same on every page, and it works without thinking. The header and the page menu say which page this is and how many there are ("page 4 of 8"). The section list highlights the section in view and counts it ("section 3 of 6"). Every page ends by saying where you are, with the previous page, the next page and the question the next page answers, then every page as a numbered chip. Detail blocks open one at a time, all at once from the summary box, or by following a link to something inside one. The renderer builds all of this; don't hand-build it. Read the pages in order once before sharing: Overview to Changelog using only the Next link.
10. **Scan first, dive second.** On the Overview this is a number: about 1,000 words before anything is opened, tables included, and no table cell past one line (about 22 words). Tables are where length hides, so the checker counts them; it leaves out Go deeper, which is the page map, and warns past 5% over. When the Overview runs over, cut clauses in cells first, then fold Beyond this RFC rows, then captions. The diagrams, the Stat tiles, the MVP tiles and the timeline never fold. When a today and after diagram carries the problem, its step-by-step Flow table folds into a Detail block; so does what each beyond-this-RFC item is, and how a risk is held. A cell says the answer; the page it links to says why. Someone scrolling quickly should get the page from its headings, bold ledes, tables and pictures alone. Put the most context in the fewest words on the surface, and fold the working (long tables, full lists, specs, sources) into Detail blocks. If a page reads worse with every block closed, the surface is missing something.
11. **Say where the RFC stops.** An RFC commits to delivery: a problem, an MVP and phases, each with a size, a test and a stop point. The product vision sets direction: the jobs, the measure and where the product goes next, with no dates. Keep them apart. Read the vision and its Job Specs before writing, then put everything the vision holds that this RFC doesn't commit to in "Beyond this RFC" on the Overview, one row each: what it is, what this RFC leaves ready for it, where it lives (the vision, a Job Spec or a decision record) and what evidence would start its own RFC. When the product has a frame of its own (its stages, its jobs), draw this RFC and the vision on that same frame, side by side, so the line between them is visible. A vision item never gets a date, a phase number or a row on the timeline; when it earns one it moves into an RFC, and the vision links to it. Where the RFC and the vision disagree, raise an open decision on Decisions, with both sides, the ways out and an owner. That is its home; What we need, Evidence and anything it touches on Design each cite it in a line. It becomes a decision record when someone decides it. Don't quietly follow either.
12. **One set of labels.** A reader should learn the status words once. On diagrams: "checked in code", "seen on a live screen", "built in the working example", "counted in our data", "from a public page", "running in test, not live" and "not proven yet", with the date where it matters. On screens: `[live]`, `[working example]`, `[mock-up]` and `[proposed]`. On decisions: `[decided]`, `[open]` and `[waiting]`, and on Design each decision's door, `[one-way]` or `[two-way]`. In a table, a claim nobody has proven takes `[not proven]`. Screens that have shipped can also be `[in testing]` or `[built, off]`. They line up: live is checked in code or seen on a live screen; a working example is built, not live; a mock-up or a proposal is not proven yet. On a timeline the cells are `build`, `preview`, `live`, `wait` (waiting on someone outside the team) and `gate` (the decision that releases the next phase). That is the whole set: the checker warns on any other label in square brackets, because it would print as typed. A status cell holds the label and two or three words at most; anything longer gets its own column.
13. **Same pages, same order.** Each page answers one question for the people who need it, with a budget of words on the surface (what a reader sees before opening anything, tables counted, Detail blocks closed). Captions count only on the Overview, and the Changelog's "In the draft" never counts: a budget shouldn't squeeze out how a picture was made or what was skipped. The checker prints every page's count and warns past 5% over:

| Page | Answers | Read by | Sections | Words on the surface |
|---|---|---|---|---|
| Overview | What problem are we solving, what ships first, where can we stop, and what do you need to decide? | Everyone, especially approvers | The problem, The job, The MVP, After the MVP, Beyond this RFC, What we need, Go deeper | 1,000 |
| Customers | Who has this problem, how do we know, and what do they need? | Product, sales, customer success, design | The problem in one real example, Who asked and how strongly, How many and what's at stake, What customers need (the Job, How Users Fail Today), Asked for but not in this work (Competing Solutions in Detail) | 1,500 |
| MVP (optional) | What does the first account need, and what is the least that meets it? | Sales, customer success, whoever decides how far to commit | What they need, The minimum, What it leaves out | 900 |
| Design | How does it work, and what should we challenge? | Design, engineering | How it works today and proposed (Solution Space in Detail), Decisions to challenge, How it fails for the user (User Failure Modes), Lines we hold (Guardrails), Risks (Bets & Risks), Spec, What we deliberately don't build | 1,800 |
| UI/UX (optional, `screens.md`) | What will people, and other systems, see? | Design, product | [Screens to review](#screens-to-review), one card each, then What each system sees (API fields, payloads and agent tools, or a line saying nothing changes for them) | 2,000, about 80 a card |
| Working example (`example.md`, tab "Example") | Which code sits behind each screen, and what should engineering review or replace? | Engineering | What it is and what it isn't, Where it stands, From screen to code (one row per screen card: its working branch and what ran), Behind the screens, What engineering should challenge, What's missing. Working branches, pushed; no pull request needed. With none yet, the page says so | 900 |
| Plan | What ships when, and how do we know it works? | Engineering, delivery, customer success | Phases and dates ([dates](#dates-for-agent-built-work)), Phases on their own (each a stop point), Acceptance criteria as the [outcome UAT](./agentic-delivery.md#the-outcome-uat-table), What customers see (Rollout, preview phases, Launch Readiness in Detail), The working example, What could move the dates | 2,000 |
| Decisions | What's decided, what's open, and how will we know it worked? | Approvers | Decision log (Open Questions first), Success measures (User Success Modes and the commercial prediction), Who's told what | 1,400 |
| Evidence | Where does each claim come from? | Anyone checking a claim | Key numbers, Assumptions and gaps, and Sources (in Detail, with RICE confidence) and Related when the set has no References page | 800 |
| References (optional) | What does this build on, and where is it? | Anyone after the earlier plan, the research, a ticket or the code | Earlier plans and artifacts, Research and what customers saw, Tracker, Code and the product record, Sources, Related | 800 |
| Changelog | What changed since I last read this? | Anyone coming back | Versions, Where the detail lives | 600 |

[Create the RFC](../skills/create-rfc/SKILL.md) and [review it](../skills/review-doc/SKILL.md) as one proposal. The checker covers what a machine can: the Overview has its six required sections (it warns when Beyond this RFC is missing), a Job Spec link or the gap said plainly, a diagram, MVP tiles with what is left out and what must be true first, a timeline and a stop-points table; the Plan has a phases-on-their-own table; the changelog says whether a decision, date or scope changed; every page opens with its summary box, sections open with a lede, pages stay near their budget of words on the surface, every page and section is present, the Status fields, an acceptance criteria table with a "nothing changes" row, all four failure modes, the phase table, owners and due dates on decisions, a status on every screen, links and anchors that resolve and no placeholder left. It also warns on an owner or approver nobody has named and nobody has asked for, a tracker with no link, a picture no page shows, an ID cited that no row defines, a label the renderer doesn't know and Stat tiles folded out of sight. A warning is a prompt, not a failure: fix it, or keep it and say why. Judgement stays with the reviewer.

At each approval, mark the approved version in the changelog and keep a dated copy of the rendered pages, or permanent links to each approved revision, beside the live pages. Use the original approved prediction, assumptions and Confidence score at the [90-day review](../product-playbook/templates/post-launch-review.md).

---

## Writing guidance by section

### TL;DR

Three sentences. The job, the success criterion, the binding constraint. A busy exec or an agent picking up the doc cold should understand the RFC in 15 seconds.

### The Job

Use the JTBD form:

> **When** `[situation]`, **`[persona]` wants to** `[motivation]`, **so they can** `[outcome]`.

Map the forces around the job in the JTBD sense: what pushes the user towards a new solution, what pulls them, what habit they're fighting. See [JTBD Guide](./jtbd-guide.md). Forces tell you whether the job is *active* (people are looking for solutions) or *latent* (people have settled for the current state). Record them in your discovery notes; a brief summary can go in the RFC body, but the full table is not required in the template.

### How Users Fail Today

The struggling moments. **Be specific.** Generic "users find this confusing" isn't a struggling moment; "users open the settings page, scroll for 20 seconds looking for the SSO option, give up, and email support" is. Each struggling moment should have linked evidence.

If you have fewer than two struggling moments with real evidence, you need more discovery before you write the RFC.

### User Success Modes

Three flavours of success, in order of weight:
- **Behavioural** -- observable in [product analytics](./product-analytics.md).
- **Felt** -- observable in qualitative signal (NPS, interviews, support sentiment).
- **Outcome Signal** -- the specific movement on the named vision outcome's **Signal** (the outcome-level named metric) that this RFC is responsible for.

Plus **leading indicators**, early signals (≤ 2 weeks post-launch) that tell you whether you're on track.

For Full Spec work, add the **commercial mechanism**: the specific, dated commercial claim this bet makes ("closes the workflow gap driving tier-2 churn: tier-2 product-gap churn falls within two renewal cycles"). It is scored **Fired / Partial / Missed / Unscoreable** at the 90-day [post-launch review](../product-playbook/templates/post-launch-review.md); a prediction too vague to score is graded Unscoreable, which is worse than wrong. If no mechanism can be named, the bet is a feature in search of a reason.

### User Failure Modes

> [!WARNING]
>
> This is the section most teams skip. **Don't.** If you can't name how the user would fail, you don't understand the job well enough.

For each failure mode, name the **detection signal**: how would you know in production that this is happening? Without detection signals, failure modes are theoretical.

Then name your **pivot triggers** and **stop triggers**. Specific. "60d adoption < 20% of target persona" is a trigger. "If things go badly" is not.

### Guardrails

Four buckets:
- **Quality / principle** -- your [Product Principles](../anchors/product-principles.md) applied as engineering standards.
- **Performance / reliability** -- latency budgets, error budgets, API contracts that can't break.
- **Trust / safety** -- privacy, security, reversibility. Anything the initiative must not cross by construction belongs to a named [invariant](../anchors/invariants.md), not just a guardrail.
- **Out of scope** -- explicit non-goals, even when asked.

Guardrails are the part of the RFC that says *no* to creativity in specific places. The rest of the RFC invites it.

### Solution Space

The hard part. Describe the shape of an acceptable solution **without prescribing the solution itself**.

- **Must do** -- required outcomes (not implementations).
- **Must not do** -- excluded behaviours.
- **Free to vary** -- dimensions design and engineering choose.

It's okay (and helpful) to include 2–3 *illustrative* approaches as one-line sketches. Label them clearly as illustrative: the goal is to show the shape of the envelope, not to pre-pick a winner.

### Evidence

Hard limit: 3 bullets, each one linking out. The RFC is not the research document; it points to research.

### Bets & Risks

This is the **key assumptions check**: what must be true *about the customer* for this bet to pay. Mark each assumption **[LB]** (load-bearing: if wrong, the RFC is wrong) or **[S]** (supporting), and for every [LB], name the evidence that would show it's wrong within 90 days: that disproof is what the post-launch review reaches for when the mechanism misses. Load-bearing assumptions should trace to the [customer model](../templates/product-spec.md#the-customer-model) in the Product Spec; an assumption in neither document is untested twice.

"If the user genuinely doesn't have this struggling moment, the RFC is wrong" is the kind of bet to surface. Risks should have mitigations.

On approval, the commercial mechanism, the [LB] assumptions, and the Confidence score are the prediction the RFC commits to, scored at the 90-day [post-launch review](../product-playbook/templates/post-launch-review.md). Approving an RFC without a scoreable mechanism is an unscored bet.

### Rollout

Phases with **exit criteria** (specific signals) and a **rollback** path (specific actions). Instrumentation that must exist before private preview.

Feature-flag on/off is one release shape, not the only one. Pick the shape that matches the change:

- **Staged / percentage rollout** -- ramp to 1%, 10%, 50%, 100% with an exit gate at each step. Use when risk scales with traffic and you want to read the Signal before widening.
- **Shadow (parallel) run** -- the new path runs alongside the old one and its output is logged but not served. Use to compare a model or algorithm against the incumbent on live traffic with zero user-facing risk.
- **Champion-challenger** -- the incumbent serves while one or more challengers run on a slice, and you promote a challenger only when it beats the champion on the Signal. Use for ranking, models, and any change where "better" is a measured verdict, not a guess.
- **Artefact rollback** -- for a model or data change there is often no flag: rollback means redeploying the prior artefact (the previous model version, the prior dataset). Name the artefact you'd roll back to and confirm it's still deployable.
- **Backfill considerations** -- a data write can't be "flagged off, no data left behind." If the change writes or transforms data, name how you'd correct or reprocess what was already written, and whether the backfill itself is reversible.

### Screens to review

Optional. Add it when design needs to see the change. Use one card per key screen:

- **Job it does** · What the person came to do here.
- **Today** · How the screen works now.
- **Proposed** · What changes.
- **Smart default** · What's pre-filled or chosen for them.
- **Interaction guidance** · How it behaves: states, errors, edge cases.
- **Worth challenging** · Where design should push back.

These are proposals for design to test and challenge. Design owns the final layout. The acceptance criteria are what must hold.

### Dates for agent-built work

Estimate the build work and check what else determines the earliest realistic date for each phase.

- Design and code review.
- Checks that need real data or elapsed time.
- Pilot accounts and clean weeks.
- Notice periods.
- Other launches and freezes.

State the team you assumed, so a date still means something if the team changes.

---

## Evidence standards

How to *gather* this evidence is the craft layer's job: see
[Discovery](../product-playbook/discovery.md).

### Strong evidence (prefer these)

- Customer interviews or feedback with quotes, sample size, and links
- Usage data or analytics with baseline numbers
- Support ticket analysis (volume, trends, sentiment)
- Research documents with findings, sources, and synthesis
- Sales/CS win/loss insights
- Competitive analysis

### Weaker evidence (use sparingly)

- Team intuition or opinion
- Analogies to other products
- "Customers are asking for this" without specifics
- Cherry-picked quotes without frequency context

### Tag every load-bearing claim's confidence

Strong-vs-weak is about the *source*; the reader still needs to know how far
you'd bet on the *claim*. Tag each load-bearing evidence line inline:

- **(Validated)** -- backed by strong evidence above; you'd stake the plan on it.
- **(Directional: needs `[named data pull]`)** -- you believe it, but it isn't
  proven yet. Name the specific pull, interview, or spike that would confirm it.

A spec with no `Directional` tags is either fully validated (rare) or hiding
its assumptions. Being honest about what you *don't* yet know is what makes the
rest of the evidence trustworthy, an untagged guess reads as fact.

### Probabilistic acceptance

Sometimes the outcome is a *distribution*, not a boolean. A model, a ranking, or a data-quality gate doesn't pass or fail on one case: it's right often enough, within tolerance often enough. A green boolean is not the only shape of "proven".

When the outcome is probabilistic:

- **Express success as a threshold on a metric distribution.** An error band, a precision floor, a recall floor, % within tolerance. Say what the number must clear, not just that "it works."
- **Validate it with a backtest against real outcomes.** Run the change against a labelled or historical set and show the metric clears the threshold on data you didn't tune it on. A threshold no one measured against reality is a wish.
- **Treat drift or regression past the threshold as a named failure mode.** It belongs in User Failure Modes with a detection signal, the same as any hard failure. A model that silently decays below its precision floor has failed the job even though nothing threw an error.

This feeds the Verdict gate: "does the user's job" is measured against the threshold and its backtest, not a single passing scenario.

---

## Approval

Approval depth scales with the path and the stakes of the work.

| Path | Approver | SLA |
|---|---|---|
| **Quick Win** (≤ half a day) | EM/PM alignment | Same day |
| **Lightweight** (half a day – 2 weeks) | PM + Tech Lead | 3 business days |
| **Full Spec** (> 2 weeks) | Senior product sign-off (Head of Product; + exec sign-off for the highest-stakes launches) | 5 business days |

### Verdict gate

A change ships only when all four hold:

1. it advances a named vision outcome (it's in scope at all);
2. it satisfies its Job Spec (does the user's job), proven by its outcome UAT;
3. it passes every principle check: product AND engineering standards (a "no" is a redesign, not a follow-up);
4. it crosses no invariant (the lines you won't cross by construction).

### Pre-review checklist

Before marking "In Review":

- [ ] Job statement crisp; persona named
- [ ] Named vision outcome and Job Spec linked in the Status table
- [ ] At least 2 struggling moments with linked evidence
- [ ] Every load-bearing claim tagged (Validated) or (Directional: needs X)
- [ ] User success modes include a behavioural + outcome-Signal check
- [ ] At least 3 user-failure modes named, each with a detection signal
- [ ] Pivot and stop triggers are specific (not "if things go badly")
- [ ] Guardrails cover quality, performance, trust, invariants, out-of-scope
- [ ] Solution space distinguishes must-do / must-not-do / free-to-vary
- [ ] Top 3 risks have mitigations
- [ ] Rollout has exit criteria and a rollback
- [ ] Instrumentation list covers every success and failure signal

### Re-approval triggers

An RFC must be re-approved if:

- **Scope changes significantly** -- more than 20% effort change
- **Timeline slips** -- more than one quarter delay
- **Business case changes** -- new market conditions, a shifted customer base, or strategy
- **Solution-space changes** -- the must-do / must-not-do envelope is broken

Otherwise, ship.

---

## AI-assisted authoring

A coding/writing agent (whichever your team has approved) is excellent at:

- Drafting the first cut of an RFC from research notes and customer quotes
- Generating user-failure-mode candidates given a job statement
- Reviewing a draft against the approval checklist
- Proposing 2–3 illustrative solution-space sketches

It is not good at (and shouldn't be trusted with):

- Picking the headline metric
- Deciding which struggling moments matter most
- Making strategic alignment calls
- Replacing customer conversations

Useful prompts:

- *"Draft an RFC for `[job]`. Use the template at `templates/rfc.md`. Lead with the JTBD. Generate 3 plausible user-failure modes, each with a detection signal."*
- *"Review this RFC against the approval checklist. Flag missing sections and ungrounded claims. Don't invent evidence."*
- *"Propose 3 illustrative solution-space sketches that respect the guardrails. Label each as illustrative. Do not commit to one."*

### When an agent authors or implements the RFC: review it adversarially

When an agent drafts the RFC, or implements against it, the **author cannot grade its own work** (it rubber-stamps). A separate, **fresh-process reviewer** (a different agent with fresh context, or a human) must check it and return an explicit **APPROVE / REQUEST_CHANGES / BLOCK** verdict, citing the specific section or `file:line`. Iterate until APPROVE, and don't let an automated merge fire before then. This is the design-loop discipline from [Agentic Delivery](./agentic-delivery.md): it *extends* the [approval](#approval) gate above, it doesn't replace it.

---

## Related

- **Template:** [RFC Template](../templates/rfc.md)
- **Job Spec:** [Job Spec Template](../templates/job-spec.md) -- the durable, per-job outcome contract an RFC references
- **JTBD:** [JTBD Guide](./jtbd-guide.md) -- framing the job and forces
- **Method:** [Agentic Delivery](./agentic-delivery.md) -- the verdict rule and the gates an RFC clears
- **Vision:** [Product Vision](../anchors/product-vision.md) -- the anchor every RFC ties back to
- **Principles:** [Product Principles](../anchors/product-principles.md) -- the standards each RFC is checked against
