---
title: Request for comments (RFC)
description: Propose one substantial change taking more than two weeks. For a smaller change, check whether a one-page brief or tracker entry will do.
# Doc-class keys (use exactly one):
#   serves: <job-spec-slug>     # ship-coupled RFC delivering a job; archives when shipped
#   backs: <invariant-slug>     # design record elaborating/defending an invariant; stays current
last_reviewed: 2026-12-20
icon: "📄"
---

# RFC · [Change]

For delivery set `serves` above and archive on shipment. A standing design record uses `backs` instead and stays current. [Smaller change?](../product-playbook/decision-framework.md) Built a working example first? The RFC can be [a set of linked pages](../guides/writing-an-rfc.md#can-an-rfc-be-a-set-of-pages).

## Status

| Field | Value |
|---|---|
| **Status** | Research \| Draft \| In Review \| Approved \| Building \| Shipped \| Archived |
| **Owner** | [Name] |
| **Approver** | [Name, role] |
| **Approval date** | YYYY-MM-DD |
| **Advances outcome** | [which named vision outcome this RFC moves] |
| **Tracker** | [Link to project in your issue tracker] |

## TL;DR

[Three sentences. What changes for the customer? Which measure moves? Which constraint matters most?]

## Today and after

[The main person's flow, step by step, using a real example. Mark the steps that change.]

| Step | Today | After |
|---|---|---|
| [Step] | [What happens today] | [What happens after] |
| Result | [The outcome today, with its cost] | [The outcome after] |

**What changes underneath:** [three to five technical changes in plain words, and what doesn't change.]

## The Job

[Link the agreed Job Spec. Who does the work and who else is affected?]

## How Users Fail Today

Give at least two evidenced moments. If you can’t, return to [discovery](../product-playbook/discovery.md). Cite the source IDs in Evidence below.

- [Situation · attempt · failure · workaround · source ID]
- [Situation · attempt · failure · workaround · source ID]

## Competing Solutions

[Link today’s alternatives. Why might a customer prefer a competitor, a workaround or doing nothing? Where does each fall short?]

## User Success Modes

- **Behaviour and experience** · [What will people do and say? How will we check?]
- **Headline metric** · [Link the dated Product Spec target. Specify this change’s cohort, window and expected movement.]
- **Two weeks** · [Earliest observable change and threshold.]
- **Commercial mechanism** · [What will change in buying, renewal or expansion, by how much, by when and why? Score this exact prediction at 90 days.]

## User Failure Modes

| Failure | What would a person experience? | Suspected cause | Detection |
|---|---|---|---|
| Hard | Can’t finish | | |
| Soft | Finishes worse off | | |
| Silent | Looks successful, still stuck | | |
| Adoption | Never finds or tries it | | |

[What might fool us in either direction? Which result by when means pivot? Which means stop?]

## Guardrails

[Each principle and its yes/no check. Each invariant and its test. Performance, reliability, permissions, data and rollback limits. What’s out of scope?]

## Solution Space

[What must this change do? What must it never do? Where are design and engineering free to choose? Link existing job requirements.]

## Screens to review

Optional. One card per key screen for design to challenge. [How to write it](../guides/writing-an-rfc.md#screens-to-review)

## Evidence

Up to three bullets with source IDs and links, strongest first. What’s missing? Link the [RICE assessment](../product-playbook/rice.md) and explain the Confidence score.

## Bets & Risks

- **[LB]** · Critical [customer assumption](./product-spec.md#the-customer-model). What would disprove it within 90 days? Repeat for each.
- **[S]** · [Supporting assumption and evidence.]
- **Risk** · [Likelihood, impact and mitigation.]

**Doors.** Mark each big choice one-way (hard to reverse once customers or data depend on it: a data model, an API contract, a price customers see) or two-way (a flag, a label, a layout). For each one-way door, say how it's held: a shadow run, a version, a gate.

| Door | The choice | Why | How we hold it |
|---|---|---|---|
| One-way | [Choice] | [What depends on it] | [How it's held] |

## Rollout

Add the [outcome UAT table](../guides/agentic-delivery.md#the-outcome-uat-table). Link rows to the Job Spec checks and include what stays unchanged for people outside the rollout.

[Choose a rollout](../guides/writing-an-rfc.md#rollout). Keep customer-visible changes behind a flag. Plan here. Keep actual approvals, exposure and results in each phase’s [release record](../product-playbook/templates/release-record.md).

| Phase | Audience | Flag state | Commitments | Exit criteria | Rollback |
|---|---|---|---|---|---|
| Private preview | 5–10 trusted accounts | ON for opted-in | No SLA, no price shown, Preview label | `[leading indicator]` moving, guardrails quiet, two-week read says widen | Flag OFF same day, no data left behind |
| Public preview | Opted-in customers | ON for self-selected | No SLA, indicative price shown, Preview label | Adoption ≥ [target], no critical issues, pricing evidence in | Flag OFF with notice to opted-in |
| GA | All customers | ON by default | Standard SLA, price locked, label removed | Maintained for 30 days post-GA | Incident response only, then review |

**What each step unlocks.** For each step, who it unblocks and the evidence, as facts. Say which steps stay internal and which reach customers.

| Step and when | What ships | Who it unlocks | Evidence | What's at stake |
|---|---|---|---|---|
| [Step] | [What ships] | [Accounts or segment, or "nobody yet"] | [Source ID] | [Revenue or deal, or "not stated"] |

Explain any change to [phase commitments](../product-playbook/release-phases.md#what-each-phase-commits-us-to). Run the [readiness check](../product-playbook/gates.md#gate-2-launch-readiness-check) before each phase.

Before private preview:

- [ ] [Events → measures, baseline and dashboard.]
- [ ] [Guardrail alert, threshold and action.]
- [ ] [Price, unit, model and buyer. Test indicative pricing in public preview and review evidence before GA.]

## Open Questions

[Question · owner · next action · date]

## Related

[RFC guide](../guides/writing-an-rfc.md) · [90-day review](../product-playbook/templates/post-launch-review.md)
