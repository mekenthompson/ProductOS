---
title: Design
---

# Design

<!-- How does it work, and what should we challenge? Leave the how open where the solution space
     allows it. Budget: about 1,800 words on the surface (tables counted, Detail closed); specs, field lists and
     code paths go in Detail blocks. Every section opens with its takeaway in bold. -->

> [!SUMMARY]
> **This page answers:** how it works, and what we'd most like challenged.
> **Read this if you're:** in design or engineering.
> **Details Overview steps 3 and 4:** the MVP and what follows.
>
> - {{How it works, in one line}} ([How it works](#how-it-works-today-and-proposed))
> - {{The decision we're least sure of}} ([Decisions to challenge](#decisions-to-challenge))
> - {{The silent failure, and how we'd see it}} ([How it fails](#how-it-fails-for-the-user))
> - {{The top risk, and how it's held}} ([Risks](#risks))

## How it works, today and proposed

**{{The takeaway, e.g. "One view reads every site's availability; nothing is copied."}}** How each part works now, checked in the code, and how it would work.

<!-- Open with the system pair: the parts the change touches and what flows between them, today,
     then the same parts in the same places with each change highlighted. Leave a blank line between
     two wide pictures so each gets the full width:
     ![The system today](system-today.svg "1. Today. The one claim it makes.")

     ![The system proposed](system-proposed.svg "2. Proposed. The one claim it makes.")
     Across a team's RFCs, draw the same set in the same order and look, so a reader who has seen
     one can read the next: the system today, the system proposed (same parts, same places), the
     journey today and proposed (one person, one real record: what they do, what the screen
     shows, what runs behind it), what we store, and the states a record moves through. Leave one
     out only when the RFC has nothing to show for it, and say so. `tools/rfc-pages/diagram-set/kit.py`
     draws all five; Tempo's `diagrams.py` is a worked set. -->

| Part | Today | Proposed |
|---|---|---|
| {{Area}} | {{How it works now, checked in code}} | {{How it would work}} |

> [!DETAIL] Detail: the solution space
> **The solution must:**
> - {{…}}
>
> **The solution must not:**
> - {{…}}
>
> **Free to vary (design and engineering choose):**
> - {{…}}

## Decisions to challenge

**{{The takeaway, e.g. "Three choices; one is hard to reverse."}}** The choices we made, the alternatives, and whether each can be undone cheaply.

| Decision | Door | Why | The alternative we considered |
|---|---|---|---|
| {{…}} | [one-way] or [two-way] | {{…}} | {{…}} |

## How it fails for the user

**{{The takeaway, e.g. "The dangerous failure is silent: a slot that looks free and isn't."}}** Each kind of failure, what the person sees, and how we'd know.

| Failure | What the person experiences | Suspected cause | How we detect it |
|---|---|---|---|
| Hard | {{It doesn't work at all}} | {{…}} | {{Alert, error rate}} |
| Soft | {{It works but the job isn't done}} | {{…}} | {{…}} |
| Silent | {{It looks right and is wrong}} | {{…}} | {{…}} |
| Adoption | {{People don't use it}} | {{…}} | {{…}} |

**Stop or pivot:** {{the trigger, and when we'd check it}}.

## Lines we hold

**{{The takeaway, e.g. "Two lines from the anchors; both hold."}}** The principles and invariants this design must not break, each as a yes/no check.

| Principle or invariant | The yes/no check |
|---|---|
| {{From the anchors}} | {{One question with a yes or no answer}} |

## Risks

**{{The takeaway, e.g. "One load-bearing bet; we'd know within 90 days."}}** The bets the design rests on, and the risks that matter most.

**[LB]** {{Load-bearing assumption. What would disprove it within 90 days.}}

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| {{…}} | {{Low, Med, High}} | {{Low, Med, High}} | {{…}} |

> [!DETAIL] Detail: supporting assumptions and lower risks
> **[S]** {{Supporting assumption.}}

## Spec

**{{The takeaway, e.g. "One new table, one new endpoint, no new service."}}** What changes in the system, in summary. The field-level spec sits in the Detail block.

- **{{Change}}:** {{one line}}.

> [!DETAIL] Detail: the field-by-field spec
> {{Tables, fields, endpoints, events and the code paths they touch.}}

## What we deliberately don't build

**{{The takeaway, e.g. "No editing from the view; it stays read-and-book."}}** Out of scope, even if asked, and why.

- {{…}}
