---
title: Plan
---

# Plan

## Build weeks

| Timeline | Week 1 | Week 2 | Week 3 | Week 4 |
|---|---|---|---|---|
| Availability core, behind a flag | build | build | | |
| Conflict check at booking | | build | | |
| Screens and "unknown" state | | build | build | |
| Measures and alerts | | | build | |
| Load test at maximum operator size | | | build | build |

Build bars merge with the flag off. Nothing reaches customers until a phase below starts.

## What customers see

| Phase | Audience | Flag state | Commitments | Exit criteria | Rollback |
|---|---|---|---|---|---|
| Private preview | Five named accounts including FitClub and BrightSmile | On for opted-in | Preview label, no price shown, no service guarantee | Zero stale-slot bookings observed. Schedulers report they stopped confirming by phone. | Flag off, no data left behind |
| Public preview | Opted-in multi-location accounts | On for self-selected | Preview label, indicative price, no service guarantee | View-origin booking share rising. No critical conflicts. | Flag off, notify opted-in accounts |
| GA | All multi-location accounts | On by default | Standard service agreement, price confirmed, label removed | Held 30 days. Reconciliation-free rate moving. | Incident process only, then review |

## Launch Readiness Check

Each phase starts only when every line is a yes:

- [ ] The customer path is walked through the acceptance criteria
- [ ] Tests are green
- [ ] The kill switch is tested
- [ ] The measures are live
- [ ] A monitoring owner is named
- [ ] Support and Sales are ready
- [ ] The approval is recorded

Before private preview, these must also be live: the `booking_originated_in_unified_view` event, the `reconciliation_event` event, a dashboard of booking origin, booking-conflict rate and view p95, and an alert when the conflict rate passes 0.1%.

## What sets each date

| Date | The gate that sets it |
|---|---|
| Week 1 | Design review with engineering: freshness target (D1) and the new-surface choice. |
| Week 3 | Code review and the independent run of the acceptance criteria. |
| Private preview start | The readiness check, and FitClub agreeing to a preview on live scheduling (D4). |
| Public preview | Pilot weeks: enough days with zero stale bookings, and the baseline pulled (D3). |
| GA | A 30-day hold on public preview, the price decision, and a notice period for the price change. |

Writing the code does not set any of these. Gates do.

## The working example

There isn't one in this fictional case. No branch has been built, so there are no sizes or checks to report. The dates above come from the gates, not from a build estimate. When engineering builds a working example, record its branches, indicative size and what was checked here.

## What could move the dates

- The freshness target needs more than a polling change (D1). That adds build weeks.
- FitClub will not run a preview on live scheduling (D4). We would need another account and a longer pilot.
- A confirmed stale booking in private preview. We stop and investigate before any wider phase.
- The load test fails at the largest operator. We fix it or degrade the view before public preview.
- The notice period on a price change runs past the 30-day hold.
