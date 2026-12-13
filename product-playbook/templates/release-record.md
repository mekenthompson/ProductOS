---
title: Release Record Template
description: Use one record per release phase. Start before anyone gets access. Come back in two weeks to decide whether to widen, hold or pull.
last_reviewed: 2026-12-13
icon: "📋"
---

# [Release] · [Private preview / Public preview / GA]

**Path** [Quick Win / Lightweight / Full Spec] · **Launch owner** [PM or Tech Lead if no PM]

**Plan** [Link the tracker item, brief or approved RFC rollout row with audience, exit conditions, commitments and rollback. Record any approved differences.]

## Why this phase, and why now

[Small or material? Which question should this audience answer?]

## Measures

[Link the Job Spec checks and the dated targets and guardrails. What will trigger a hold, rollback or customer call?]

## Pricing hypothesis

Link the agreed price, unit, model and buyer or record them here if absent. What have we learnt since? Keep preview commitments within the [phase rules](../release-phases.md).

## Launch Readiness Check

Link evidence or explain why a line is inapplicable. An unresolved line stops release. [Full check and phase requirements](../gates.md#gate-2-launch-readiness-check).

- [ ] Customer job passed on the real path, independently of unit tests. Name the reviewer and result. Check preview labels in product and docs. Use a real account. The PM walks private preview. At GA use someone outside the build team.
- [ ] Tests and regressions passed.
- [ ] Switch off and back on in production without data loss.
- [ ] Live events, baseline and guardrails checked. Link the dashboard.
- [ ] Monitoring owner named through the two-week read, with end date.
- [ ] Support lead confirms readiness and escalation path.
- [ ] Sales has seen it working and confirms audience, limits and permitted commitments.
- [ ] Marketing confirms materials and date or records no launch.
- [ ] Price hypothesis documented before preview. Evidence and locked price before GA.
- [ ] Engineering signs off on production readiness for the stakes.
- [ ] Product principles checked. Link the verdict and invariant checks.
- [ ] Architecture documented.
- [ ] Demo ready.
- [ ] Preview feedback summarised for public preview and GA.
- [ ] Release notes, changelog and customer documentation ready for GA.
- [ ] Copy kit matches the shipped product at GA.
- [ ] Approver watched the live walkthrough. Link written approval, name and date. Head of Product, or PM and Tech Lead with written delegation for a small release.

Book the two-week review before switching on.

## Switched on

[Actual audience and date · preview label where applicable · two-week review booked for]

## Two-week read (DD/MM/YYYY)

- **Result** · [Actual vs agreed target. Any guardrail or abandon signal?]
- **Preview pricing** · [Right / Over / Under and evidence.]
- **Prediction** · [Fired / Partial / Missed / Unscoreable and why.]
- **Decision** · [Widen / Hold / Pull · owner and next check. Widening requires fresh approval.]

## Related

[Post-launch review](./post-launch-review.md) for later investment decisions.
