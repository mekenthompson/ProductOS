---
title: "Tempo’s two-week review"
description: "A fictional pilot. The calendar worked, the calls continued and the team held the rollout."
sidebar:
  order: 10
---

# Tempo’s two-week review

This is a fictional continuation of the [calendar proposal](./rfc.md). All names, observations and figures are illustrative. The team uses a [release record](../../product-playbook/templates/release-record.md) to decide whether to invite more customers.

## Why this phase, and why now

**Private preview · Full Spec · Priya, PM.** In April we wanted to see if a scheduler could fill a shift across sites without ringing around. We invited five operators, including FitClub and BrightSmile.

## Measures

The [Job Spec](./job-spec.md#measures-of-success) says what we expect to see. The [Product Spec](./product-spec.md#outcomes) sets the target for all cross-location bookings. The share started in the shared view should rise from 30% to 75% by 30 June 2026.

We expected schedulers to start in the shared view and stop ringing sites to check availability. A slot shown as free when it was taken would stop the pilot. Priya paired the booking log with observation. A phone call can happen entirely off screen.

## Pricing hypothesis

We thought an operations lead would pay an extra $10 per site per month if this saved the morning round of calls. We kept the price internal. We’ll test willingness to pay before making a commercial commitment.

## Launch Readiness Check

- **Customer path.** Priya booked across locations in the pilot account. The Head of Product watched the booking and the recovery when another scheduler took the slot.
- **Engineering.** The independent reviewer repeated both paths. Engineering checked isolation, regressions and load, then switched the feature off and back on with bookings intact.
- **Measurement.** Booking origin, conflicts and the baseline were visible. Priya owned the daily checks.
- **Commitments.** The product and help page said Preview. Support routed issues to Priya. Sales could discuss the pilot with the named accounts. No contract, public marketing or service guarantee.
- **Decision.** Head of Product approved these five accounts in writing on 8 April 2026.

## Switched on

9 April 2026 for those five accounts. Review booked for 23 April. The team could switch it off the same day.

## Two-week read (23 April 2026)

Of ten bookings we watched, eight started in the shared view. On five of those eight the scheduler still rang someone. No double bookings were observed. Those ten bookings tell us what to investigate. We need the full booking log to judge the June target.

One scheduler checked Saturday, picked up the phone and offered to cover Sunday in return. The calendar told her who was free. The call was where they agreed the swap.

**Partial. Hold the rollout.** The new view helped people find a candidate. We haven’t established which calls check availability and which secure agreement. The price is still untested.

Priya will observe the next five swaps with permission and record the reason for each call. Revisit on 7 May. Update the [customer model](./product-spec.md#the-customer-model) before changing the job or expanding the pilot. The commercial prediction still needs its separate [90-day review](../../product-playbook/templates/post-launch-review.md) after general availability.
