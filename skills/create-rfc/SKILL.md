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

## Step 0: Ground yourself before asking anything

Read, in order:

- The **Job Spec** this RFC will `serves:`. If none exists, **stop and route
  to [create-job-spec](../create-job-spec/SKILL.md) first.** An RFC without a
  Job Spec restates the job from scratch and drifts from it; the method's
  whole point is that the durable job lives one layer up.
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
- **What each step unlocks.** For each delivery step: what ships, which
  customers or opportunities it unblocks, and the evidence (a meeting, a
  ticket, a support trend), with the money at stake only where a source
  states it. Say which steps stay internal. Answer the obvious question
  plainly ("after week 1, can the first account use it?") and name what
  else must land first. Requests are evidence, never the design.
- **Today and after.** The main person's flow, step by step, on a real
  example: what they do today and where it breaks, and what they do after.
  Then three to five technical changes in plain words, and what doesn't
  change. This becomes the top of the exec summary, so push for the real
  example and the real cost.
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

Copy the seven templates into a folder named with a kebab-case slug, next to
the Job Spec, and fill them. The sections are the RFC's, grouped for readers
(see [Writing an RFC](../../guides/writing-an-rfc.md#can-an-rfc-be-a-set-of-pages)).

- **Write markdown only.** Agents and reviewers work on the markdown; the
  HTML is rendered from it and never edited.
- **Write for the reader who stops early.** Open every page with its
  `> [!SUMMARY]` box: what the page answers, who should read it, and 3–5
  key points linking to their sections. Open every section with a lede
  whose first sentence is the takeaway in bold. Fold long tables, full
  lists, specs and sources into `> [!DETAIL]` blocks. Give each fact one
  home and link to it from elsewhere. Keep each page near its word budget
  (Overview 900, Customers 1,200, Design 1,500, Plan 1,200, Decisions 800,
  Evidence 400 outside tables and Detail). If a page runs long, split the
  detail out before trimming what readers need.
- **Draw the hard parts.** Open the Overview's "Today and after" with a
  diagram of the mechanism, today beside after, and Design's "How it works"
  with the system diagram. Use plain SVG files beside the markdown. Draw
  what flows and the edge that changes, label arrows with verbs, highlight
  only what changes, and draw each panel top to bottom so it reads on a
  phone. Two images on consecutive lines sit side by side.
- **The Overview is the exec summary, for the busiest reader.** Write it
  last, once the other pages exist, and condense them into a two-minute read:
  the headline (what changes for the customer, not what is built), the four
  tiles, the job this serves (the job, the vision it moves, and that the
  project doesn't change the job), what each step unlocks for whom, the
  user flow today and after (a Flow table on the real example,
  plus Stat cards for the simplification), what changes by person and
  underneath, the decisions we need, the one-way and two-way doors with the
  top risks, and what engineering, design, sales and leadership should each
  check and where (a Role table). Detail lives on the other pages; the
  Overview links to it.
- **Screens.** Use real screenshots from the working example when one
  exists; otherwise draw plain wireframes. Mark every card live, working
  example, mock-up or proposed, and say that figures are illustrative.
- **Plan.** Set each date by the gate that holds it (design review, code
  review, a data check, pilot weeks, a notice period, another launch), not by
  a build estimate. Show the build weeks and, beside them, the phases
  customers see, each with exit criteria and rollback.
- **Every number has a home on Evidence**, with a source ID other pages cite.
  A number you could not get is listed as a gap.
- **Roles, not names.** Customer requests are evidence, not the design.

Then run the checker until it passes, and render:

```
node tools/rfc-pages/build.mjs --check <folder>
node tools/rfc-pages/build.mjs <folder> <out> [--theme brand.css]
```

Open the rendered Overview at desktop and phone width before handing it on.

## Step 4: Hand it to the gate

Do not self-certify. Hand the draft to
[review-doc](../review-doc/SKILL.md) as a **fresh process**, and give the
user the verdict with the findings. Iterate to APPROVE before the RFC enters
In Review with a human approver. The reviewer checks what you cannot see from
inside: whether your sections are answered or merely occupied.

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
