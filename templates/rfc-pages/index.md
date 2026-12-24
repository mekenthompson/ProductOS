---
title: "{{RFC title: the change, in a few words}}"
headline: "{{One sentence on what changes for the customer, not what we build}}"
status: Draft
owner: "{{Role, e.g. PM, Scheduling}}"
approver: "{{Role, e.g. Head of Product}}"
approval_date: ""
advances: "{{vision-outcome-slug}}"
serves: "{{job-spec-slug}}"
serves_link: "{{link to the Job Spec}}"
tracker: "{{The project or parent issue's ID}}"
tracker_link: "{{link to it}}"
---

# Overview

<!-- Status runs Research, Draft, In review, Approved. Research is early thinking that people
     can already open: nothing is defined, approved, sized or scheduled. A Research set puts a
     "> [!IMPORTANT]" callout on every page that says nothing is locked in (the checker asks for
     it), marks each way forward as an option, and writes "not set" for a size or date nobody has given. -->

<!-- The exec summary. Most people read only this page: a two-minute read that condenses the
     whole RFC and links out for detail. Settle five things in plain sentences before you write
     it: the problem (who, when, what it costs), the job, the MVP, what follows it, and what we
     need. Every section opens with its takeaway in bold. Restate facts here only as one line
     with a link to their home page. Budget: about 1,000 words on the surface, tables included,
     Detail blocks closed, Go deeper not counted. Keep every table cell to one line. If you run
     over, cut clauses in cells first, then fold Beyond this RFC rows (and, last, the "How we
     hold the risk" tile, which Design repeats). Never fold the diagrams,
     the Stat tiles, the MVP tiles or the timeline. -->

> [!SUMMARY]
> **This page answers:** what problem we're solving and for whom, what ships first, where we can stop, and what you need to decide.
> **Read this if you're:** anyone new to the project, and every approver.
>
> - {{The problem: who has it, when, and what it costs}} ([The problem](#the-problem))
> - {{The MVP: who gets it, by when, and what it leaves out}} ([The MVP](#the-mvp))
> - {{What each later phase adds, and where we can stop}} ([After the MVP](#after-the-mvp))
> - {{The decision that blocks the start}} ([What we need](#what-we-need))

<!-- Say on the front page what the working example is for. With none yet, title the callout
     "No working example yet" and say so in its first sentence. -->
> [!TIP] A working example, not the build
> **This RFC comes with a working example on our production codebases.** {{How many screens on [UI/UX](screens.md) run on real branches, in which repos}}, so product and design can settle how it looks, reads and behaves in the real product. It's a worked example, not the build: engineering reviews it, then keeps, changes or replaces any part. [Working example](example.md)

## The problem

<!-- One real example, with its real cost: who has the problem, when, and what goes wrong.
     Open with a diagram drawn for this problem, today beside after: two SVG files beside this
     page, one per panel, drawn top to bottom so they read on a phone. Tag every box with how
     you know it (the list is at the top of diagram.mjs). When the mechanism reads
     top to bottom, list the boxes in diagrams.json and run tools/rfc-pages/diagram.mjs; when
     the problem has another shape, draw that shape by hand to the same width and tags.
     ![Today: …](flow-today.svg "Today: the one claim this panel makes.")
     ![After: …](flow-after.svg "After: the one claim this panel makes.")
     Then the same example step by step. A step whose Today and After differ is highlighted. -->

**{{The takeaway: who, when and the cost, e.g. "A scheduler makes three calls to fill one shift, and still double-books."}}** {{The real example in two sentences. Link its home on [Customers](customers.md#the-problem-in-one-real-example).}}

| Flow | Today | After |
|---|---|---|
| {{Step, e.g. Starts the job}} | {{What happens today}} | {{What happens after}} |
| {{Step}} | {{Where it breaks today}} | {{What replaces it}} |
| Result | {{The outcome today, with the real cost}} | {{The outcome after}} |

| Stat | Meaning |
|---|---|
| {{Before → after, e.g. 3 calls → 0}} | {{What it measures}} |

## The job

<!-- With no Job Spec yet, quote nothing: name the candidate job and where it is listed.
     The job and the vision outlast this project. The RFC helps people do the job better, or
     removes what blocks them. It never changes the job. Quote the Job Spec's own When / want
     to / so they can line word for word, then say which part this RFC serves. If the RFC
     touches other Job Specs, link each with the part it serves. -->

**{{The takeaway, e.g. "Schedulers still fill shifts; this removes the phoning around."}}**

> **When** {{situation}}, **they want to** {{motivation}}, **so they can** {{outcome}}.

- **The job:** {{a link to the Job Spec it serves, and the part of it this RFC serves}}.
- **The vision it moves:** {{the product outcome, the measure today and where it's heading}}.
- **What blocks it today:** {{one line}}.

## The MVP

<!-- The least we ship that solves the problem for the first people who have it. Say what is
     left out as plainly as what is in. -->

**{{The takeaway, e.g. "Five accounts book from one view in week 3."}}** {{One sentence on why this is the smallest useful step.}}

| Tile | Answer | Detail |
|---|---|---|
| Who gets it, and when | {{The first account or group, and the date or gate}} | {{The need it meets, with the evidence ID.}} |
| What is in | {{The changes and screens, counted}} | {{One line. Link [Plan](plan.md) or [MVP](mvp.md).}} |
| What is left out | {{What they still do by hand}} | {{The phase that picks it up.}} |
| What must be true first | {{The decision or dependency}} | {{Owner and date.}} |
| What it takes | {{Build time and people}} | {{Indicative. Engineering may keep, change or replace any part.}} |
| How we hold the risk | {{Flag, preview, rollback}} | {{The one risk that matters most. Link [Design](design.md#risks).}} |

> [!DETAIL] Detail: what changes for each person
> | Person | Today | After the MVP |
> |---|---|---|
> | {{Role}} | {{What they do now, including the workaround}} | {{The outcome they get}} |
> | {{Someone outside the change}} | {{…}} | Nothing changes |

## After the MVP

<!-- The timeline first, straight through. Then the same phases as stop points: capacity is
     shared with other projects, so say what each phase delivers on its own and what stays
     unsolved if we pause after it. Sizes are build time, not calendar weeks. Name the other
     products each phase reaches. Timeline cells: build, preview, live, wait for time spent
     waiting on someone outside the team, and gate for the decision that releases the next
     phase. Seven time columns at most: group weeks. A phase nobody has sized says "not sized". -->

**{{The takeaway, e.g. "Three phases, about six weeks of build, and we can stop after any of them."}}** The plan straight through, then where we can stop.

| Timeline | {{Weeks 1–3}} | {{Week 4}} | {{Weeks 5–6}} | Later |
|---|---|---|---|---|
| MVP | build | | | |
| {{Phase 2}} | | build | | |
| {{Phase 3}} | | | build | |

| Stop after | Who can use it | Build time | Still manual or unsolved if we stop here |
|---|---|---|---|
| MVP | {{The first account}} | {{About 3 weeks, two engineers}} | {{What everyone else still does}} |
| {{Phase 2}} | {{…}} | {{About 1 more week (4 in total)}} | {{…}} |
| {{Phase 3}} | {{…}} | {{About 2 more weeks (6 in total)}} | {{Nothing in this project's scope}} |

**How the phases reach other products:** {{one or two sentences}}. [The phases on their own](plan.md#phases-on-their-own)

## Beyond this RFC

**{{This RFC stops at phase N. It commits to delivery; the product vision sets direction and carries no dates.}}** {{One sentence naming the vision, and the frame both pictures share.}}

<!-- Two pictures on the same frame, side by side. They sit in this comment because the files don't
     exist until you draw them; move both lines out when they do:
     ![This RFC, drawn on the product's own frame: its stages or jobs](rfc-stops.svg "This RFC. Everything here has a phase, a test and a stop point.")
     ![The vision on the same frame](vision-goes.svg "The vision. Nothing here has a date, a size or an RFC yet.") -->
{{The two pictures: this RFC, then the vision, on the same frame.}}

| Beyond this RFC | What this RFC leaves ready | Where it lives | What would start its RFC |
|---|---|---|---|
| {{What the vision holds that this RFC does not commit to}} | {{The piece this RFC builds that it starts from}} | {{The vision, Job Spec or decision record, linked}} | {{The evidence that would earn it an RFC}} |

{{Where the RFC and the vision disagree, say so in one line and cite the open decision that holds both sides.}}

## What we need

<!-- Only what blocks the start or a phase, each with an owner. Always ask how far to commit
     now, unless the RFC has one phase. The full log is on Decisions. -->

**{{The takeaway, e.g. "Two decisions by 19 February, and one blocks the start."}}**

| We need | Our recommendation | Owner | Due |
|---|---|---|---|
| {{The decision that blocks the start}} | {{…}} | {{Role}} | {{Date}} |
| How far we commit now: the MVP only, or further | {{e.g. The MVP now; decide the rest when the pilot weeks are in}} | {{Role}} | {{Date}} |

[All decisions](decisions.md)

## Go deeper

**One page per question.** Each page opens with its own summary, so read only what you need.

| Page | What it answers | Read it if you're |
|---|---|---|
| [Customers](customers.md) | Who has this problem, and how do we know? | Product, sales, customer success |
| [MVP](mvp.md) | What does the first account need, and what is the least that meets it? | Sales, customer success |
| [Design](design.md) | How does it work, and what should we challenge? | Engineering, design |
| [UI/UX](screens.md) | What will people see? | Design, product |
| [Working example](example.md) | Which code sits behind each screen, and what can engineering replace? | Engineering |
| [Plan](plan.md) | What ships when, and how do we know it works? | Engineering, delivery |
| [Decisions](decisions.md) | What's decided, and what's open? | Approvers |
| [Evidence](evidence.md) | Where does each claim come from? | Anyone checking a claim |
| [References](references.md) | What does this build on, and where is it? | Anyone after the earlier plan, the research, a ticket or the code |
| [Changelog](changelog.md) | What changed since I last read this? | Anyone coming back |

**The reference is the code:** {{the working example's working branches, listed on [Working example](example.md), and this RFC's markdown}}.
