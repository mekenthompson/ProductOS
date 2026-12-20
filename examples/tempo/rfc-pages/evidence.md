---
title: Evidence
---

# Evidence

## Sources

| ID | Claim it supports | Source | Date | Confidence |
|---|---|---|---|---|
| S1 | The job is interruption-reduction, not a prettier calendar. Schedulers phone sites and keep spreadsheets. | Five scheduler discovery interviews at FitClub and BrightSmile | Q4 2025 | Med (n=5) |
| S2 | "Can't see across locations" contacts are up 40% over two quarters, concentrated at 3+ location accounts. | Support ticket trend | Two quarters to Q1 2026 | High |
| S3 | Gridline is named in three of the last eight renewal calls, including FitClub's. | Renewal call notes | Q1 2026 | Med |
| S4 | Accounts, ARR, demand size and renewal dates behind the job. | [Job Links](../job-links.md) snapshot | 2026-05-06 | Med (ages quickly) |
| S5 | The job, its bar and its abandon signal. | [Job Spec](../job-spec.md) | 2026-02-12 | High |

## Assumptions to check

| Assumption | Customer impact if wrong | How we'll check |
|---|---|---|
| Schedulers ring to find who is free, not to negotiate cover. | The view finds a candidate but the phone calls continue. | Observe the next swaps in private preview and record the reason for each call. |
| We can keep the view current at the largest operator. | A stale slot, a double-booking, and lost trust. | Load test and conflict-rate alert. One confirmed stale booking stops the pilot. |
| Leave and contracted hours help us compete with Gridline. | We build enrichment buyers do not value. | Ask in renewal conversations before building it. |
| The baseline reconciliation-free rate is near the 30% view-origin figure. | We cannot tell if the view moved anything. | Pull the baseline at 3+ location accounts (D3). |

## Related

- [Job Spec](../job-spec.md): the durable job this RFC serves.
- [Product Spec](../product-spec.md): the `cross-location-visibility` outcome this RFC advances.
- [Single-file RFC](../rfc.md): the same content as one document.
- [RFC page templates](../../../templates/rfc-pages/index.md): the blank pages this set fills in.
- [Writing an RFC](../../../guides/writing-an-rfc.md): how to write one.
