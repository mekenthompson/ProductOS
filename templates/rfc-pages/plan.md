---
title: Plan
---

# Plan

<!-- What ships when, and how do we know it works? Budget: about 1,200 words outside tables and
     Detail blocks. PR lists, slice specs and earlier sizing go in Detail blocks. Every section
     opens with its takeaway in bold. -->

> [!SUMMARY]
> **This page answers:** what ships when, how we'll know it works, and what could move the dates.
> **Read this if you're:** in engineering, delivery or customer success.
>
> - {{When it starts and when customers see it}} ([Phases and dates](#phases-and-dates))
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

## Acceptance criteria

**{{The takeaway, e.g. "Ten tests a person runs on a test account; one checks nothing changes for everyone else."}}** The outcome UAT and the contract with engineering.

<!-- Each row is one test a person runs on a test account and records as pass or fail. Outcomes,
     not implementation. 8 to 12 rows. One row must say "Nothing changes" for people outside the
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

{{Branches and sizes in a sentence or two.}}

> [!DETAIL] Detail: branches, PRs and what was checked
> {{One row per branch or PR: what it holds, size, tests, review findings.}}

## What could move the dates

**{{The takeaway, e.g. "Only the data check could move the start."}}** What would make a date slip, and what we'd do.

- {{…}}
