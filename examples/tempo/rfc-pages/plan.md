---
title: Plan
---

# Plan

> [!SUMMARY]
> **This page answers:** what ships when, how we'll know it works, and what could move the dates.
> **Read this if you're:** in engineering, delivery or customer success.
>
> - Build finishes in week 3; private preview starts when the readiness check is all yes and FitClub agrees (D4) ([Phases and dates](#phases-and-dates))
> - Ten tests a person runs on a test account; A9 checks nothing changes for single-location accounts ([Acceptance criteria](#acceptance-criteria))
> - Five named accounts see it first, and the flag turns it off ([What customers see](#what-customers-see))
> - A freshness target that needs more than a polling change (D1) adds build weeks ([What could move the dates](#what-could-move-the-dates))

## Phases and dates

**Three build weeks behind a flag, then gates, not code, set each date.** Build bars merge with the flag off. Nothing reaches customers until a phase in [What customers see](#what-customers-see) starts.

| Timeline | Week 1 | Week 2 | Week 3 | Week 4 |
|---|---|---|---|---|
| Availability core, behind a flag | build | build | | |
| Conflict check at booking | | build | | |
| Screens and "unknown" state | | build | build | |
| Measures and alerts | | | build | |
| Load test at maximum operator size | | | build | build |

| Date | The gate that sets it |
|---|---|
| Week 1 | Design review with engineering: freshness target (D1) and the new-surface choice. |
| Week 3 | Code review and the independent run of the acceptance criteria. |
| Private preview start | The readiness check, and FitClub agreeing to a preview on live scheduling (D4). |
| Public preview | Pilot weeks: enough days with zero stale bookings, and the baseline pulled (D3). |
| GA | A 30-day hold on public preview, the price decision, and a notice period for the price change. |

Writing the code does not set any of these. Gates do.

## Acceptance criteria

**Ten tests a person runs on a test account; one checks that nothing changes for single-location accounts.** The outcome UAT and the contract with engineering.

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

## What customers see

**Five named accounts see it first, and the flag turns it off.** Who sees it at each phase, what we promise, and how we roll back.

| Phase | Audience | Flag state | Commitments | Exit criteria | Rollback |
|---|---|---|---|---|---|
| Private preview | Five named accounts including FitClub and BrightSmile | On for opted-in | Preview label, no price shown, no service guarantee | Zero stale-slot bookings observed. Schedulers report they stopped confirming by phone. | Flag off, no data left behind |
| Public preview | Opted-in multi-location accounts | On for self-selected | Preview label, indicative price, no service guarantee | View-origin booking share rising. No critical conflicts. | Flag off, notify opted-in accounts |
| GA | All multi-location accounts | On by default | Standard service agreement, price confirmed, label removed | Held 30 days. Reconciliation-free rate moving. | Incident process only, then review |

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
>
> Before private preview, these must also be live: the `booking_originated_in_unified_view` event, the `reconciliation_event` event, a dashboard of booking origin, booking-conflict rate and view p95, and an alert when the conflict rate passes 0.1%.

## The working example

**There isn't one in this fictional case; no branch has been built.** So there are no sizes or checks to report. The dates above come from the gates, not from a build estimate. When engineering builds a working example, record its branches, indicative size and what was checked here.

> [!DETAIL] Detail: branches, PRs and what was checked
> None yet. Record one row per branch or PR here: what it holds, size, tests and review findings.

## What could move the dates

**The freshness target (D1) and FitClub's agreement (D4) are the two biggest.** What would make a date slip, and what we'd do.

- The freshness target needs more than a polling change (D1). That adds build weeks.
- FitClub will not run a preview on live scheduling (D4). We would need another account and a longer pilot.
- A confirmed stale booking in private preview. We stop and investigate before any wider phase.
- The load test fails at the largest operator. We fix it or degrade the view before public preview.
- The notice period on a price change runs past the 30-day hold.
