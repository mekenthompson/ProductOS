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

## Summary

Schedulers at multi-location operators phone each site and build a free-slot picture in a spreadsheet, because Tempo shows one location at a time. By the time they book, the picture is often stale. We add one view of current availability across all of an operator's locations, with a conflict check at the moment of booking.

| Tile | Answer | Detail |
|---|---|---|
| When we start | Week 1, after the design review | Engineering agrees the freshness target (open question D1). |
| What customers get | The unified view, for five named accounts first | Private preview in week 3, including FitClub and BrightSmile. Everyone with 2+ locations at GA. |
| What it takes | Three weeks of build, two engineers | Indicative. Engineering may keep, change or replace any part. |
| How we hold the risk | Flag, private preview, one-step rollback | The risk that matters is a stale free slot. A conflict check at booking and a booking-conflict alert above 0.1% contain it. |

## The problem in one real example

A scheduler at a five-location operator needs to fill a Saturday shift that any of three sites could cover. Tempo shows one site at a time. She phones each site manager and builds a free-slot list in a spreadsheet. An hour later she books from it. The manager at one site had already placed that person locally, so the booking collides. She phones again to confirm, which is the call the view was meant to remove. This pattern came up in five discovery interviews at FitClub and BrightSmile (S1). "Can't see across locations" contacts are up 40% over two quarters (S2).

## What changes, by person

| Person | Today | After |
|---|---|---|
| Scheduler | Phones each site, builds a spreadsheet, confirms by phone before booking. | Opens one view, sees who is free at every site, books from it. If a slot has just been taken, sees that at booking and picks another. |
| Location manager | Gets phone calls asking who is free. Keeps availability current in Tempo as usual. | Gets fewer calls. Changes to local availability appear in the view with no extra step. |
| Operator's admin | Has no cross-location view and no setting to control one. | Sees the view for their operator only. Nothing to configure for GA. |

## Acceptance criteria

| # | Who | Does this | Sees this | Where to look | Ships |
|---|---|---|---|---|---|
| A1 | Scheduler at an operator with 3 locations | Opens the availability view | Every location's staff and free slots in one grid, for the same time range. | Availability view | Week 2 |
| A2 | Scheduler | Books a free slot from the view | The booking is made and appears in that location's calendar. No second screen. | Availability view, then the location calendar | Week 2 |
| A3 | Location manager at one site | Marks a staff member booked at that site, then the scheduler reloads the view | The slot is no longer shown as free. guards: silent: no stale free slot | Availability view | Week 2 |
| A4 | Scheduler, with a slot just taken at the source | Tries to book that slot from an open view | The booking is refused with a clear message, and the view updates. No double-booking is created. guards: silent: no stale free slot | Booking dialog, then the location calendar | Week 2 |
| A5 | Scheduler, with one location's data unavailable | Opens the view | That location shows as "unknown", never as free. The other locations still load. guards: silent: unavailable shown as free | Availability view | Week 3 |
| A6 | Scheduler, with a location the system cannot classify | Opens the view | That location shows as "unknown" with the same wording as A5. Its slots cannot be booked from the view. | Availability view | Week 3 |
| A7 | Admin at operator A | Opens the view, and tries a direct link to operator B's view | Only operator A's staff appear. The direct link is refused. guards: availability never leaks across operators | Availability view, and the link | Week 2 |
| A8 | Scheduler at the largest supported operator | Opens the view | The grid loads fast enough to be used as a live view, not run as a report. | Availability view, load-test results | Week 3 |
| A9 | Scheduler at a single-location account | Uses Tempo as usual | Nothing changes. No new menu item, no new screen, no extra step. | Navigation and the calendar | Week 2 |
| A10 | Scheduler in the first preview account | Books across locations for a week | Each booking that starts in the view is logged with its origin. A "left to reconcile" event is logged if they leave. | Booking log and dashboard | Week 3 |

## Timeline

| Timeline | Before | Week 1 | Week 2 | Week 3 | After |
|---|---|---|---|---|---|
| Availability core, behind a flag | | build | build | | |
| Conflict check at booking | | | build | | |
| Screens and "unknown" state | | | build | build | |
| Measures and alerts | | | | build | |
| Private preview, five accounts | | | | preview | |
| Public preview, opted-in accounts | | | | | preview |
| GA, all multi-location accounts | | | | | live |

Build finishes in week 3. Private preview starts when the Launch Readiness Check is all yes (see [Plan](plan.md)). Customers see a date only when a gate clears. The dates move if the freshness target (D1) needs more than a polling change, or if the preview account will not run on live scheduling (D4).

## What happens next

1. **Design review with engineering.** PM, Scheduling and the tech lead, week 1. Decides the freshness target and whether the view is a new surface or part of the calendar.
2. **Confirm approach and size.** Engineering confirms the three-week build or replaces it.
3. **Confirm the start.** Head of Product confirms against other priorities.
4. **Build the core behind a flag.** Merged with the flag off.
5. **Product runs the acceptance criteria.** On a test account, recorded pass or fail.
6. **Switch on progressively.** Private preview, then public preview, then GA, each after the readiness check.

## Read next, by role

- **Engineering:** [Design](design.md), then [Plan](plan.md).
- **Design:** [Screens](screens.md), then [Customers](customers.md).
- **Leadership:** [Decisions](decisions.md).
- **Anyone checking a number:** [Evidence](evidence.md).
