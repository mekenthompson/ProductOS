---
title: Which template do I need?
description: Pick the decision you need to make. See when a short note is enough, when to use a one-page brief and when to write an RFC.
last_reviewed: 2026-12-13
---

# Which template do I need?

Got a request? [Start with four lines](./try-it.md). If you already know the job, look for an existing [Job Spec](../templates/job-spec.md) before writing one.

If you’ve already written the answer, link to it. Keep a dated copy of the prediction you’re going to check, even if the target changes later.

## Give the team a job

<details>
<summary>How big is the change? <small>Tracker · One-page brief · RFC</small></summary>

Use the [size and risk of the work](../product-playbook/decision-framework.md) to choose **one** path with your Tech Lead. Each path still needs a clear job, evidence and the release checks.

- **Up to half a day** · A Quick Win can go in your tracker. Align with the Tech Lead or PM. No brief or RFC.
- **Over half a day to two weeks** · Use the [one-page brief](../product-playbook/templates/lightweight-brief.md). The PM and Tech Lead agree the scope and checks.
- **Over two weeks** · Write a [request for comments (RFC)](../templates/rfc.md), score the priority and get Head of Product approval. [See Tempo’s proposal](../examples/tempo/rfc.md). When many people need to align, or you built a working example first, write it as a [page set](../templates/rfc-pages/index.md) instead: markdown for agents, rendered to HTML for people. [See Tempo’s page set](../examples/tempo/rfc-pages/index.md).

</details>

<details>
<summary>What does the customer need to do? <small>Product Spec · Job Spec · Job Links</small></summary>

- [Product Spec](../templates/product-spec.md) · One per product. Set outcomes, measures and the list of jobs. [See Tempo’s outcomes](../examples/tempo/product-spec.md).
- [Job Spec](../templates/job-spec.md) · One per customer job. Describe what someone must be able to do and how to prove it. [See the shift example](../examples/tempo/job-spec.md).
- [Job Links](../templates/job-links.md) · Keep changing account evidence, revenue and renewal dates beside the job. [Compare three accounts](../examples/tempo/job-links.md).

</details>

## Work out what matters

<details>
<summary>What did customers actually do? <small>Customer call · Research · Ritual review</small></summary>

- [Customer call](../product-playbook/templates/customer-call.md) · Capture one person’s last attempt, their workaround and their own words.
- [Research](../product-playbook/templates/research.md) · Test a design or compare evidence across interviews, usage and other sources.
- [Ritual review](../product-playbook/templates/ritual-review.md) · Record a regular walkthrough of your own product, onboarding or a competitor.

</details>

<details>
<summary>What gets funded and what waits? <small>Strategy · Decision record</small></summary>

- [Strategy](../templates/strategy.md) · Choose where the team spends its time. [See the January plan](../examples/tempo/strategy/STRATEGY.md).
- [Decision record](../templates/decision-record.md) · Explain a material change to the plan, what gave way and why. [Compare April with January](../examples/tempo/strategy/decisions/2026-04-22-gridline-integration-move.md).

</details>

## Release and learn

<details>
<summary>Who gets access and what can we promise? <small>Release record · Copy kit</small></summary>

- [Release record](../product-playbook/templates/release-record.md) · One per phase. Record readiness and approval before switch-on. Return to it in two weeks to widen, hold or pull. [See Tempo’s pilot](../examples/tempo/release-record.md).
- [Copy kit](../templates/copy-kit.md) · Agree the claims you can support with evidence and use at this phase. [See Tempo’s positioning](./positioning-and-messaging.md).

</details>

<details>
<summary>Was it worth doing? <small>Two-week check · Post-launch review</small></summary>

- **Two weeks after each phase** · Update the [two-week section of the release record](../product-playbook/templates/release-record.md#two-week-read-ddmmyyyy). This includes the first two weeks of general availability.
- **At 30 and 90 days after general availability** · Use the [post-launch review](../product-playbook/templates/post-launch-review.md) for a Full Spec change. Decide whether to keep investing.

</details>

Use **Copy Markdown** on a template page to get the original file. Replace the prompts and check links after moving it. [Agent skills](../skills/README.md) can help you draft and review.
