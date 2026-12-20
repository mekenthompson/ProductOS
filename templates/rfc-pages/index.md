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

<!-- The exec summary. Most people read only this page, so condense the whole RFC here and link
     out for detail. Aim for a two-minute read: short sentences, tables and cards over prose.
     It answers: what changes for people and why, what changes underneath, what we need decided,
     which choices are hard to reverse, and where each reader confirms the detail. -->

## Summary

{{Problem: what goes wrong today, in two sentences.}} {{Fix: what changes, in one sentence.}}

| Tile | Answer | Detail |
|---|---|---|
| When we start | {{A date, or "TBD against other priorities"}} | {{What has to be true first.}} |
| What customers get | {{The first thing they can use}} | {{When, and for whom.}} |
| What it takes | {{Size of the working example}} | {{Indicative. Engineering may keep, change or replace any part.}} |
| How we hold the risk | {{Flag, preview, rollback}} | {{The one risk that matters most and how it's contained.}} |

## The job this serves

<!-- New readers start here. The job and the vision outlast this project: the RFC is one project
     that helps people do the job better, or removes what blocks them. It never changes the job. -->

> **When** {{situation}}, **they want to** {{motivation}}, **so they can** {{outcome}}.

- **The job:** {{a link to the Job Spec it serves}}.
- **The vision it moves:** {{the product outcome, and the measure today and where it's heading}}.
- **How this project moves it:** {{one line}}.
- **What it doesn't change:** the job. This project {{removes a blocker, or does the job better}}.

## Today and after

<!-- The user flow, step by step, for the main person. Use the real example from Customers.
     A step whose Today and After differ is highlighted, so the change is visible at a glance.
     The last row, "Result", is each side's outcome. Add a Stat table for the simplification. -->

| Flow | Today | After |
|---|---|---|
| {{Step, e.g. Starts the job}} | {{What happens today}} | {{What happens after}} |
| {{Step}} | {{Where it breaks today}} | {{What replaces it}} |
| {{Step}} | {{…}} | {{…}} |
| Result | {{The outcome today, with the real cost}} | {{The outcome after}} |

| Stat | Meaning |
|---|---|
| {{Before → after, e.g. 5 calls → 0}} | {{What it measures}} |

## What each step unlocks

<!-- Factual, from evidence on Evidence: which customers or opportunities each step unblocks,
     and what they asked for. Requests are evidence, not the design. Say "not stated" where
     there's no evidence, and which steps reach customers and which stay internal. -->

| Step and when | What ships | Who it unlocks | Evidence | What's at stake |
|---|---|---|---|---|
| {{Week 1, internal}} | {{Core, flag off}} | {{Nobody yet: staff test it}} | | |
| {{First account}} | {{…}} | {{Named account, and the need it meets}} | {{S2: call, ticket}} | {{Revenue or deal, or "not stated"}} |

## What changes, by person

| Person | Today | After |
|---|---|---|
| {{Role}} | {{What they do now, including the workaround}} | {{The outcome they get}} |
| {{Someone outside the change}} | {{…}} | Nothing changes |

## What changes underneath

<!-- The technical changes that matter to a reader outside engineering, in plain words. -->

- **{{Change}}:** {{what it does, in one line}}.
- **{{Change}}:** {{…}}.

**What doesn't change:** {{the systems, data or contracts left alone}}. [The design](design.md)

## Decisions we need

<!-- Only the decisions that block the start or a phase. The full log is on Decisions. -->

| Decision | Our recommendation | Owner | Due |
|---|---|---|---|
| {{What needs deciding}} | {{…}} | {{Role}} | {{Date}} |

[All decisions](decisions.md)

## Doors and risks

<!-- One-way doors are choices that are hard to reverse once customers or data depend on them:
     a data model, an API contract, a price or promise customers see. Two-way doors can be
     undone cheaply: flags, labels, layout. Say how each one-way door is held. -->

| Door | The choice | Why | How we hold it |
|---|---|---|---|
| [one-way] | {{A choice that is hard to reverse}} | {{What depends on it once it ships}} | {{Shadow run, version, gate, rollback plan}} |
| [two-way] | {{A reversible choice}} | {{Why it's cheap to undo}} | {{Flag}} |

**Top risks:** {{risk}}, held by {{mitigation}}. {{risk}}, held by {{mitigation}}. [Risks and failure modes](design.md#bets-and-risks)

## Check it by role

| Role | Confirm | Where |
|---|---|---|
| Engineering | {{The design, the risks and the size}} | [Design](design.md), [acceptance criteria](plan.md#acceptance-criteria) |
| Design | {{The screens, states and smart defaults}} | [Screens](screens.md) |
| Sales and support | {{What customers see, when, and what to promise}} | [What customers see](plan.md#what-customers-see), [Customers](customers.md) |
| Leadership | {{The decisions and the dates}} | [Decisions](decisions.md), [Plan](plan.md) |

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
