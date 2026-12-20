---
title: "Tempo: one view of everyone's free time"
headline: "A scheduler sees who is free across every location in one place, and books from it without a confirmation call."
status: Building
owner: "PM, Scheduling"
approver: "Head of Product"
approval_date: 2026-02-12
advances: "cross-location-visibility"
serves: "see-everyones-free-time-at-once"
serves_link: "../job-spec.md"
tracker: "TEMPO-412"
---

# Overview

> [!SUMMARY]
> **This page answers:** what we're changing, why, what it unlocks, and what you need to decide.
> **Read this if you're:** anyone new to the project, and every approver.
>
> - Schedulers book from one view of every site, with no confirmation call: 3 calls become 0 ([Today and after](#today-and-after))
> - Five named accounts get it first, in a private preview in week 3 ([When, and what each step unlocks](#when-and-what-each-step-unlocks))
> - One decision blocks the start: how fresh the view must be (D1), due 2026-02-19 ([Decisions we need](#decisions-we-need))
> - A stale free slot is the hard-to-reverse risk, held by a conflict check at booking ([Doors and risks](#doors-and-risks))

## Summary

**We add one view of current availability across all of an operator's locations, with a conflict check at the moment of booking.** Schedulers at multi-location operators phone each site and build a free-slot picture in a spreadsheet, because Tempo shows one location at a time. By the time they book, the picture is often stale.

| Tile | Answer | Detail |
|---|---|---|
| When we start | Week 1, after the design review | Engineering agrees the freshness target (open question D1). |
| What customers get | The unified view, for five named accounts first | Private preview in week 3, including FitClub and BrightSmile. Everyone with 2+ locations at GA. |
| What it takes | Three weeks of build, two engineers | Indicative. Engineering may keep, change or replace any part. |
| How we hold the risk | Flag, private preview, one-step rollback | The risk that matters is a stale free slot. A conflict check at booking and a booking-conflict alert above 0.1% contain it. |

## The job this serves

**Schedulers still fill shifts across sites; this removes the phoning around.** The job, the vision outcome it moves, and how.

> **When** a scheduler is covering a gap that staff at more than one location could fill, **they want to** see everyone who is genuinely free right now in one place, **so they can** book it without chasing people for their availability first.

- **The job:** [`see-everyones-free-time-at-once`](../job-spec.md) (S5).
- **The vision it moves:** [`cross-location-visibility`](../product-spec.md), the share of cross-location bookings that start in one view, from 30% toward 75%.
- **How this project moves it:** it gives schedulers that one view, and makes it safe to book from.
- **What it doesn't change:** the job. Schedulers still fill shifts across sites; this project removes the phoning around.

## Today and after

**Three calls become none.** The Saturday shift from [Customers](customers.md#the-problem-in-one-real-example), today and after. The highlighted steps are the ones that change.

![Today: three calls, a stale spreadsheet and a collision](flow-today.svg "Today: the scheduler phones every site, builds a list that's already old, and books into a collision.")
![After: one view reads every site, and a check at booking catches a slot just taken](flow-after.svg "After: one view reads every site's current availability; the conflict check at booking catches a slot just taken.")

The steps, side by side:

| Flow | Today | After |
|---|---|---|
| Needs cover | A shift any of three sites could fill. | A shift any of three sites could fill. |
| Finds who's free | Phones each site manager and builds a spreadsheet. | Opens one view of every site's current availability. |
| Books | Books from a list that's an hour old. | Books from the view. A conflict check runs at the moment of booking. |
| Confirms | Phones again, because the list may be stale. | No call. If a slot was just taken, the booking says so and she picks another. |
| Result | A collision with a local booking, and the call the view was meant to remove. | One booking, no calls, nothing double-booked. |

| Stat | Meaning |
|---|---|
| 3 calls → 0 | to fill a shift across three sites |
| 1 site → every site | in one view, for one operator only |
| 40% more contacts | "can't see across locations", the support trend we expect to fall (S2) |

## What changes

**Three people get a different day, and one new view sits underneath.** One row per person, then the changes underneath that matter outside engineering.

| Person | Today | After |
|---|---|---|
| Scheduler | Phones each site, builds a spreadsheet, confirms by phone before booking. | Opens one view, sees who is free at every site, books from it. If a slot has just been taken, sees that at booking and picks another. |
| Location manager | Gets phone calls asking who is free. Keeps availability current in Tempo as usual. | Gets fewer calls. Changes to local availability appear in the view with no extra step. |
| Operator's admin | Has no cross-location view and no setting to control one. | Sees the view for their operator only. Nothing to configure for GA. |

- **One availability view per operator:** reads every location's current availability, scoped to that operator on the server.
- **A conflict check at booking:** the booking is refused if the slot changed at the source, so a stale view can't double-book.
- **"Unknown" is a state:** a location whose data is unavailable shows as unknown and can't be booked from the view.
- **Measures:** each booking records whether it started in the view, and a reconciliation event when the scheduler leaves to check.

**What doesn't change:** each location's calendar, how managers keep availability current, and anything for single-location accounts. How availability is aggregated is free for engineering to choose. [The design](design.md)

## When, and what each step unlocks

**Build finishes in week 3, and the first five accounts can use the view then.** When each step lands, then who it unblocks and on what evidence.

| Timeline | Before | Week 1 | Week 2 | Week 3 | After |
|---|---|---|---|---|---|
| Availability core, behind a flag | | build | build | | |
| Conflict check at booking | | | build | | |
| Screens and "unknown" state | | | build | build | |
| Measures and alerts | | | | build | |
| Private preview, five accounts | | | | preview | |
| Public preview, opted-in accounts | | | | | preview |
| GA, all multi-location accounts | | | | | live |

Private preview starts when the Launch Readiness Check is all yes (see [Plan](plan.md)). Customers see a date only when a gate clears. The dates move if the freshness target (D1) needs more than a polling change, or if the preview account will not run on live scheduling (D4).

| Step and when | What ships | Who it unlocks | Evidence | What's at stake |
|---|---|---|---|---|
| Weeks 1–2, internal | The view and the conflict check, flag off | Nobody yet. Staff test it on test accounts. | | |
| Week 3, private preview | The view, "unknown" state, measures | Five accounts, including FitClub and BrightSmile | Interviews at both (S1); FitClub renewal call names Gridline (S3) | FitClub $120k ARR renews 2026-09-30; BrightSmile $60k expansion, at risk (S4) |
| Public preview | The same, for opted-in accounts | Multi-location accounts who opt in, including CityCare once its third site opens | Support contacts up 40% at 3+ location accounts (S2) | CityCare $35k potential (S4) |
| GA | On by default | All multi-location accounts | Gridline named in three of the last eight renewal calls (S3) | Not stated beyond the accounts above |

## Decisions we need

**Two decisions are due 2026-02-19, and D1 blocks the start.** Only what blocks the start or a phase.

| Decision | Our recommendation | Owner | Due |
|---|---|---|---|
| How fresh must the view be? (D1) | Seconds, not minutes; the conflict check covers the gap. | Tech lead | 2026-02-19 |
| A new surface, or an expanded calendar? (D5) | A new surface behind a flag. | Design lead | 2026-02-19 |
| Leave and contracted hours in v1? (D2) | No. Fast-follow once the view has earned trust. | Head of Product | 2026-02-26 |
| Will FitClub run the private preview? (D4) | Ask at the next account review; line up a second account. | PM, Scheduling | 2026-02-26 |

[All decisions](decisions.md)

## Doors and risks

**One choice is hard to reverse: showing a slot as free.** A conflict check and an alert hold it. These are our assessment, for engineering to confirm at the design review.

| Door | The choice | Why | How we hold it |
|---|---|---|---|
| [one-way] | Showing schedulers a slot as free | Once they book from the view without calling, one stale slot breaks their trust in it. | Conflict check at booking, a booking-conflict alert above 0.1%, and a stop trigger on the first confirmed stale booking in preview. |
| [one-way] | Availability scoped per operator | A leak across operators can't be taken back. | Enforced on the server, tested by acceptance criterion A7, never left to the screen. |
| [two-way] | A new view rather than a wider calendar | Behind a flag; switching it off returns everyone to the calendar. | The flag, and a one-step rollback in each phase. |
| [two-way] | How availability is aggregated and cached | Internal; can be replaced without customers noticing. | Free to vary in the solution space. |

**Top risks:** a stale read causes a double-booking, held by the conflict check and the private preview on real data. Aggregation is too slow at the largest operators, held by a load test before public preview and degrading to "unknown". Schedulers don't trust a view they didn't build, held by watching for confirmation calls in preview. [Risks and failure modes](design.md#risks)

## Next steps, and what each role checks

**The design review with engineering in week 1 sets the start.** What happens next, then where each role confirms their part.

1. **Design review with engineering.** PM, Scheduling and the tech lead, week 1. Decides the freshness target and whether the view is a new surface or part of the calendar.
2. **Confirm approach and size.** Engineering confirms the three-week build or replaces it.
3. **Confirm the start.** Head of Product confirms against other priorities.
4. **Build the core behind a flag.** Merged with the flag off.
5. **Product runs the acceptance criteria.** On a test account, recorded pass or fail.
6. **Switch on progressively.** Private preview, then public preview, then GA, each after the readiness check.

| Role | Confirm | Where |
|---|---|---|
| Engineering | The freshness target, the conflict check and the load at the largest operator. | [Design](design.md), [acceptance criteria](plan.md#acceptance-criteria) |
| Design | The view, the conflict at booking, and the "unknown" state. | [Screens](screens.md) |
| Sales and support | What preview accounts see and when; promise no end to calls until GA. | [What customers see](plan.md#what-customers-see), [Customers](customers.md) |
| Leadership | Decisions D1, D2 and D5, and the preview gate. | [Decisions](decisions.md), [Plan](plan.md) |
