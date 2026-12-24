---
title: Design
---

# Design

> [!SUMMARY]
> **This page answers:** how it works, and what we'd most like challenged.
> **Read this if you're:** in design or engineering.
> **Details Overview steps 3 and 4:** the MVP and what follows.
>
> - One view reads every location's availability for an operator, and booking checks for conflicts ([How it works](#how-it-works-today-and-proposed))
> - Three choices to challenge; all are two-way doors ([Decisions to challenge](#decisions-to-challenge))
> - The dangerous failure is silent: a slot that looks free and isn't ([How it fails](#how-it-fails-for-the-user))
> - The load-bearing bet is that we can keep the view current; one confirmed stale booking in the pilot disproves it ([Risks](#risks))

## How it works, today and proposed

**One view reads every location's availability for an operator, and booking checks the source.** How each part works now, and how it would work.

![The system today: the scheduler opens one location's calendar, phones the other sites, phones again to confirm, then books from a single location's calendar; nothing checks the source at the moment of booking](system-today.svg "1. Today. Three problems, numbered where they happen.")

![The system proposed: the scheduler opens one availability view, which reads every location for one operator; a location that doesn't answer shows as unknown; booking asks the location again](system-proposed.svg "2. Proposed. The same parts in the same places. The three dashed boxes are new and not built; how they are built is free to vary.")

**How we know.** This case is fictional, so no code was read. In a real RFC this line names the repo, branch and commit behind every "checked in code" tag, and the date it was read. The [claim-by-claim list](evidence.md#assumptions-and-gaps) lives on Evidence.

| Part | Today | Proposed |
|---|---|---|
| Availability | One location at a time. | One view across all of an operator's locations, for the same time range. |
| Booking | Books from a single location's calendar. | Books from the view. A conflict check runs at the moment of booking. |
| A location with no data | Not applicable. The scheduler sees one site. | Shown as "unknown". Never shown as free. |
| Scope | Per location, per operator. | Per operator, enforced server-side. No cross-operator view. |
| Single-location accounts | The calendar. | The calendar. Nothing changes. |

**The same shift, for the scheduler.** What they do, what the screen shows and what runs behind it, today and proposed.

![The journey today: to fill one shift across three sites the scheduler opens one location's calendar, phones the other sites, phones to confirm and books; a collision shows up later](journey-today.svg "3. Today. Three calls to fill one shift, and still a double-booking.")

![The journey proposed: the scheduler opens the availability view, selects a free cell and books with no call; a location with no data shows as unknown; a slot just taken is refused](journey-proposed.svg "4. Proposed. Each screen box names its card on UI/UX. Dashed boxes are mock-ups.")

**What we store.** Each location keeps its own calendar, and the view reads them.

![What we store, proposed: each location keeps its own calendar as today; a new availability view reads every calendar for one operator, and how it holds availability is free to vary; a booking is made from the view and checked against its location](data.svg "5. Proposed. The calendars stay the record. No record is fixed for the view.")

**The states of a cell.** A free cell is checked against its location when the scheduler books it.

![The states of a cell in the availability view: free, checked at booking, then booked or refused; a cell can also be booked already, or unknown when its location doesn't answer](states.svg "6. Proposed. An unknown cell never shows as free.")

These six pictures are the [shared set](../../../guides/writing-an-rfc.md#can-an-rfc-be-a-set-of-pages), drawn by `diagrams.py`, beside this page's markdown.

> [!DETAIL] Detail: the solution space
> **The solution must:**
> - Present current availability across all of one operator's locations in a single view.
> - Reflect a source change fast enough that a scheduler trusts the view without re-confirming.
> - Let the scheduler book or place a shift directly from the view.
> - Degrade a temporarily unavailable location to "unknown", not to "free".
>
> **The solution must not:**
> - Show a slot as free that is already taken at the source.
> - Expose any availability across operator boundaries.
>
> **Free to vary (design and engineering choose):**
> - How availability is aggregated and cached: push, pull or a materialised view.
> - The conflict-detection mechanism at the point of booking.
> - Whether the view is a new surface or an expansion of the existing calendar.
> - Layout, grouping and filtering.

## Decisions to challenge

**Three choices; none is hard to reverse.** The choices we made, the alternatives, and whether each can be undone cheaply.

| Decision | Door | Why | The alternative we considered |
|---|---|---|---|
| Ship a new availability view, not a wider calendar | [two-way] | The calendar is built around one location. A cross-location grid changes its shape, and a flag can switch a new surface off cleanly. | Expand the calendar with a "all locations" toggle. Fewer new screens, but harder to roll back and riskier for single-location accounts. |
| Check for conflicts at booking, not only when the view loads | [two-way] | Any read can lag. The booking is the moment a stale slot does damage. | Rely on a short refresh interval. Cheaper, but it leaves a window for a double-booking. |
| Show leave and contracted hours in a fast-follow, not v1 | [two-way] | v1 must prove trust first. Leave data adds a source that can also go stale. | Include enrichment in v1 to compete with Gridline sooner (decision D2). |

## How it fails for the user

**The dangerous failure is silent: the view shows a slot as free and it was already taken.** Each kind of failure, what the person sees, and how we'd know.

| Failure | What the person experiences | Suspected cause | How we detect it |
|---|---|---|---|
| Hard | The view will not load, or shows only one location. | Aggregation query times out at large operators. | View load errors. p95 latency alert. |
| Soft | The view shows every location side by side, but the scheduler still reconciles by eye. | We moved the phone calls into the product instead of removing them. | Bookings still preceded by a reconciliation event. No drop in confirmation calls. |
| Silent | The view shows a slot free, the scheduler books it, and it was already taken at the source. | A stale read: the view lagged a source change. Or an unavailable location shown as free. | Booking-conflict rate above 0.1%. A stale-slot report from a customer. |
| Adoption | Schedulers never open the view and keep phoning. | The view is buried, or setup friction blocks first use. | Low view-open rate at multi-location accounts. |

Watch for two traps. View-opens can rise while confirmation calls do not fall, which means the view is a second thing to check. And time on the availability screen can drop because the scheduler now books in seconds. That is success.

**Stop or pivot:** a pivot trigger at 60 days after GA if schedulers open the view but the reconciliation-free rate has not moved at 3+ location accounts. A stop trigger if they keep phoning to confirm while the view is live and correct. That means the job is about control, not visibility.

## Lines we hold

**Five lines from the anchors, each a yes/no check.** The principles and invariants this design must not break.

| Principle or invariant | The yes/no check |
|---|---|
| `no-stale-free-slot` | Can the view ever show a slot as free that is taken at the source? |
| `availability-never-leaks-across-operators` | Could operator A ever see operator B's availability, on any surface? |
| The view is trustworthy by default | Would a scheduler book from it without a confirmation call? |
| The product removes coordination work, it does not relocate it | Did we delete a phone call, or move it on screen? |
| Unavailable is not free | If a location's data is missing, does the view say "unknown"? |

## Risks

**Two load-bearing bets, and we'd know within 90 days.** The bets the design rests on, and the risks that matter most.

**[LB]** Schedulers call to find out who is free. If they keep ringing to negotiate cover after using an accurate view, visibility only solves part of the job. We check this against observed shifts within 90 days.

**[LB]** We can keep the view current. One confirmed stale booking during the pilot disproves this. Stop and investigate immediately.

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Stale reads cause a visible double-booking | Med | High | Conflict check at booking. Private preview on real data before GA. |
| Aggregation is too slow at the largest operators | Med | Med | Load-test at maximum supported size before public preview. Degrade to "unknown" rather than time out. |
| Schedulers do not trust any view they did not build | Low | High | Watch for continued confirmation calls in private preview. Pivot if they persist. |

> [!DETAIL] Detail: supporting assumptions and lower risks
> **[S]** Showing leave and contracted hours could help us compete with Gridline. We check this in renewal conversations.

## Spec

**One availability view, one conflict check at booking, and one "unknown" state; no field-level spec yet.** What changes in the system, in summary.

- **Availability view:** reads current availability across all of one operator's locations for the same time range.
- **Conflict check:** runs at the moment of booking, against the source.
- **"Unknown" state:** a location with no data is shown as unknown, never as free, and can't be booked from the view.
- **Scope:** per operator, enforced server-side.
- **Measures:** each booking logs whether it started in the view, and a reconciliation event is logged when the scheduler leaves to check. The events and dashboard are listed on [Plan](plan.md#what-customers-see).

> [!DETAIL] Detail: the field-by-field spec
> No field-by-field spec exists yet. How availability is aggregated and cached, and how conflicts are detected, are free for engineering to choose (see the solution space above). The freshness target is open as D1 on [Decisions](decisions.md#decision-log).

## What we deliberately don't build

**No staff messaging, no cross-operator sharing and no AI-suggested schedules.** Out of scope, even if asked, and why.

- A staff-messaging channel in the view. It becomes a different product.
- Cross-operator availability sharing. It breaks the leak invariant.
- AI-suggested schedules. Deferred until availability data quality is proven.
