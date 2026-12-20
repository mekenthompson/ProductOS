---
title: Evidence
---

# Evidence

> [!SUMMARY]
> **This page answers:** where each claim comes from, and what we still need to check.
> **Read this if you're:** checking a number or a claim.
>
> - "Can't see across locations" contacts are up 40% over two quarters (S2) ([Key numbers](#key-numbers))
> - The assumption that matters most: schedulers ring to find who is free, not to negotiate cover ([Assumptions and gaps](#assumptions-and-gaps))
> - The biggest gap: the baseline reconciliation-free rate isn't measured yet (D3) ([Assumptions and gaps](#assumptions-and-gaps))

## Key numbers

**Four numbers carry the case, from interviews, tickets, renewal calls and one account snapshot.** The numbers the other pages rely on, each with its source ID.

| Number | What it means | Source |
|---|---|---|
| 5 interviews | Scheduler discovery interviews at FitClub and BrightSmile | S1 |
| Up 40% | "Can't see across locations" contacts over two quarters, concentrated at 3+ location accounts | S2 |
| 3 of the last 8 | Renewal calls that named Gridline, including FitClub's | S3 |
| $120,000 and $60,000 | ARR at stake: FitClub (renewal 2026-09-30) and BrightSmile (expansion, 2026-11-15). $35,000 CityCare is potential. | S4 |

## Assumptions and gaps

**Four assumptions matter, and the baseline gap (D3) blocks reading the result.** What we assume, what it costs if we're wrong, and what we don't know yet.

| Assumption or gap | Customer impact if wrong | How we'll check |
|---|---|---|
| Schedulers ring to find who is free, not to negotiate cover. | The view finds a candidate but the phone calls continue. | Observe the next swaps in private preview and record the reason for each call. |
| We can keep the view current at the largest operator. | A stale slot, a double-booking, and lost trust. | Load test and conflict-rate alert. One confirmed stale booking stops the pilot. |
| Leave and contracted hours help us compete with Gridline. | We build enrichment buyers do not value. | Ask in renewal conversations before building it. |
| The baseline reconciliation-free rate is near the 30% view-origin figure. | We cannot tell if the view moved anything. | Pull the baseline at 3+ location accounts (D3). |

## Sources

**Five sources: interviews, a ticket trend, renewal notes, an account snapshot and the Job Spec.** Every source the pages cite, with an ID the other pages use.

> [!DETAIL] Detail: all sources
> | ID | Claim it supports | Source | Date | Confidence |
> |---|---|---|---|---|
> | S1 | The job is interruption-reduction, not a prettier calendar. Schedulers phone sites and keep spreadsheets. | Five scheduler discovery interviews at FitClub and BrightSmile | Q4 2025 | Med (n=5) |
> | S2 | "Can't see across locations" contacts are up 40% over two quarters, concentrated at 3+ location accounts. | Support ticket trend | Two quarters to Q1 2026 | High |
> | S3 | Gridline is named in three of the last eight renewal calls, including FitClub's. | Renewal call notes | Q1 2026 | Med |
> | S4 | Accounts, ARR, demand size and renewal dates behind the job. | [Job Links](../job-links.md) snapshot | 2026-05-06 | Med (ages quickly) |
> | S5 | The job, its bar and its abandon signal. | [Job Spec](../job-spec.md) | 2026-02-12 | High |

## Related

**The durable home of the job is the Job Spec.** Links up to the specs this RFC serves.

- [Job Spec](../job-spec.md): the durable job this RFC serves.
- [Product Spec](../product-spec.md): the `cross-location-visibility` outcome this RFC advances.
- [Single-file RFC](../rfc.md): the same content as one document.
- [RFC page templates](../../../templates/rfc-pages/index.md): the blank pages this set fills in.
- [Writing an RFC](../../../guides/writing-an-rfc.md): how to write one.
