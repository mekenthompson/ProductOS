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
tracker_link: "https://example.com/tempo/projects/TEMPO-412"
---

# Overview

> [!SUMMARY]
> **This page answers:** what problem we're solving and for whom, what ships first, where we can stop, and what you need to decide.
> **Read this if you're:** anyone new to the project, and every approver.
>
> - A scheduler makes three calls to fill one shift across sites, and still double-books ([The problem](#the-problem))
> - Five named accounts book from one view in week 3, with no confirmation call ([The MVP](#the-mvp))
> - Three phases, and we can stop after any of them ([After the MVP](#after-the-mvp))
> - It stops at phase 3: leave and contracted hours stay with the outcome ([Beyond this RFC](#beyond-this-rfc))
> - One decision blocks the start: how fresh the view must be (D1), due 2026-02-19 ([What we need](#what-we-need))

> [!TIP] No working example yet
> **This RFC has no working example, because Tempo is a fictional company.** A real RFC carries working code on the production codebases, so product and design can settle how it looks, reads and behaves in the real product, and engineering then builds it their way. [Working example](example.md)

## The problem

**A scheduler at a multi-location operator makes three calls to fill one shift, and still books into a collision.** The Saturday shift from [Customers](customers.md#the-problem-in-one-real-example), today and after:

![Today: three calls, a stale spreadsheet and a collision](flow-today.svg "Today: the scheduler phones every site, builds a list that's already old, and books into a collision.")
![After: one view reads every site, and a check at booking catches a slot just taken](flow-after.svg "After: one view reads every site's current availability; the conflict check at booking catches a slot just taken.")

**How we know.** Today comes from customer calls. After is proposed and not built ([sources](references.md#sources)).

| Stat | Meaning |
|---|---|
| 3 calls → 0 | to fill a shift across three sites |
| 1 site → every site | in one view, for one operator only |
| 40% more contacts | "can't see across locations", the support trend we expect to fall (S2) |

> [!DETAIL] Detail: each step, today and after
> | Flow | Today | After |
> |---|---|---|
> | Needs cover | A shift any of three sites could fill. | A shift any of three sites could fill. |
> | Finds who's free | Phones each site manager and builds a spreadsheet. | Opens one view of every site's current availability. |
> | Books | Books from a list that's an hour old. | Books from the view. A conflict check runs at the moment of booking. |
> | Confirms | Phones again, because the list may be stale. | No call. If a slot was just taken, the booking says so and she picks another. |
> | Result | A collision with a local booking, and the call the view was meant to remove. | One booking, no calls, nothing double-booked. |

## The job

**Schedulers still fill shifts across sites; this removes the phoning around.**

> **When** a scheduler is covering a gap that staff at more than one location could fill, **they want to** see everyone who is genuinely free right now in one place, **so they can** book it without chasing people for their availability first.

- **The job:** [`see-everyones-free-time-at-once`](../job-spec.md) (S5).
- **The vision it moves:** [`cross-location-visibility`](../product-spec.md), the share of cross-location bookings that start in one view, from 30% toward 75%.
- **What blocks it today:** Tempo shows one location at a time, and nothing checks a slot at the moment of booking.

## The MVP

**Five named accounts book from one view in week 3.**

| Tile | Answer | Detail |
|---|---|---|
| Who gets it, and when | Five named accounts, in a private preview in week 3 | Includes FitClub and BrightSmile, who both asked for it in interviews (S1). |
| What is in | The view, the conflict check, the "unknown" state and two measures | Tests A1 to A10. [Acceptance criteria](plan.md#acceptance-criteria) |
| What is left out | Leave and contracted hours, self-serve opt-in and a price | Leave is a fast-follow (D2). Opt-in and price arrive with phases 2 and 3. |
| What must be true first | The freshness target (D1), and FitClub's yes to a live preview (D4) | Tech lead by 2026-02-19; PM, Scheduling by 2026-02-26. |
| What it takes | About three weeks of build, two engineers | Indicative. Engineering may keep, change or replace any part. |

> [!DETAIL] Detail: what changes for each person, and how we hold the risk
> | Person | Today | After the MVP |
> |---|---|---|
> | Scheduler | Phones each site, builds a spreadsheet, confirms by phone before booking. | Opens one view, sees who is free at every site, books from it. If a slot has just been taken, sees that at booking and picks another. |
> | Location manager | Gets phone calls asking who is free. Keeps availability current in Tempo as usual. | Gets fewer calls. Changes to local availability appear in the view with no extra step. |
> | Operator's admin | Has no cross-location view and no setting to control one. | Sees the view for their operator only. Nothing to configure. |
> | Scheduler at a single-location account | Uses Tempo as usual. | Nothing changes. |
>
> **How we hold the risk.** A flag, a private preview and a one-step rollback. A stale free slot is the risk that matters: the conflict check and an alert above 0.1% hold it. [Risks](design.md#risks)

## After the MVP

**Three phases, about four weeks of build, and we can stop after any of them.** The plan straight through, then where we can stop.

| Timeline | Weeks 1–3 | Week 4 | After the pilot weeks | Later |
|---|---|---|---|---|
| MVP: private preview, five accounts | build | preview | | |
| Phase 2: public preview, opted-in accounts | | build | preview | |
| Phase 3: GA, all multi-location accounts | | | | live |
| Later: leave and contracted hours | | | | build |

| Stop after | Who can use it | Build time | Still manual or unsolved if we stop here |
|---|---|---|---|
| MVP | Five named accounts | About 3 weeks, two engineers | Every other multi-location account still phones each site. No price is set. |
| Phase 2 | Any multi-location account that opts in | About 1 more week (4 in total) | Accounts that don't opt in see nothing new. |
| Phase 3 | All multi-location accounts, on by default | No build: a 30-day hold | Leave and contracted hours still sit outside the view (D2). |

**How the phases reach other products:** the view reads the same roster data as booking, and adds nothing to it. [The phases on their own](plan.md#phases-on-their-own)

## Beyond this RFC

**This RFC stops at phase 3. It commits to delivery; the `cross-location-visibility` outcome sets direction and carries no dates.** Two things the outcome holds stay outside this RFC.

![This RFC on the scheduler's three steps: one view to find who's free, a conflict check at booking, and no call to confirm](rfc-stops.svg "This RFC. Everything here has a phase, a test and a stop point.")
![The outcome on the same three steps: leave and contracted hours in the view, and every cross-location booking starting from it](vision-goes.svg "The outcome. Nothing here has a date, a size or an RFC yet.")

| Beyond this RFC | What this RFC leaves ready | Where it lives | What would start its RFC |
|---|---|---|---|
| Leave and contracted hours in the view | One trusted view to add them to | Decision D2 | Buyers say in renewal conversations that it matters against Gridline. |
| Every cross-location booking starts from the view | The view on by default for every multi-location account | The `cross-location-visibility` outcome | The view holds for 30 days at general availability with no double-booking. |

## What we need

**Two decisions by 2026-02-19, and D1 blocks the start.**

| We need | Our recommendation | Owner | Due |
|---|---|---|---|
| How fresh must the view be? (D1) | Seconds, not minutes; the conflict check covers the gap. | Tech lead | 2026-02-19 |
| A new surface, or an expanded calendar? (D5) | A new surface behind a flag. | Design lead | 2026-02-19 |
| Will FitClub run the private preview? (D4) | Ask at the next account review; line up a second account. | PM, Scheduling | 2026-02-26 |
| How far we commit now: the MVP only, or through GA (D7) | The MVP now. Decide phase 2 when the pilot weeks are in. | Head of Product | 2026-02-26 |

[All decisions](decisions.md)

## Go deeper

**One page per question.**

| Page | What it answers | Read it if you're |
|---|---|---|
| [Customers](customers.md) | Who has this problem, and how do we know? | Product, sales, customer success |
| [Design](design.md) | How does it work, and what should we challenge? | Engineering, design |
| [UI/UX](screens.md) | What will people see? | Design, product |
| [Working example](example.md) | Which code sits behind each screen, and what can engineering replace? | Engineering |
| [Plan](plan.md) | What ships when, and how do we know it works? | Engineering, delivery |
| [Decisions](decisions.md) | What's decided, and what's open? | Approvers |
| [Evidence](evidence.md) | Where does each claim come from? | Anyone checking a claim |
| [References](references.md) | What does this build on, and where is it? | Anyone after the earlier plan, the research, a ticket or the code |
| [Changelog](changelog.md) | What changed since I last read this? | Anyone coming back |

**The reference is the code:** no working example exists in this fictional case. When one does, its working branches are listed on [Working example](example.md).
