---
title: Plan
---

# Plan

## Acceptance criteria

<!-- The contract with engineering and the outcome UAT. Each row is one test a person runs on a
     test account and records as pass or fail. Outcomes, not implementation. 8 to 12 rows.
     One row must say "Nothing changes" for people outside the change (the checker looks for
     that phrase). Name the failure a row guards against in Sees this: "guards: silent: …". -->

| # | Who | Does this | Sees this | Where to look | Ships |
|---|---|---|---|---|---|
| A1 | {{Role, set up the way the test needs}} | {{One action}} | {{What they observe, including what must not happen. guards: silent: …}} | {{Screen, notification or external system}} | {{Week or phase}} |
| A2 | {{Someone outside the change}} | {{Uses the product as usual}} | Nothing changes | {{Where}} | {{Week}} |

## Build weeks

| Timeline | Week 1 | Week 2 | Week 3 | Week 4 |
|---|---|---|---|---|
| {{Slice}} | build | build | | |

Build bars merge with the flag off. Nothing reaches customers until a phase below starts.

## What customers see

| Phase | Audience | Flag state | Commitments | Exit criteria | Rollback |
|---|---|---|---|---|---|
| Private preview | {{First account}} | {{On for them}} | {{Preview label, no guarantee}} | {{…}} | {{Flag off}} |
| Public preview | {{Opted-in accounts}} | {{On for opted-in}} | {{…}} | {{…}} | {{…}} |
| GA | {{Everyone}} | {{On by default}} | {{…}} | {{…}} | {{…}} |

## Launch Readiness Check

Each phase starts only when every line is a yes:

- [ ] The customer path is walked through the acceptance criteria
- [ ] Tests are green
- [ ] The kill switch is tested
- [ ] The measures are live
- [ ] A monitoring owner is named
- [ ] Support and Sales are ready
- [ ] The approval is recorded

## What sets each date

<!-- With a working example built by agents, writing code rarely sets the date. Name the gate. -->

| Date | The gate that sets it |
|---|---|
| {{Week or date}} | {{Design review, code review, data check, pilot weeks, notice period, another launch}} |

## The working example

{{Branches, sizes (indicative), what was checked. Engineering may keep, change or replace any part.}}

## What could move the dates

- {{…}}
