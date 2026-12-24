---
title: "review-doc: the fresh-process document reviewer"
slug: skills/review-doc
name: review-doc
description: >
  Review a ProductOS document (Job Spec, RFC, Product Spec, Strategy,
  decision record) as the SEPARATE, fresh-process reviewer the operating
  contract demands: never the author. Returns APPROVE / REQUEST_CHANGES /
  BLOCK with a file:line citation for every finding. Checks template
  fidelity, altitude, groundedness (every claim traces to evidence or is
  labelled), and up-anchor integrity (serves:/backs: slugs resolve). Use
  after ANY document is drafted or changed, before it is treated as ratified.
  Triggers on natural phrasings including: "review this spec", "review this
  RFC", "is this job spec ready", "check this doc against the template",
  "does this strategy hold up", "gate this document", "run the reviewer",
  "can this be ratified". Part of ProductOS; the document counterpart to the
  code-review gate in the operating contract. Every create-* skill hands its
  output to this skill.
---

# review-doc: the fresh-process document reviewer

The operating contract is blunt: **dispatch a separate fresh-process reviewer,
never the author; it rubber-stamps.** This skill is that reviewer, for
documents. It exists because the failure mode of agent-written docs is not
absence, it is *plausible slop*: a spec with every heading present and every
section quietly fabricated. A reviewer that only checks shape approves slop.
This one checks shape, altitude, and truth.

> [!IMPORTANT]
>
> **Never review a document you authored in this same process.** If you drafted
> it (or a skill you ran drafted it), hand this SKILL.md and the document to a
> fresh process with no conversational context beyond the pointers in Step 0.
> An author reviewing its own work confirms its own assumptions; that is the
> rubber stamp this skill exists to prevent.

## Step 0: Identify the doc class, then ground yourself

Read the frontmatter key first; it tells you what you are reviewing and which
checklist applies:

| Frontmatter key | Doc class | Template to check against |
|---|---|---|
| `job:` | Job Spec (durable) | [templates/job-spec.md](../../templates/job-spec.md) |
| `serves:` (on an RFC shape) | Ship-coupled RFC | [templates/rfc.md](../../templates/rfc.md) |
| `serves:` in an `index.md` beside customers.md, design.md, plan.md… | RFC page set | [templates/rfc-pages/](../../templates/rfc-pages/index.md) |
| `backs:` | Design record backing an invariant | [templates/rfc.md](../../templates/rfc.md) |
| North Star / outcomes / job index | Product Spec | [templates/product-spec.md](../../templates/product-spec.md) |
| Situation / Pillars / Deferrals | Strategy | [templates/strategy.md](../../templates/strategy.md) |
| `date:` + `commit:` | Decision record | [templates/decision-record.md](../../templates/decision-record.md) |

Then load the grounding set: the **template** for the class, the **anchors**
(vision, principles, invariants), the **product spec** (for outcome slugs and
the job index), and any document this one points at (`serves:`, `backs:`, a
cited Job Spec or decision record). You cannot judge an up-anchor you have
not read.

## Step 1: Run the four checks

Work through all four for every document. Record each finding as it surfaces,
with `file:line`.

### 1. Template fidelity

Every section of the class template is present, in order, and **answered, not
occupied**. A heading with placeholder prose under it is a finding. Depth must
match the stakes (a Quick Win answers in a line; a high-stakes doc expands),
but the gates never disappear: a Job Spec with an empty `## Prove it`, a
missing silent failure in Good / bad, or no Abandon signal fails regardless
of stakes. An RFC with fewer
than the four named user-failure modes fails, and so does one with fewer than
two evidenced struggling moments, unless the page says so and asks whether to
go on: that is one `[RULING]`. A strategy with untagged
Situation claims or an empty Deferrals table fails.

**RFC page set:** review the markdown as the source, and read the pages as
one proposal. To judge how a diagram or a table reads, open the image files
and the rendered pages when you have them; when you don't, say so under "Not
checked". You need four things from the author: this skill, the page set,
the templates and checker it was written against, and the anchors it cites.
Ask for any that are missing. Run `node tools/rfc-pages/build.mjs --check <folder>`
first, from the root of the repo that holds `tools/rfc-pages/` (a product's
own skill may bundle a copy; use the one the author used). Every failure it
prints is a finding. A warning is a prompt: it is a
finding only when the author kept it without a reason a reader would accept.

Read every page to its end, Detail blocks included, before you write a
finding. Then make two passes that find most of what a second review would
otherwise find:

- **Page against page.** List each number, date, count, name and rule that
  appears on more than one page, and compare them. Two values for one thing
  is a finding, with both lines cited.
- **Count against rows.** Every count in a summary or a lede ("three
  rulings", "seven fixes") matches the rows beneath it.

Report everything you find in this one review. A second review of the same
pages should find only what changed.

Then check what a machine cannot:

- Each page can be read top-down and abandoned early: the summary box answers
  the page's question, each lede's bold sentence is a real conclusion (not a
  label), and the page reads clearly with every Detail block closed. Each
  fact has one home: tests on Plan, decisions on Decisions, sources on
  Evidence, screens on UI/UX. The Overview summarising a fact in a line, or a
  page citing its ID, is the design, not repetition. The finding is a row
  copied onto a second page, or two pages giving different values for the
  same thing.
- The Overview's "The problem" and Design's "How it works" each open with
  a diagram a cold reader can point at: the mechanism and the edge that
  changes, labelled arrows, one claim per caption, readable on a phone.
- The Overview works as the exec summary: someone who reads only that page
  can say, in a sentence each, the problem (who, when, what it costs), the
  job it serves (and that the project doesn't change the job), the MVP (who
  gets it, by when, what it leaves out, what must be true first), what
  follows (each phase, what it adds, and the bigger picture), and what needs
  deciding by whom and when. Detail repeated there instead of linked is a
  finding; so is a one-way door on Design with nothing holding it.
- The RFC says where it stops: "Beyond this RFC" lists what the vision holds
  that this RFC doesn't commit to, what it leaves ready, where each lives and
  what would start it. A vision item with a date or a phase number is a
  finding; saying once what an earlier version called it ("was Wave 4") is
  not. "Where it lives" is a link when the thing has a page, and its plain
  name when it doesn't. So is an RFC that contradicts its vision without
  saying so.
- Every phase is a stop point: it says what it delivers alone, how we know
  it's done, its build time, what it needs first and what stays manual or
  unsolved if we pause there. A phase that only makes sense once the next
  one ships is a finding. So is an Overview that never asks how far to
  commit now.
- A returning reader can tell what changed: the changelog has a row for the
  version in front of you, and marks changes to a decision, date or scope.
- Each acceptance criterion is one action a person can take and observe, with
  where to look. None names a table, flag or function. Every failure mode on
  Design has at least one row guarding it.
- Screens are proposals: each card has a smart default and a "worth
  challenging" line, and none prescribes a layout as a must.
- Look at every picture as well as its caption. Each product shot shows a
  real record with the real problem, the same one before and after, and
  says how it was made (live, or the working example run on that record's
  data). A sample record, a test account passed off as a customer, or a
  picture that contradicts the sentence it supports is a CHANGE. So is a
  "real example" heading over an illustrative case that isn't labelled, and
  a phone drawing whose proof tags differ from its desktop twin. "No picture
  yet", with the reason, is an honest answer.
- On a rewrite, ask for the old RFC and run
  `node tools/rfc-pages/inventory.mjs <old> <new>`. Anything readers used
  that is neither carried over nor named on the Changelog is a CHANGE. The
  tool matches words, so check a line before you report it.
- A recorded ruling says what was ruled and no more: a question it only
  half answers has a new open decision for the rest, and what isn't built or
  recorded yet is said.
- Every date on Plan names the gate that sets it. A date padded with build
  estimates is a finding.
- Every number on any page has a source ID on Evidence.
- The page set links its Job Spec and does not change the job. The When /
  want to / so they can line is quoted from the Job Spec word for word; a
  reworded story is a finding. An RFC may touch more than one Job Spec:
  `serves` names the one whose measure the MVP moves, and "The job" links
  the others. A phase that no Job Spec covers can be reviewed, not approved,
  when the gap is on Evidence and an open decision asks who writes the job.
  With no Job Spec (`serves: none yet`) the verdict is REQUEST_CHANGES, not
  BLOCK, when the gap is listed on Evidence and "What we need" asks who
  writes it. It cannot reach APPROVE until the Job Spec exists or the
  approver records accepting the gap. A `serves:` slug that points at nothing
  is still a BLOCK.
- A design that crosses an invariant, the Job Spec or a decision record is
  judged by whether the page says so. Stated openly, with an open decision,
  an owner role and a row in "What we need", it is a `[RULING]`: the author
  did the right thing and a person now has to choose. Name the ruling and
  who gives it. If the MVP itself crosses the line, say the ruling is due
  before the build starts. The page cannot reach APPROVE until the ruling
  is recorded. The same conflict left unsaid, or played down, is a BLOCK
  under up-anchor integrity: the page would be ratified with the line
  crossed and nobody asked.
- A decision cited from a draft that isn't ratified must be labelled a
  draft. Leaning on one as support for a claim is a finding.
- An estimate or a target is a number: it needs a row on Evidence saying who
  sized it, or that nobody has. A door the author assigned to an old decision
  is fine when the page says it is the author's reading.

Follow cited evidence to the specific answer. Flag broken or irrelevant
references. Keep the decision, prediction and required checks explicit in
the record that owns them. For a retrospective, check the prediction against
the approved revision.

### 2. Altitude

Each layer has a working altitude, and leakage is the most common defect:

- **Job Spec:** no feature names, flags, files, vendors, or technology nouns;
  no numbers, dates, account names, or ARR (those live in Job Links and the
  RFC). If any line would not survive a full rewrite of the feature, it is
  implementation and it leaks.
- **RFC:** the Solution Space describes an envelope (MUST / MUST NOT / free to
  vary), never a blueprint. Prescribed components, layouts, or data models are
  findings. In a page set, Design's "Spec" section and the UI/UX page's
  "What each system sees" hold contract facts on purpose (a field, a status,
  an endpoint a caller relies on): that is their home, not a leak.
- **A Research RFC:** early thinking that nobody approves. Review it for
  clarity: the problem, the job it ties to, how things work today, and each
  way forward marked as an option. `not set` for a size, a date or an owner
  is honest, not a finding, when "What we need" asks for it. A page that
  doesn't say nothing is locked in, or one that reads as decided, is.
- **Product Spec:** outcome altitude; runtime and architecture belong in docs/.
- **Strategy:** funds jobs, does not restate them; pillars link to Job Specs
  rather than re-describing them.

### 3. Groundedness

The anti-slop check. For **every** number, quote, evidence link, and named
source in the document, ask: *where did this come from?*

- Evidence links must resolve to something real. A link you cannot verify is
  flagged `unverifiable`, not assumed fine.
- Claims must carry their honest label: a Strategy claim is **evidenced**,
  **hypothesis**, or **to-validate**, and a stated Confidence score must match
  the evidence actually cited (Confidence 3 with one anecdote is a finding).
- A specific number with no source is presumed fabricated until traced.
  Fabrication is a **BLOCK**, not a REQUEST_CHANGES: a wrong document that
  reads as authoritative is worse than no document, because the whole fleet
  anchors to it.
- Honest gaps pass. `*(coverage gap: no runnable scenario yet)*` or a
  to-validate tag is the system working. The defect is confident invention,
  never admitted uncertainty.

### 4. Up-anchor integrity

The hierarchy only works if the pointers hold:

- `serves:` on a Job Spec names an outcome slug that **exists** in the Product
  Spec; `serves:` on an RFC names a real Job Spec; `backs:` names a real
  invariant.
- Named invariants exist in the invariants anchor, verbatim.
- Every active index entry links to a real Job Spec for exactly one outcome.
  Review new entries alongside their specs. Pending jobs are separate and may
  lack specs. An empty active index is valid before the first job.
- A change to a Job Spec's `job` / `outcome` / `stakes` lines, or a material
  STRATEGY.md change, cites its decision record. Those lines are
  diff-protected by the operating contract; a silent rewrite is a **BLOCK**.
  (Authoring-time review of a *new* doc skips this; it applies to changes. See
  [amend-durable-doc](../amend-durable-doc/SKILL.md).)

## Step 2: Return the verdict

One of three, using the operating contract's vocabulary:

- **APPROVE** -- every check passes. Say so plainly; do not invent findings to
  look thorough. A reviewer that always requests changes is as useless as one
  that always approves.
- **REQUEST_CHANGES** -- fixable defects, rulings a person must give, or
  both. Every finding cites `file:line`, names which of the four checks it
  fails, and says what passing looks like. Mark each one for who can clear
  it: `[CHANGE]` for the author, `[RULING]` for a person (name the role),
  so twenty findings don't read as one flat list.
- **BLOCK** -- the page cannot be trusted as written: fabricated evidence, a
  crossed invariant the page does not admit, a silent rewrite of
  diff-protected lines, or a doc pointing at anchors that do not exist. These
  are not polish items; the document must not be treated as ratified in any
  form until resolved.

BLOCK says the document misleads. An honest page that is waiting on people
is REQUEST_CHANGES, however large the rulings: a reader must be able to tell
"waiting on three rulings" from "made-up evidence" from the verdict line
alone. So the verdict line carries the counts.

Order findings most-severe first: blocks, then rulings, then changes. Iterate
with the author to APPROVE; do not let anything downstream (an RFC citing the
spec, a build citing the RFC) proceed on an unratified document. When the
author can't reach a person, the review ends at REQUEST_CHANGES with its
rulings listed; that is a complete review, not a failed one. Say what you
could not check (a link you couldn't open, a page you couldn't see rendered)
under "Not checked".

Count each thing once, so two reviews of one page give the same numbers:

- **A gap the page admits is one ruling, not one per page.** `serves: none
  yet`, an owner or approver that is "not set", and a decision the page says
  nobody has recorded are each one `[RULING]`, however many pages repeat it.
  An owner named with no source, and not marked as the author's reading, is
  a `[CHANGE]`: a guess is worse than a gap.
- **A crossed line splits in two.** When the page admits it crosses an
  invariant but offers no way out, adding the ways out is a `[CHANGE]` for
  the author; choosing between them is the `[RULING]`.
- **With no Job Spec, there is no job line to check.** Don't ask for a quote
  that can't exist. Check that the candidate job is named, linked to where it
  is listed, and asked for in "What we need".
- **A ruling's due point** is before the phase that crosses the line starts
  building, or before that code merges where it is already written. A page
  that sets it later is a `[CHANGE]`.
- **A second review looks for what is wrong, not what could be better.** If
  the first review's changes were made and nothing new is wrong, approve or
  list only the rulings still open.

## Output

```
Verdict: APPROVE | REQUEST_CHANGES | BLOCK
Waiting on: <n> ruling(s) from <roles> · <n> change(s) from the author · <n> block(s)

Findings (most severe first):
1. [BLOCK] <file>:<line> -- <check failed> -- <what is wrong> -- <what passing looks like>
2. [RULING] <file>:<line> -- <the choice> -- <the role who makes it>
3. [CHANGE] <file>:<line> -- ...

Not checked: <links you could not open, pages you could not see rendered>

Checked: template fidelity ✓/✗ · altitude ✓/✗ · groundedness ✓/✗ · up-anchor ✓/✗
Grounding set read: <the template, anchors, and pointed-at docs you actually read>
```

The `Grounding set read` line is not decoration: a reviewer that did not read
the up-anchors could not have checked them, and saying what you read keeps
you honest about what you verified versus assumed.

## The self-teaching check (dogfood this skill)

Seed a known-good document with five defects (a fabricated evidence link, a
missing silent failure, an implementation noun in a Job Spec, a `serves:`
slug that resolves nowhere, an untagged strategy claim) and hand a fresh agent
only this skill and the grounding set. It passes if it finds all five with
citations, and separately APPROVES the unseeded original without inventing
false blockers. Both halves matter: recall without precision is noise.

## Related

- [AGENTS.md](../../AGENTS.md) -- the operating contract and reviewer checklist this skill implements for documents
- [create-job-spec](../create-job-spec/SKILL.md) -- authors the Job Specs this skill gates
- [create-rfc](../create-rfc/SKILL.md) -- authors the RFCs this skill gates
- [amend-durable-doc](../amend-durable-doc/SKILL.md) -- the edit-time guard for diff-protected lines
- [uat-ux-debug](../uat-ux-debug/SKILL.md) -- reviews shipped *behaviour* against the docs; this skill reviews the docs themselves
