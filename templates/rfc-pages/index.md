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
tracker: "{{Epic ID}}"
tracker_link: "{{link to the epic}}"
---

# Overview

<!-- The Overview is the page most people read. Answer: what changes for the customer,
     what are we asking for, when do customers get something, which job does it serve. -->

## Summary

{{Problem: what goes wrong today, in two sentences.}} {{Fix: what changes, in one sentence.}}

| Tile | Answer | Detail |
|---|---|---|
| When we start | {{A date, or "TBD against other priorities"}} | {{What has to be true first.}} |
| What customers get | {{The first thing they can use}} | {{When, and for whom.}} |
| What it takes | {{Size of the working example}} | {{Indicative. Engineering may keep, change or replace any part.}} |
| How we hold the risk | {{Flag, preview, rollback}} | {{The one risk that matters most and how it's contained.}} |

## The problem in one real example

{{One real case: who, what they were trying to do, where it broke, what it cost. Cite the source on Evidence.}}

## What changes, by person

| Person | Today | After |
|---|---|---|
| {{Role}} | {{What they do now, including the workaround}} | {{What they do after}} |
| {{Role}} | {{…}} | {{…}} |

## Acceptance criteria

<!-- The contract with engineering and the outcome UAT. Each row is one test a person runs on a
     test account and records as pass or fail. Outcomes, not implementation. 8 to 12 rows.
     One row must say "Nothing changes" for people outside the change (the checker looks for
     that phrase). Name the failure a row guards against in Sees this: "guards: silent: …". -->

| # | Who | Does this | Sees this | Where to look | Ships |
|---|---|---|---|---|---|
| A1 | {{Role, set up the way the test needs}} | {{One action}} | {{What they observe, including what must not happen. guards: silent: …}} | {{Screen, notification or external system}} | {{Week or phase}} |
| A2 | {{Someone outside the change}} | {{Uses the product as usual}} | Nothing changes | {{Where}} | {{Week}} |

## Timeline

| Timeline | Before | Week 1 | Week 2 | Week 3 | After |
|---|---|---|---|---|---|
| {{Core, behind a flag}} | | build | build | | |
| {{Screens}} | | | build | build | |
| {{First account}} | | | | preview | |
| {{Everyone}} | | | | | live |

{{The obvious timing question, answered plainly, and the condition that would make it slip.}}

## What happens next

1. **Design review with engineering.** {{Who, when, what's decided.}}
2. **Confirm approach and size.** {{…}}
3. **Confirm the start.** {{…}}
4. **Build the core behind a flag.** {{…}}
5. **Product runs the acceptance criteria.** {{…}}
6. **Switch on progressively.** {{…}}

## Read next, by role

- **Engineering:** [Design](design.md), then [Plan](plan.md).
- **Design:** [Screens](screens.md), then [Customers](customers.md).
- **Leadership:** [Decisions](decisions.md).
- **Anyone checking a number:** [Evidence](evidence.md).
