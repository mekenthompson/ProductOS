---
title: Customers
---

# Customers

> [!SUMMARY]
> **This page answers:** who has this problem, how we know, and what they need.
> **Read this if you're:** in product, sales, customer success or design.
> **Details Overview steps 1 and 2:** the problem and the job.
>
> - A scheduler phones three sites to fill one shift, then collides with a local booking ([The problem](#the-problem-in-one-real-example))
> - Three accounts asked; FitClub and BrightSmile call it a must-have ([Who asked](#who-asked-and-how-strongly))
> - $120,000 and $60,000 ARR at stake, plus $35,000 potential ([How many](#how-many-and-whats-at-stake))
> - Schedulers need to see who is free in one place and book without chasing people ([What customers need](#what-customers-need))

## The problem in one real example

**A scheduler phones three sites to fill one shift, then double-books it.** One real case: who, what she was trying to do, where it broke, and what it cost.

A scheduler at a five-location operator needs to fill a Saturday shift that any of three sites could cover. Tempo shows one site at a time. She phones each site manager and builds a free-slot list in a spreadsheet. An hour later she books from it. The manager at one site had already placed that person locally, so the booking collides. She phones again to confirm, which is the call the view was meant to remove. This pattern came up in five discovery interviews at FitClub and BrightSmile (S1). "Can't see across locations" contacts are up 40% over two quarters (S2).

## Who asked, and how strongly

**Three accounts asked; two call it a must-have.** Requests are evidence, not the design. We build for the schedulers in the 3+ location majority, and treat named asks as validation.

| Customer | Role | Date | Source | Strength | What they asked for |
|---|---|---|---|---|---|
| FitClub | Scheduler, and the ops lead who owns the renewal | Q4 2025 | Discovery interview, renewal call (S1, S3) | Must-have | One place to see free staff across sites. Gridline came up in their renewal. |
| BrightSmile | Scheduler | Q4 2025 | Discovery interview (S1) | Must-have | The same view, with integration depth that matches Gridline. |
| CityCare | Prospect | 2026 | Sales discovery (S4) | Nice to have | Cross-location view once their third site opens. |

## How many, and what's at stake

**Two accounts put $120,000 and $60,000 ARR at stake, and a third adds $35,000 potential.** The size of the problem, with sources.

| Measure | Number | Source |
|---|---|---|
| Accounts in the Job Links snapshot | 3 (FitClub, BrightSmile, CityCare) | S4 |
| Feedback tickets on the job | 24 (FitClub), 11 (BrightSmile), 6 (CityCare) | S4 |
| ARR at stake | $120,000 FitClub (renewal 2026-09-30) and $60,000 BrightSmile (expansion, 2026-11-15) | S4 |
| Potential ARR | $35,000 CityCare, kept separate until signed | S4 |
| Growth in "can't see across locations" contacts | Up 40% over two quarters | S2 |
| Renewal calls naming Gridline | 3 of the last 8 | S3 |

The snapshot is dated 2026-05-06 and ages. Re-run it before relying on it.

## What customers need

**Schedulers need to see who is free in one place, because phone-and-spreadsheet reconciliation goes stale.** The job, and where people fail today.

> **When** a scheduler is covering a gap that staff at more than one location could fill, **they want to** see everyone who is genuinely free right now in one place, **so they can** book it without chasing people for their availability first.

This RFC serves the [Job Spec](../job-spec.md), the durable home of the job. **Primary person:** the scheduler at a multi-location operator. **Also affected:** location managers, whose local availability feeds the view, and the operator's admin.

| Struggle | Where it breaks | Workaround today | Evidence |
|---|---|---|---|
| Phone-and-spreadsheet reconciliation (the core struggle). A scheduler at a five-location operator needs to fill a shift that any of three sites could cover. | Tempo shows one location at a time, so there is no single view to read. | They phone or message each site and hand-build a free-slot picture in a spreadsheet. | Five discovery interviews at FitClub and BrightSmile (S1) |
| Stale hand-built views cause double-bookings. The scheduler books from a spreadsheet she assembled an hour ago. | Availability moved at the source in the meantime, so the booking collides with one made locally. | A confirmation call "just to be sure", which defeats the point of having a view. | "Can't see across locations" contacts up 40% over two quarters, concentrated at accounts with 3+ locations (S2) |
| The competitor now does this. Renewal and pipeline conversations increasingly name Gridline's cross-location aggregation. | Tempo has no answer in the product, only on the roadmap. | None. Buyers compare on the roadmap slide. | Gridline named in three of the last eight renewal calls, including FitClub's (S3) |

## Asked for, but not in this work

**No source records a customer ask that this work leaves out.** The three things we deliberately don't build (a staff-messaging channel, cross-operator availability sharing and AI-suggested schedules) were not asked for in S1 to S4. They are listed on [Design](design.md#what-we-deliberately-dont-build). Leave and contracted-hours enrichment is the one open scope question (D2, a fast-follow), and is on [Decisions](decisions.md#decision-log).

> [!DETAIL] Detail: competing solutions
> | Solution | Why it fails the job |
> |---|---|
> | Gridline cross-location view | Aggregation is real but rough. Thin integrations, and no enrichment with leave or contracted hours. |
> | Manual phone-and-spreadsheet | Works, but slow and error-prone. The view is stale the moment it is built. |
> | **Do nothing** | Cedes the core multi-location job to Gridline at the accounts we most need to retain. |
