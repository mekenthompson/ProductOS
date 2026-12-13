---
title: Post-Launch Review Template
description: Use this for the 30- and 90-day investment decisions after general availability. Keep the two-week decision in the release record.
last_reviewed: 2026-12-13
icon: "📋"
---

# [Change] · [30-day / 90-day review]

[Reviewer and date · approved RFC revision · GA date and changelog]

## The two-week read (per phase)

Link each [release record](./release-record.md#two-week-read-ddmmyyyy). Which early result changed the expectation?

## What We Shipped

[Link what changed. Name the affected personas and any departure from the plan.]

## What We Predicted vs What Happened

Use the original dated prediction even if the current target has changed.

| Measure and cohort | Approved prediction | Actual and source | Difference |
|---|---|---|---|
| [Metric and window] | [Value] | [Result] | [Delta] |

## Vision Check

[Which named outcome moved? Distinguish its Signal from an early indicator. Check each affected persona and guardrail. What failed to improve?]

## Mechanism Check *(90-day review)*

**Original commercial prediction** · [Quote the approved RFC verbatim.]

**Score** · [Fired, Partial, Missed or Unscoreable. Write down the evidence, attribution and outside factors.]

Fired means the predicted mechanism worked. Partial means a weaker effect or a different path. Missed means no effect or the reverse. Use Unscoreable if the prediction was too vague or you can’t attribute the result.

For a partial result or miss, which assumption failed? Link the change to the [customer model](../../templates/product-spec.md#the-customer-model).

## Adoption

[Active accounts or users, trend and missing groups. Is the barrier discovery, onboarding, value or trust?]

## What We Heard

[Link the customer, support or sales evidence that explains or contradicts the numbers. Name the persona.]

## Recommendation

[Accelerate / Iterate / Pivot / Investigate / Stop. What evidence led to that choice? Next action, owner and date.]

## Review Cadence

Book the reviews when you ship. Check adoption at 30 days. At 60–90 days, assess the full bet and decide what to fund.

## Related

[Launch review checks](../gates.md#gate-3-launch-retro-check) · [Scoring predictions](../craft.md)
