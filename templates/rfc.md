---
title: Request for comments (RFC)
description: Propose one substantial change taking more than two weeks. For a smaller change, check whether a one-page brief or tracker entry will do.
# Doc-class keys (use exactly one):
#   serves: <job-spec-slug>     # ship-coupled RFC delivering a job; archives when shipped
#   backs: <invariant-slug>     # design record elaborating/defending an invariant; stays current
last_reviewed: 2026-07-10
icon: "📄"
---

# RFC: [Name]

For a smaller change, [check the size](../product-playbook/decision-framework.md) or use the [one-page brief](../product-playbook/templates/lightweight-brief.md). For a full proposal, link the standing [Job Spec](./job-spec.md) and set `serves` in the frontmatter. For a design record that defends an invariant, use `backs` instead. The proposal archives when shipped. The design record stays current.

## Status

| Field | Value |
|---|---|
| **Status** | Draft \| In Review \| Approved \| Building \| Shipped \| Archived |
| **Owner** | [Name] |
| **Approver** | [Name, role] |
| **Approval date** | YYYY-MM-DD |
| **Advances outcome** | [which named vision outcome this RFC moves] |
| **Serves job spec** | [link to the Job Spec it delivers against] |
| **Tracker** | [Link to project in your issue tracker] |

---

## TL;DR

[Three sentences. What job are we helping with? What will change for the customer and our headline measure? Which constraint matters most?]

## The Job

[Link to the agreed job. If you still need to frame it, describe the situation, person, progress and reason before proposing a build.]

- **Primary persona** · [Who does the work?]
- **Secondary personas** · [Who else feels the impact?]

## How Users Fail Today

Describe two or three moments when someone got stuck. If you have fewer than two with evidence, do more discovery.

- [Situation] · [What they tried, where it broke, what they did instead and the evidence.]
- [Situation] · [What they tried, where it broke, what they did instead and the evidence.]

## Competing Solutions

| Alternative | Why would someone keep using it? | Where does it fail? |
|---|---|---|
| [Competitor] | | |
| [Workaround] | | |
| Do nothing | | |

## User Success Modes

- **Behavioural signal** · [What do we expect someone to do? How will we observe it?]
- **Felt experience** · [How would they describe it? Where will we hear that?]
- **Headline metric** · [Measure, change, group and time window.]
- **Commercial mechanism** · [What changes in buying, renewal or expansion, by when and why? Required for Full Spec, optional for Lightweight. Score at the 90-day review.]
- **Leading indicators** · [What should we see within two weeks?]

## User Failure Modes

| Failure | What would the user experience? | Suspected cause | How will we know? |
|---|---|---|---|
| Hard | They can’t finish. | | |
| Soft | They finish but are worse off. | | |
| Silent | It looks successful and they’re still stuck. | | |
| Adoption | They never find or try it. | | |

- **Anti-patterns** · [What looks like success but isn’t? What looks like failure but isn’t?]
- **Pivot trigger** · [Which result, by when, would change the approach?]
- **Stop trigger** · [Which result would make us stop?]

## Guardrails

- **Quality** · [For each principle, what question must we be able to answer yes to?]
- **Performance and reliability** · [Limits and how to check them.]
- **Trust and safety** · [Permissions, data and reversibility.]
- **Invariants** · [Named limit and the test that proves it holds. Repeat for each.]
- **Out of scope** · [What have we ruled out?]

## Solution Space

- **Must** · [Required behaviour.]
- **Must not** · [Unacceptable behaviour and why.]
- **Free to vary** · [Which design and engineering decisions are open?]

## Evidence

[Up to three links, strongest first. Say what each shows and what’s missing.]

**Confidence** · [1–4 on the RICE scale. Why?]

## Bets & Risks

Link assumptions back to the [customer model](./product-spec.md#the-customer-model). At the [90-day review](../product-playbook/templates/post-launch-review.md), score the approved commercial prediction against what happened.

- **[LB]** · [If this belief is wrong the proposal fails. What would disprove it within 90 days? Repeat for each critical assumption.]
- **[S]** · [Supporting assumption and evidence.]

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| [Top risk] | | | |

## Rollout

Choose the [rollout](../guides/writing-an-rfc.md#rollout). Keep customer-visible changes behind a flag. Adapt the table to the release path and record evidence at each step.

| Phase | Audience | Flag state | Commitments | Exit criteria | Rollback |
|---|---|---|---|---|---|
| Private preview | 5–10 trusted accounts | ON for opted-in | No SLA, no price shown, Preview label | `[leading indicator]` moving, guardrails quiet, two-week read says widen | Flag OFF same day, no data left behind |
| Public preview | Opted-in customers | ON for self-selected | No SLA, indicative price shown, Preview label | Adoption ≥ X, no critical issues, pricing evidence in | Flag OFF with notice to opted-in |
| GA | All customers | ON by default | Standard SLA, price locked, label removed | Maintained for 30 days post-GA | Incident response only, then review |

The commitments column is the per-phase default from [Release Phases](../product-playbook/release-phases.md#what-each-phase-commits-us-to); change it here only with a reason. The [Launch Readiness Check](../product-playbook/gates.md#gate-2-launch-readiness-check) runs before each row.

**Instrumentation required before private preview:** the events here are the bottom rung of the [Measurement Chain](../anchors/measurement-chain.md), the layer that computes the Signal every rung above it depends on.
- [ ] Event: `[event name]` -- measures `[which success signal]`
- [ ] Dashboard: `[link]` -- covers headline + guardrails
- [ ] Guardrail alert: `[metric]` triggers if it crosses `[threshold]`
- [ ] Pricing hypothesis: `[price point]` on `[metric / model]`, paid by `[role]` -- indicative price shown in public preview, evidence read before GA

---

## Open Questions

- [Question] · [Owner, next action and date. Tag engineering, leadership, data, customer validation or team confirmation.]

## Related

- [RFC guide](../guides/writing-an-rfc.md) -- how to write this document
- [Product Vision](../anchors/product-vision.md) -- the anchor every RFC ties back to
- [Product Principles](../anchors/product-principles.md) -- the standards the solution must meet
- [Invariants](../anchors/invariants.md) -- the by-construction lines this work must not cross
- [Job Spec Template](./job-spec.md) -- the durable per-job outcome doc an RFC references
- [JTBD Guide](../guides/jtbd-guide.md) -- framing the job
- [Agentic Delivery](../guides/agentic-delivery.md) -- the verdict rule and the gates this RFC clears
- [Discovery](../product-playbook/discovery.md) -- the craft of gathering the evidence this RFC links out to
- [Post-Launch Review](../product-playbook/templates/post-launch-review.md) -- where this RFC's mechanism prediction and load-bearing assumptions get scored
- [Product Spec: the customer model](./product-spec.md#the-customer-model) -- the product-level model the assumptions trace to

---

**Last Updated:** YYYY-MM-DD
