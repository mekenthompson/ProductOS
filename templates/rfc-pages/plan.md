---
title: Plan
---

# Plan

<!-- What ships when, and how do we know it works? Budget: about 2,000 words on the surface
     (tables counted, Detail closed). PR lists, slice specs and earlier sizing go in Detail blocks. Every section
     opens with its takeaway in bold. -->

> [!SUMMARY]
> **This page answers:** what ships when, how we'll know it works, and what could move the dates.
> **Read this if you're:** in engineering, delivery or customer success.
> **Details Overview steps 3 and 4:** the MVP and what follows.
>
> - {{When it starts and when customers see it}} ([Phases and dates](#phases-and-dates))
> - {{Where we can stop, and what each phase needs first}} ([Phases on their own](#phases-on-their-own))
> - {{The test that matters most}} ([Acceptance criteria](#acceptance-criteria))
> - {{Who sees it first, and the rollback}} ([What customers see](#what-customers-see))
> - {{The biggest thing that could move the dates}} ([What could move the dates](#what-could-move-the-dates))

## Phases and dates

**{{The takeaway, e.g. "Three build weeks behind a flag, then the first account."}}** Build bars merge with the flag off. Nothing reaches customers until a phase in [What customers see](#what-customers-see) starts.

| Timeline | Week 1 | Week 2 | Week 3 | Week 4 |
|---|---|---|---|---|
| {{Slice}} | build | build | | |

<!-- With a working example built by agents, writing code rarely sets the date. Name the gate. -->

| Date | The gate that sets it |
|---|---|
| {{Week or date}} | {{Design review, code review, data check, pilot weeks, notice period, another launch}} |

## Phases on their own

<!-- Capacity is shared with other projects, so a phase may be followed by a pause. Write each
     phase as a delivery that finishes by itself. Build time is effort, not calendar weeks. Say
     which phases could run in a different order, and whether that is confirmed. -->

**{{The takeaway, e.g. "Each phase finishes on its own; phase 3 can run before phase 2."}}** One card per phase: what it delivers alone, how we know it's done, what it needs first, and what stays unsolved if we pause after it.

| Phase | Build time | Delivers | Done when | Needs first | If we pause here |
|---|---|---|---|---|---|
| MVP | {{About 3 weeks, two engineers}} | {{What the first account can do}} | {{Tests A1–A6 pass, and the gate}} | {{The decision that blocks the start}} | {{What stays manual, and for whom}} |
| {{Phase 2}} | {{About 1 week}} | {{…}} | {{Tests A7–A9}} | {{The MVP}} | {{…}} |

{{If another project comes first: what is safe to leave, and what goes stale if we wait.}}

## Acceptance criteria

**{{The takeaway, e.g. "Ten tests a person runs on a test account; one checks nothing changes for everyone else."}}** The outcome UAT and the contract with engineering.

<!-- Each row is one test a person runs on a test account and records as pass or fail. Outcomes,
     not implementation. 8 to 12 rows for a new plan; a rewrite keeps the tests it inherits,
     with the MVP's on the surface and each later phase's in a Detail block. A row starts
     with its ID (A1, A2…), which other pages cite. One row must say "Nothing changes" for people outside the
     change (the checker looks for that phrase). Name the failure a row guards against in Sees
     this: "guards: silent: …". -->

| # | Who | Does this | Sees this | Where to look | Ships |
|---|---|---|---|---|---|
| A1 | {{Role, set up the way the test needs}} | {{One action}} | {{What they observe, including what must not happen. guards: silent: …}} | {{Screen, notification or external system}} | {{Week or phase}} |
| A2 | {{Someone outside the change}} | {{Uses the product as usual}} | Nothing changes | {{Where}} | {{Week}} |

## What customers see

**{{The takeaway, e.g. "Five accounts first, rollback the same day."}}** Who sees it at each phase, what we promise, and how we roll back.

| Phase | Audience | Flag state | Commitments | Exit criteria | Rollback |
|---|---|---|---|---|---|
| Private preview | {{First account}} | {{On for them}} | {{Preview label, no guarantee}} | {{…}} | {{Flag off}} |
| Public preview | {{Opted-in accounts}} | {{On for opted-in}} | {{…}} | {{…}} | {{…}} |
| GA | {{Everyone}} | {{On by default}} | {{…}} | {{…}} | {{…}} |

> [!DETAIL] Detail: Launch Readiness Check
> Each phase starts only when every line is a yes:
>
> - [ ] The customer path is walked through the acceptance criteria
> - [ ] Tests are green
> - [ ] The kill switch is tested
> - [ ] The measures are live
> - [ ] A monitoring owner is named
> - [ ] Support and Sales are ready
> - [ ] The approval is recorded

## The working example

**{{The takeaway, e.g. "Four branches, about 2,000 lines; engineering may keep, change or replace any part."}}** What's already built, how big it is (indicative), and what was checked.

{{Branches and sizes in a sentence or two.}} Each screen is mapped to its code on [Working example](example.md), with what engineering should challenge.

> [!DETAIL] Detail: branches, sizes and what was checked
> {{One row per branch: what it holds, size, tests, review findings.}}

## What could move the dates

**{{The takeaway, e.g. "Only the data check could move the start."}}** What would make a date slip, and what we'd do.

- {{…}}
