---
title: Screens
---

# Screens

> [!SUMMARY]
> **This page answers:** what people will see, and where design should push back.
> **Read this if you're:** in design or product.
> **Details Overview steps 3 and 4:** the MVP and what follows.
>
> - The unified availability view carries the job: one grid of every location against one time axis ([its card](#how-to-read-these-screens))
> - The smart default is today, all locations and the scheduler's usual shift length, so most people change nothing ([its card](#how-to-read-these-screens))
> - We're least sure whether a grid or a ranked list serves the job at 20+ staff ([its card](#how-to-read-these-screens))

## How to read these screens

**Three screens, all mock-ups: the view, the conflict at booking and the "unknown" state.** These are proposals for design to test and challenge. Design owns the final layout and interaction; the [acceptance criteria](plan.md#acceptance-criteria) are what must hold. Figures in screenshots are illustrative. These are greyscale wireframes, not visual design.

| Screen | Status | Job it serves |
|---|---|---|
| Unified availability view | mock-up | See everyone who is free across every location at once. |
| Booking a slot that changed at the source | mock-up | Keep a stale slot from becoming a double-booking. |
| A location whose data is unavailable | mock-up | Stay honest when we cannot see a site. |

### [mock-up] Unified availability view

![A grid of locations and staff against time, with free and booked cells and a legend](screen-availability.svg "Rows are staff grouped by location. Free and booked cells share one time axis. The legend sits under the grid.")

| | |
|---|---|
| Job it does | See everyone who is free across every location at once. |
| Today | One location at a time. The scheduler phones the rest and builds a spreadsheet. |
| Proposed | One grid: locations and staff down the side, time across the top, free and booked cells. Booking starts by selecting a free cell. |
| Smart default | Today, all locations, the scheduler's usual shift length. Most people change nothing. |
| Interaction guidance | Group by location. Keep the time axis shared. Show the data's age so the scheduler can see how current it is. |
| Worth challenging | Whether a grid or a ranked list of candidates serves the job better at 20+ staff. |

### [mock-up] Booking a slot that changed at the source

![A booking dialog refusing a slot that was just taken, with alternatives offered](screen-conflict.svg "The conflict is caught at booking. The scheduler sees why, and gets alternatives, not a dead end.")

| | |
|---|---|
| Job it does | Keep a stale slot from becoming a double-booking. |
| Today | The scheduler phones to confirm before booking. A collision shows up later. |
| Proposed | The booking checks the source at the moment of booking. If the slot was taken, the dialog says so and offers the nearest free slots. The grid refreshes behind it. |
| Smart default | The nearest alternatives at the same location, then other locations. |
| Interaction guidance | Say what changed, in plain words. Never create the booking and flag it later. |
| Worth challenging | Whether to name who took the slot, given location manager privacy. |

### [mock-up] A location whose data is unavailable

![A grid where one location's rows are hatched and labelled unknown](screen-unknown.svg "The unavailable location is hatched and labelled unknown. It is never drawn as free.")

| | |
|---|---|
| Job it does | Stay honest when we cannot see a site. |
| Today | Not applicable. The scheduler sees one site. |
| Proposed | The affected location's rows are hatched and labelled "unknown", with a retry. Its cells cannot be booked from the view. The other locations work as normal. |
| Smart default | Retry in the background. Clear the state when data returns. |
| Interaction guidance | Make "unknown" look unlike both free and booked. Do not rely on colour alone. |
| Worth challenging | Whether a long outage should push the scheduler to phone that site, and how. |

## What each system sees

**Nothing changes for other systems in the MVP.** The view is a screen for schedulers. No API field, webhook or agent tool is added or changed, and an integration that books into one location's calendar gets the same answers as today.

| System | Asks | Gets back |
|---|---|---|
| A calendar integration | A booking at one location, as today | The same response as today |
| The booking API | A slot that was just taken at the source | A conflict, as today. The new check runs before it, on the view only |
