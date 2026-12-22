---
title: Decisions
---

# Decisions

> [!SUMMARY]
> **This page answers:** what's decided, what's still open, and how we'll know it worked.
> **Read this if you're:** an approver.
> **Details Overview step 6:** what we need.
>
> - Three decisions are open and one is proposed; the first two are due 2026-02-19 ([Decision log](#decision-log))
> - The headline measure is the reconciliation-free cross-location booking rate, from 30% to 80% ([Success measures](#success-measures))
> - Support and Sales hear before private preview; the first accounts hear at invitation ([Who's told what](#whos-told-what-and-when))

## Decision log

**Three open, one proposed, and the first two are due 2026-02-19.** Open decisions first, then decided ones, then those waiting on data.

| ID | Decision | Our recommendation | Owner | Due | Status |
|---|---|---|---|---|---|
| D1 | What counts as fresh enough for a source change to appear in the view? | Set a target of seconds, not minutes, and let the conflict check at booking cover the gap. Engineering confirms what is feasible in a spike. | Tech lead | 2026-02-19 | [open] |
| D2 | Do we show leave and contracted-hours enrichment in v1 or as a fast-follow? | Fast-follow. v1 proves trust first, and a second data source adds a second way to go stale. | Head of Product | 2026-02-26 | [open] |
| D4 | Will FitClub run a two-week private preview on live scheduling? | Ask at the next account review. Have a second account lined up. | PM, Scheduling | 2026-02-26 | [open] |
| D5 | New surface, or an expanded calendar? | New surface behind a flag. See [Design](design.md#decisions-to-challenge). | Design lead | 2026-02-19 | [proposed] |
| D7 | How far do we commit now: the MVP only, or through GA? | The MVP now. Decide phase 2 when the pilot weeks are in. See [Plan](plan.md#phases-on-their-own). | Head of Product | 2026-02-26 | [open] |
| D6 | Approve the RFC to build | Approve. The invariants and the stop trigger are named. | Head of Product | 2026-02-12 | [decided] |
| D3 | What is the baseline reconciliation-free rate at 3+ location accounts? | Pull it before private preview. Without it we cannot read the result. | Data analyst | 2026-03-05 | [waiting] |

## Success measures

**Success is the reconciliation-free booking rate moving from 30% to 80%.** What the person does, the headline metric, and the commercial bet.

| Measure | Today | Target | Where it's read |
|---|---|---|---|
| **Behavioural signal:** the scheduler completes a cross-location booking from the view without leaving to confirm. Treat the log as a proxy. Confirm phone use by observation. | Not measured. D3 sets the baseline. | Rising weekly in private preview | Booking log (`booking_originated_in_unified_view`, `reconciliation_event`) plus observation |
| **Headline metric:** reconciliation-free cross-location booking rate. The `cross-location-visibility` signal is bookings originating in the view. | 30% | 80% reconciliation-free. 75% originating in the view. | Cross-location booking dashboard |
| **Commercial mechanism:** by 90 days after GA, fewer renewal conversations with multi-site operators cite missing availability as a reason to leave. | 3 of the last 8 renewal calls named Gridline | Fewer than the preceding 90 days. Record attribution in the review. | Renewal call notes and the 90-day review |
| **Leading indicator:** the "can't see across locations" support contacts at multi-location accounts, within 2 weeks of launch. | Up 40% over two quarters | Falling | Support tracker (S2) |
| **Guardrail:** booking-conflict rate | Not measured | Below 0.1% | Alert on the dashboard |

## Who's told what, and when

**Support and Sales hear before private preview; the first accounts hear at invitation.** Who needs to know, what they're told, and when.

| Who | What | When |
|---|---|---|
| Support | How the view works, what "unknown" means, and where to route stale-slot reports. | Before private preview |
| Sales | The preview is for named accounts only. No price, no guarantee, no date for GA. | Before private preview |
| First accounts (FitClub, BrightSmile) | What the preview is, the label, and how to switch it off. | At invitation |
| Opted-in accounts | Preview label and indicative price. | Start of public preview |
| All multi-location accounts | The price, the service terms and the notice period. | Before GA, per the notice period |
