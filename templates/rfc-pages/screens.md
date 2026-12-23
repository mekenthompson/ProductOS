---
title: Screens
---

# Screens

<!-- What will people, and other systems, see? One card per screen, then what each system sees.
     A card's surface is its pictures and three rows (job it does, today, proposed), about 80
     words; fold the smart default, interaction guidance and "worth challenging" line into one
     Detail block per card, and gather what design should push back on in one short list on the
     surface. Budget: about 2,000 words on the surface (tables counted, Detail closed). -->

> [!SUMMARY]
> **This page answers:** what each person and each system will see, and where design should push back.
> **Read this if you're:** in design or product.
> **Details Overview steps 3 and 4:** the MVP and what follows.
>
> - {{The screen that carries the job}} ([its card](#how-to-read-these-screens))
> - {{The smart default that matters most}}
> - {{Where we're least sure}}

## How to read these screens

**{{The takeaway, e.g. "Three screens; one is new, two gain a state."}}** These are proposals for design to test and challenge. Design owns the final layout and interaction; the [acceptance criteria](plan.md#acceptance-criteria) are what must hold.

| Screen | Status | Job it serves |
|---|---|---|
| {{Screen name}} | {{proposed, working example, mock-up, live}} | {{…}} |

### [proposed] {{Screen name}}

<!-- Show a real record that has the problem, the same one before and after. An image on its own
     line becomes a figure; two on consecutive lines sit side by side:
     ![What the live screen shows](before.png "1. Live product, date: what to notice")
     ![What the working example shows](after.png "2. Working example on the same record: what to notice") -->
{{The before and after pictures. When a real one can't be made yet, write "No picture yet" and what it would take.}}

| | |
|---|---|
| Job it does | {{The part of the job this screen serves}} |
| Today | {{What the person does now}} |
| Proposed | {{What changes}} |
| Smart default | {{What's pre-set so most people never change it}} |
| Interaction guidance | {{How it should behave, not how it must look}} |
| Worth challenging | {{Where we're least sure}} |

## What each system sees

**{{The takeaway, e.g. "API callers see nothing new unless they ask for it."}}** What changes for anything that isn't a person: API fields and payloads, webhooks, agent tools, integrations. Say plainly when nothing changes.

| System | Asks | Gets back |
|---|---|---|
| {{An existing API caller}} | {{The same request as today}} | {{The same response as today}} |
| {{A caller who opts in}} | {{…}} | {{…}} |

