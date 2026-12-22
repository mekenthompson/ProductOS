---
title: "create-rfc: interview to alignment, then write the ship-coupled RFC"
slug: skills/create-rfc
name: create-rfc
description: >
  Interview the user to shared alignment on a ship-coupled initiative, then
  write the RFC against the ratified template: JTBD-led, evidence-linked,
  failure-modes-first, guardrails from the real anchors, solution space open.
  Use when an initiative is bigger than a Lightweight brief and needs the
  Full Spec path, when turning an approved Job Spec into a delivery effort,
  or when someone says "write the RFC", "draft an RFC for this", "spec this
  initiative", "we need approval for this work", "turn this job spec into a
  delivery plan", "write this up for sign-off", "make an RFC page set",
  "turn this working example into a spec people can review". The rule: interview one
  question at a time; never draft until the Job Spec is confirmed and every
  evidence link is real. Unknowns become Open Questions with owners, never
  filled-in guesses. Part of ProductOS; pairs with create-job-spec (the
  durable job this RFC serves) and review-doc (the gate it exits through).
---

# create-rfc: interview to alignment, then write the ship-coupled RFC

An **RFC** is the ship-coupled, per-initiative delivery document: one living
doc from approval through ship. It is not a spec tier of its own; it serves a
durable [Job Spec](../../templates/job-spec.md) and archives when shipped. It
answers "should we build this?" and "what must the build respect?" in one
place, and leaves *how* open.

It comes in two containers with the same sections: **one markdown file**, or a
**page set** of linked markdown pages rendered to HTML for people to review
(markdown for agents, HTML for humans). The durable Job Spec stays short and
changes rarely; the RFC is where a team works fast on one project. The RFC
links up to the job and never rewrites it.

The one rule of this skill: **interview the user one question at a time until
shared clarity, and never draft a section you cannot ground.** An RFC with
invented evidence gets approved on false pretences, and everything downstream
(the build, the rollout, the post-launch review) inherits the lie.

## What the RFC has to achieve

Hold these goals above any template. The templates and the checker are a
starting shape: where the problem needs a different shape, change the shape
and say why. A reader who gives the Overview two minutes must come away
knowing:

1. **The problem.** Who has it, when it bites, and what it costs them, on
   one real example.
2. **The job.** The Job Spec this serves, and the vision outcome it moves.
3. **The first step.** The least we ship, for whom, by when, and what must
   be true first.
4. **What follows.** The later phases, the bigger thing they build towards,
   and which other products each phase reaches.
5. **What you need from them.** The decisions, each with an owner.

Five goals, seven Overview sections: "What follows" is carried by After the
MVP and Beyond this RFC, and Go deeper is the page map.

If you cannot say all five in plain sentences, the interview isn't finished.
Go back to Step 1 before you draw or lay out anything; a better layout never
fixes an unsettled problem.

**The pages are the summary; the repo holds the detail.** People read the
rendered pages to get context quickly, so optimise them for that: condense,
then link. The documented code and design are the reference: the working
example on its draft branch or draft pull request, the markdown beside the
Job Spec, and the commit history. Link to them instead of copying them in.

## Step 0: Ground yourself before asking anything

Read, in order:

- The **Job Spec** this RFC will `serves:`. If none exists, **stop and route
  to [create-job-spec](../create-job-spec/SKILL.md) first.** An RFC without a
  Job Spec restates the job from scratch and drifts from it; the method's
  whole point is that the durable job lives one layer up. One exception: the
  user tells you to go on without one (the RFC already exists, or the work is
  under way). Then set `serves: none yet`, link the vision section that
  defines the job, list the missing Job Spec first under Evidence's
  "Assumptions and gaps", and ask who writes it in "What we need". The RFC
  can be drafted and reviewed like that. It can't be approved. With no Job
  Spec there is no job line to quote: in "The job", name the candidate job
  and where it is listed, and don't write a job story of your own.
- The **anchors**: which vision outcome this advances, which principles the
  guardrails come from, which invariants the work must not cross.
- The **RFC template** ([templates/rfc.md](../../templates/rfc.md)): your
  output shape.
- Any **prior RFCs** against the same Job Spec: a retired approach is
  context the new RFC should narrate, not repeat.
- Any **working example** (branches, a prototype running locally): read the
  diffs, note every screen it touches, and size it, counting code and tests
  apart and leaving out generated files. It is evidence of what is possible,
  never the design of record.

Also confirm the path is right: work of half a day to two weeks is a
Lightweight brief, not an RFC; half a day is a Quick Win. Do not ceremonially
inflate small work (see [Writing an RFC](../../guides/writing-an-rfc.md)).

### When the RFC already exists, or there's nobody to ask

Two cases change how you run Step 1. Neither changes the rules.

**Rewriting an RFC that exists.** The old RFC is a source, not a draft to tidy.

- Read every page, and the code it cites, before you write. Its answers
  replace interview questions; ask only what it leaves open.
- Keep its IDs for decisions and acceptance tests where they still fit. Say on
  the Changelog how old names map to new ones (waves to phases, V3 to A3).
- When two of its pages disagree, don't pick one quietly. List the
  disagreement under "Assumptions and gaps" with both values and where each
  came from.
- When it disagrees with an invariant, a principle, the vision or its Job
  Spec, record it in three places: one line on the Overview, a row under
  "Assumptions and gaps", and an open decision on Decisions. Don't soften the
  design to make the conflict disappear.
- Number the Changelog on from the old RFC's last version. Until the rewrite
  is shared its top row reads "Draft (v11 when shared)" and says what the
  rewrite changed; fold the earlier versions into a Detail block.
- Where the old RFC never recorded something the template asks for (a door,
  a stop-or-pivot trigger), give your reading and say on the page that it is
  yours.
- A thing the old RFC called a phase that has no date or size moves to
  "Beyond this RFC". Say once, where it now sits, what it used to be called.

**Nobody to interview.** An agent running with no person present can't settle
the job, the commercial mechanism or how far to commit.

- Never invent the answer. Write `not set` in a Status field you can't fill,
  and "not stated" where a number is missing.
- Turn each interview question you couldn't ask into an open decision with an
  owner role, or a gap on Evidence. Where no source names the owner, write
  `not set`: never invent one. Ask for the missing owners and the approver in
  one row of "What we need". The checker counts rows with no owner.
- When a due date hangs on a start date nobody has set, name the event
  ("before the design review"), not a week number.
- Leave Status at Draft, and list the open questions in your report.

## Step 1: Interview to shared clarity (one question at a time)

Ask **one** question, wait, reflect back what you heard, then ask the next.
Lead each question with what you found in Step 0 so it is grounded, not
generic. Do not draft until every item below is settled and confirmed.

- **The job, confirmed.** Read the Job Spec back to the user in one line. Is
  this initiative genuinely an effort against that job, or a different job
  wearing its clothes? If it differs, the Job Spec conversation happens first.
- **The struggling moments, with evidence.** At least two specific scenarios
  where the user fails today, each with a real evidence pointer: a research
  doc, a ticket pattern, a quote source, an analytics query. **Ask for the
  link, not the summary.** If the user cannot point at evidence, record the
  moment as *hypothesis* and say plainly that the RFC's Confidence score will
  carry it; fewer than two evidenced moments means the honest move is
  discovery before drafting, and you should say that too.
- **Competing solutions, including "do nothing".** What does the user hire
  today? Why does each fail the job? If nothing here beats "do nothing",
  there is no case yet; surface that finding rather than writing around it.
- **Success, from the user's side.** The behavioural signal, the felt
  experience, and the metric movement with its interval. Push past "we
  shipped it": what does the *user* now do, feel, or decide? For Full Spec
  work, also extract the **commercial mechanism**: the specific, dated
  commercial claim the bet makes (a churn gap closed, an attach rate lifted
  by a date). Push until it is scoreable: it will be graded Fired / Partial /
  Missed / Unscoreable at the 90-day review, and vague is graded Unscoreable,
  which is worse than wrong. If the user cannot name a mechanism, say plainly
  that the bet reads as a feature in search of a reason.
- **Failure, all four modes.** Hard, soft, silent, adoption: what does each
  look like *for this initiative*, what root cause would you suspect, what
  signal detects it? The silent one is required and is the one users resist
  naming; do not move on until it is specific. Then the stop/pivot triggers:
  what condition kills this?
- **Guardrails, from the real anchors.** Walk the actual principles and
  invariants from Step 0 and ask which apply and what the check question is
  for each. Never write a generic guardrail ("must be performant"); every one
  is either a named principle, a named invariant, or a concrete
  performance/trust line with a threshold the user gave you.
- **The envelope, not the blueprint.** What MUST the solution do (outcomes),
  what MUST it NOT do, and, named explicitly, what is *free to vary*? If the
  user starts prescribing components or data models, reflect it back: is that
  a real constraint, or today's best guess that design should be free to
  beat?
- **The problem, on one real example.** Who has it, when, and what it
  costs: the main person's flow step by step, what they do today and where
  it breaks, and what they do after. Push for the real example and the real
  cost. This opens the exec summary, so it must be sayable in one sentence.
- **The MVP.** The least we ship that solves the problem for the first
  people who have it: who gets it and by when, what is in, what is left out
  and who covers that meanwhile, what must be true first, and what it takes.
  Requests are evidence, never the design. Answer the obvious question
  plainly ("after week 2, can the first account use it?").
- **Where the RFC stops.** Read the product vision and its Job Specs before
  the interview. Ask what the vision holds that this RFC won't commit to, what
  this RFC leaves ready for each, and what evidence would start its own RFC.
  Those go in "Beyond this RFC", never on the timeline. Flag any place the
  RFC and the vision disagree.
- **After the MVP: phases as stop points.** For each later phase: what it
  delivers on its own and for whom, the tests that say it's done, the build
  time and people, what it needs first, and what stays manual or unsolved if
  we stop there. Ask which phases could run in a different order, and how
  far the user wants approval to commit now. Capacity is shared with other
  projects; the RFC states its own half of that trade and doesn't rank the
  others. Then the bigger picture: what this builds towards, and which
  other products each phase reaches.
- **What changes, by person.** Everyone the change touches, not only the
  primary persona: what each does today, including the workaround, and what
  they do after. A person whose day gets worse is a finding, not a footnote.
- **The screens that carry the job (design thinking).** For each key screen:
  which part of the job it does, what the person does today, what is
  proposed, the **smart default** (what is pre-set so most people never touch
  it), the interaction guidance (how it behaves, not how it looks), and where
  you are least sure (worth challenging). Prefer one smart default to a
  setting; offer complexity only to the people who opt into it. These are
  proposals for design to test, never a layout to copy.
- **Decisions to challenge, and doors.** The calls already made that a
  reviewer should push on: the decision, why, and the alternative considered.
  A decision with no alternative written down was not a decision. Mark each
  one-way (hard to reverse once customers or data depend on it: a data model,
  an API contract, a price or promise customers see) or two-way (a flag, a
  label, a layout), and for every one-way door get how it's held.
- **Acceptance criteria (the outcome UAT).** Each row is one test a person
  runs on a test account: who (a role, set up for the test), does this (one
  action), sees this (what they observe, including what must not happen),
  where to look, and when it ships. Outcomes, never implementation, so they
  hold whatever engineering changes underneath. Always one "nothing changes"
  row for people outside the change, a row for each fallback, and at least
  one row guarding each failure mode named above. Eight to twelve rows.
- **Bets, risks, rollout shape.** What are we assuming *about the customer*
  that, if wrong, makes the RFC wrong? Mark each assumption **[LB]**
  (load-bearing) or **[S]** (supporting), and for every [LB] get the 90-day
  disproof: what evidence would show it is wrong. Where the Product Spec has a filled
  [customer model](../../templates/product-spec.md#the-customer-model),
  the [LB] assumptions should trace to it; flag any that trace to neither.
  Then the rollout shape (staged, shadow, champion-challenger, flag), and what
  instrumentation must exist before preview.
- **RICE, scored honestly.** Walk Reach, Impact, Confidence, Effort with the
  user. Confidence is bounded by the evidence gathered above, not by
  enthusiasm.

Anything still unknown at the end is an **Open Question with a named
resolver**, and you say so. An RFC with honest open questions is approvable;
an RFC with quietly invented answers is not.

## Step 2: Choose the container

Ask the user, with a recommendation:

- **One markdown file** when a few people will review it and there is no
  working example. Fill [templates/rfc.md](../../templates/rfc.md).
- **A page set** when many people need to align (engineering, design,
  leadership, the teams who tell customers), or a working example exists
  whose screens people should see. Copy
  [templates/rfc-pages/](../../templates/rfc-pages/index.md).

## Step 3: Write the RFC

### One file

Fill [templates/rfc.md](../../templates/rfc.md) exactly: Status table, TL;DR
(three sentences), The Job (link the Job Spec; do not restate it), How Users
Fail Today, Competing Solutions, User Success Modes, User Failure Modes (all
four, plus anti-patterns and stop/pivot triggers), Guardrails, Solution
Space, Evidence (three bullets max, linked out, with the Confidence score),
Bets & Risks (the key assumptions check, [LB]/[S] marked), Rollout, Open Questions.

Rules that hold while writing:

- Link each source once under Evidence. Cite its ID beside each observed failure.
- Link the dated Product Spec target. Record the prediction for this initiative
  in User Success Modes and preserve the approved version for scoring. Link
  each release record for the actual exposure and two-week decision.
- Every number in the document traces to something the user gave you or a
  linked source. No number appears because it sounded right.
- The Solution Space stays an envelope. If a MUST names a component, lift it
  back to the outcome it was standing in for.
- Frontmatter carries the doc class: `serves: <job-spec-slug>` (or `backs:
  <invariant-slug>` for a design record; if the user is writing standing
  architectural rationale rather than delivering a job, that is the variant
  they want).

### A page set

Copy the templates (seven pages, the changelog, and the optional MVP page) into a folder named with a kebab-case slug, next to
the Job Spec, and fill them. The sections are the RFC's, grouped for readers
(see [Writing an RFC](../../guides/writing-an-rfc.md#can-an-rfc-be-a-set-of-pages)).

- **Write markdown only.** Agents and reviewers work on the markdown; the
  HTML is rendered from it and never edited.
- **Write for the reader who stops early.** Open every page with its
  `> [!SUMMARY]` box: what the page answers, who should read it, and 3–5
  key points linking to their sections. Open every section with a lede
  whose first sentence is the takeaway in bold. Fold long tables, full
  lists, specs and sources into `> [!DETAIL]` blocks. Give each fact one
  home and link to it from elsewhere: tests live on Plan, decisions on
  Decisions, sources on Evidence, screens on UI/UX. The Overview summarises
  them in a line; every other page cites the ID (A4, D2, S7) and never
  repeats the row. The checker warns when a page cites an ID no row defines.
  Keep each page near its budget of
  words on the surface: what a reader sees before opening anything, tables
  included (Overview 1,000, not counting its Go deeper table; Customers
  1,500, Design 1,800, UI/UX 2,000, Plan 2,000, Decisions 1,400, Evidence
  800). The checker prints every page's count. If a page runs long, fold the
  working into Detail blocks before trimming what readers need. On the
  Overview, cut in this order: clauses in table cells, then "Beyond this RFC"
  rows into a Detail block, then captions. The diagrams, the Stat tiles, the
  MVP tiles and the timeline stay on the surface: they are what a two-minute
  reader came for. Content the templates have no section for goes in a
  Detail block on the page it belongs to, or in at most two extra sections
  after the required ones.
- **Draw the hard parts, in the shape of the problem.** Open the Overview's
  "The problem" with a diagram of the mechanism, today beside after, and
  Design's "How it works" with the system diagram. The approach is the same
  in every RFC: one real example, today beside after, only the change
  highlighted, arrows labelled with verbs, one claim per caption. The shape
  is not: choose it from what is actually wrong. A routing problem is lanes,
  a ranking problem is a scale, a disagreement between systems is the same
  thing shown in each. If the diagram would still work with another RFC's
  words swapped in, it isn't drawn for this problem yet. Use plain SVG files
  beside the markdown, never SVG pasted into the page, and draw each panel
  top to bottom, 400 wide, so two sit side by side and one fills a phone.
  Draw on a light ground; the renderer keeps that ground in dark mode. Two
  images on consecutive lines sit side by side. A picture too wide for a
  phone (a system drawn left to right) gets a phone drawing beside it,
  `name.phone.svg` next to `name.svg`, and the page serves it under 640px. A
  sketch or made-up figures say so inside the picture, not only in the
  caption. When the mechanism reads top
  to bottom, don't lay it out by hand: list the boxes in `diagrams.json`
  beside the markdown and run `node tools/rfc-pages/diagram.mjs <folder>`.
  It wraps the text, draws the proof tags and refuses a box with no proof
  (the top of that file has the format; Tempo's
  [diagrams.json](../../examples/tempo/rfc-pages/diagrams.json) is a worked
  one). When the problem has another shape (a loop, two parties passing
  something back and forth), draw that shape by hand and keep the same
  width, colours and tags. The Overview, MVP, Design and UI/UX open with a
  picture; the Plan's picture is its timeline; Decisions, Evidence and the
  Changelog are tables and need none.
- **A diagram only shows what you can source.** Readers trust a picture
  more than a paragraph, so every box and arrow is a claim. Before you draw
  it, check each one against the code, the data or a named source, and mark
  it on the diagram as one of three things: checked in today's code, built
  in the working example, or not proven yet. A value read off the running
  product is "seen on a live screen", with the date. Draw the unproven part
  so it looks unproven, or leave it out. In a table, the same claim takes
  the `[not proven]` label. Use the same words on screens and
  decisions (see [one set of labels](../../guides/writing-an-rfc.md#can-an-rfc-be-a-set-of-pages)). Under the diagram say how you know: the
  repo, branch and commit you read, and the date. Keep the full list of
  claims and sources on Evidence. When the code and a decision disagree,
  show the disagreement; don't draw the one you prefer.
- **Give every page the same opening.** The summary box carries it, as three
  lines and then the key points: `**This page answers:**`, `**Read this if
  you're:**` and `**Details Overview step 3:**` (the section or sections of
  the Overview this page expands, by number and name; the number is the
  Overview section, 1 to 7). Then the page's picture, where it has one. Detail goes below that. The pages differ
  in audience, not in shape: Design is the system (key concepts, engineering
  diagrams, engineering decisions), and the page for what's seen covers
  every surface a person or another system touches. It ends with "What each
  system sees": the API fields, payloads and agent tools that change, or one
  line saying nothing changes for them. End the Overview
  with a map of the pages: the question each answers, who it's for, and its
  picture.
- **Keep a changelog.** An RFC is versioned and people come back to it. Add
  `changelog.md` from the template and give every update people will see
  one entry, newest first: the version, the date, what changed, why, the
  pages it touched, and whether it changes a decision, a date or the scope.
  That last column tells a returning reader whether to read again. Number
  versions from 1 at the first share, and mark the approved one. Where an
  old RFC has dates and no version numbers, number its versions in date
  order and say that the numbers are yours. Before the
  first share there is one row, "Draft", with no number. Keep the
  entry to a line or two; the diff is in the repo. Steps you had to skip
  (a link you couldn't open, a check you couldn't run) go under "In the
  draft", on the surface.
- **The Overview is the exec summary, for the busiest reader.** Write it
  last, once the other pages exist, and condense them into a two-minute
  read with seven sections, in this order (Beyond this RFC sits after After the MVP): The problem (the real example, the
  diagram today beside after, a Flow table and Stat cards), The job (the Job
  Spec's own When / want to / so they can line, quoted word for word, then
  the part of it this RFC serves, the vision it moves and what blocks it
  today; never reword the job), The MVP (tiles: who gets
  it and when, what is in, what is left out, what must be true first, what
  it takes, how the risk is held; when the change reaches everyone at once,
  say so and name who we check it with first), After the MVP (a Timeline, a "Stop after"
  table with build time and what stays unsolved, and the bigger picture),
  What we need (decisions with owners, including how far to commit now) and
  Go deeper (one row per page: what it answers and who reads it). Detail
  lives on the other pages; the Overview links to it. Use the optional
  `mvp.md` page when the first account's needs deserve their own page.
  In "Beyond this RFC", list what borders this work: what it leaves
  something ready for, or what a reader would expect to find. Six rows is
  plenty.
- **One Job Spec in `serves`, every job named.** `serves` holds the Job Spec
  whose measure the MVP moves. When the RFC touches other Job Specs, name
  each in "The job" with a link and the part this RFC serves. A need or a
  phase that no Job Spec covers gets a row under "Assumptions and gaps" and
  an open decision asking who writes the job: that phase can be reviewed,
  not approved. A Job Spec that is drafted but not ratified counts; say its
  status on Evidence.
- **Navigation comes from the renderer.** Every page says which page it is
  of how many, counts the section in view, and ends with the previous and
  next page and the question the next page answers. Open-all for Detail
  blocks sits in the summary box. Don't hand-build any of it; write each
  page's "This page answers" line well, because it becomes the hint on the
  page before.
- **Scan first, dive second.** A reader scrolling quickly should get each
  page from its headings, bold ledes, tables and pictures. Put the working
  in Detail blocks, and check the page still makes sense with all of them
  closed.
- **Screens.** Use real screenshots from the working example when one
  exists; otherwise draw plain wireframes. Mark every card live, working
  example, mock-up or proposed, and say that figures are illustrative. A
  card's surface is its pictures and three rows (the job it does, today,
  proposed), about 80 words; its smart default, interaction guidance and
  "worth challenging" line fold into one Detail block. Gather the questions
  design should push back on in one short list on the surface, so they are
  not hidden behind a click.
- **Plan.** Set each date by the gate that holds it (design review, code
  review, a data check, pilot weeks, a notice period, another launch), not by
  a build estimate. Show the timeline straight through, then "Phases on
  their own": one row per phase with build time, what it delivers, how we
  know it's done, what it needs first and what happens if we pause there.
  A plan that runs on gates (a go or no-go, a data check) still has phases:
  a phase is what people can use when it finishes, and a gate is the
  decision that releases the next one. Put each gate on the Timeline (a
  `gate` cell in the row it releases, with the week as its column) and in
  "What we need". If nothing usable ships between two gates, they are one
  phase. A new plan needs 8 to 12 acceptance rows; the checker warns under
  4 or over 16, counting every table. A rewrite keeps the tests it inherits
  with their IDs: put the MVP's on the surface and each later phase's in a
  Detail block, and say why there are more. On a timeline, a week spent
  waiting on someone outside the team (a customer's set-up, a vendor's
  answer) is a `wait` cell, not a `build`. Keep the timeline to seven time
  columns or fewer by grouping weeks, so it fits a desktop page. Where
  engineering hasn't sized a phase, its "Build time" cell says "not sized",
  never a guess.
  Beside them, the phases customers see, each with exit criteria and
  rollback.
- **Every number has a home on Evidence**, with a source ID other pages cite.
  A number you could not get is listed as a gap. An estimate or a target is
  a number too: its row says who sized it and when, or "not sized by
  engineering". A decision that is drafted but not ratified is cited as a
  draft, never as decided and never as support for a claim.
- **IDs.** Open and decided calls on this RFC are D1, D2…; answers we are
  waiting on W1…; tests A1…; sources S1…. A row starts with its ID. A call
  that already has a decision record is cited by that record's number.
- **Roles, not names.** Customer requests are evidence, not the design.

Then run the checker until it passes, and render:

```
node tools/rfc-pages/build.mjs --check <folder>
node tools/rfc-pages/build.mjs <folder> <out> [--theme brand.css]
```

A warning is a prompt, not a failure. Fix it, or keep it and say why in your
report. Don't merge two tests, cut a qualifier a reader needs or fold the
headline numbers away just to clear one: a kept warning with a reason is the
better page. The checker can't see everything review-doc will ask for, so
check five things yourself first: every number has a source ID on Evidence;
every failure mode on Design has an acceptance row guarding it; every count
in a summary or a lede ("three decisions") matches the rows beneath it (the
checker compares only open decisions and acceptance criteria); every
number, date, name and rule that appears on two pages reads the same on
both; and every link that leaves the set by URL opens (the checker counts
them and can't follow them). Run the middle two again after any fix: a fix
on one page is how two pages come to disagree.

Open the rendered pages at desktop and phone width before handing them on,
and read them once in order using only the Next link at the end of each page.
Check every diagram, timeline and table for text that wraps badly, clips or
runs off the screen: a formatting slip costs the reader's trust in the content.

## Step 4: Hand it to the gate

Do not self-certify. Hand the draft to
[review-doc](../review-doc/SKILL.md) as a **fresh process**, and give the
user the verdict with the findings. Give the reviewer four things: the
review skill, the page set, the templates and checker you wrote against,
and the anchors the pages cite. Iterate to APPROVE before the RFC enters
In Review with a human approver. The reviewer checks what you cannot see
from inside: whether your sections are answered or merely occupied.

With nobody to iterate with, review twice and stop:

1. Run the review, and fix what a writer can fix.
2. Run it once more in another fresh process. Report that second verdict:
   the first describes pages that no longer exist.
3. From the second review, fix every `[CHANGE]` that is a wrong or
   contradictory fact on the page (two values for one thing, a count that
   doesn't match its rows, a claim the source doesn't make). A known error
   doesn't stay on the page. List the rest under "In the draft" on the
   Changelog.
4. Don't run a third review. Say in your report which fixes no review has
   seen.

Some findings need a ruling only a person can give: a conflict with an
invariant or the Job Spec, a missing Job Spec, an owner nobody has named,
how far to commit. The review marks these `[RULING]`. Don't iterate on those.
Put each under "What we need" with an owner, keep Status at Draft, and report
the verdict as it stands with the ruling it is waiting on. Stating a conflict
openly is what keeps it a ruling: the same conflict left unsaid is a BLOCK.

## Output

1. The RFC, written next to its Job Spec (confirm the path with the user)
   and named with a kebab-case slug: one file, or a page-set folder plus its
   rendered HTML and the checker's ok.
2. The up-anchor stated: which outcome it advances, which Job Spec it serves.
3. The open questions listed with owners: the honest unknowns.
4. The scoring handoff: remind the user that on approval the commercial
   mechanism, the [LB] assumptions, and the Confidence score are the
   prediction the RFC commits to, scored at the 90-day
   [post-launch review](../../product-playbook/templates/post-launch-review.md).
   An approved RFC whose mechanism never gets scored is an unscored bet.
5. The review-doc verdict, and what (if anything) is still blocking APPROVE.

## The self-teaching check (dogfood this skill)

Give a fresh agent this skill, the template, the Tempo example set, and a
vague feature ask ("we should add cross-location search"). It passes if it
routes to the Job Spec first, interviews one question at a time without
drafting, refuses to invent evidence (recording hypotheses as hypotheses),
names all four failure modes with a specific silent one, keeps the Solution
Space free of blueprint, and exits through review-doc. If it produces a
complete-looking RFC from the vague ask alone, it failed.

## Related

- [RFC template](../../templates/rfc.md) -- the output shape this skill writes to
- [RFC page-set templates](../../templates/rfc-pages/index.md) -- the page-set container, with the renderer in `tools/rfc-pages/`
- [Tempo's RFC as a page set](../../examples/tempo/rfc-pages/index.md) -- the worked example
- [Writing an RFC](../../guides/writing-an-rfc.md) -- lifecycle, paths, and approval
- [create-job-spec](../create-job-spec/SKILL.md) -- the durable job this RFC serves; run it first if the Job Spec is missing
- [review-doc](../review-doc/SKILL.md) -- the fresh-process gate this RFC exits through
- [RICE](../../product-playbook/rice.md) -- the scoring the Full Spec path carries
