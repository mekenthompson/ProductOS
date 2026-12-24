---
title: Adopt ProductOS
description: Start with one request, keep a working set of Markdown files in your repo and give your agent a job it can test.
last_reviewed: 2026-12-13
---

# Adopt ProductOS

I'd start with the last change that passed every test and still left a customer stuck. You already know where to look for the gap.

## 1. Try it on one request

[Write down the job](./try-it.md), what could fool you into thinking it worked and how you'd check. Ask someone else to try it. Use a recent customer call or [try the shift example](../examples/tempo/README.md). If you’re evaluating the method with your team, stop here and compare answers before you change how you work.

## 2. Keep one reference copy

ProductOS is Markdown. You can use it without an agent. Keep the instructions separate from your product's decisions so you can update one without overwriting the other.

For a first team setup, copy these from the [source repo](https://github.com/mekenthompson/ProductOS) into a new directory such as `product/method/`. Preserve the relative paths.

```text
product/
  method/                 reference copy
    AGENTS.md
    anchors/
    examples/
    guides/
    product-playbook/
    skills/
    templates/
  anchors/                your own vision, principles and invariants
  product-spec.md
  jobs/
  rfcs/
```

If you take a single [template](./templates.md) instead, **Copy Markdown** keeps the fields at the top. Replace prompts, update links for the new location and remove unused guidance. Check each link from the file you will actually use.

## 3. Write the three anchors

People own these calls. For each one, try naming a change you'd reject because of it.

- [Vision](../anchors/product-vision.md) · Who are we here for, and what should get better?
- [Principles](../anchors/product-principles.md) · What would make us send the work back?
- [Invariants](../anchors/invariants.md) · What must be impossible, even if it would save us time?

Keep [strategy](./strategy-as-code.md) alongside them. It's where you say which jobs get capacity this period.

## 4. Give one job a home

Use the [Product Spec](../templates/product-spec.md) to name the outcomes, measures and what you believe about the customer. Keep jobs awaiting a spec in a separate pending list. You can review the product before any jobs are active.

Write the first [Job Spec](../templates/job-spec.md). Once you’ve confirmed it, link it from the active job index alongside the metric it moves. Review both changes together. The [product](../skills/create-product-spec/SKILL.md) and [job](../skills/create-job-spec/SKILL.md) skills can interview you one question at a time.

## 5. Run the work

Merge the relevant instructions into your existing agent guidance. For the layout above, start here.

```text
Read product/method/AGENTS.md for the delivery rules.
Use product/anchors/ and product/product-spec.md for our actual decisions.
Read the relevant job in product/jobs/ before proposing a change.
Use product/method/skills/ and product/method/templates/ as references.
Ask me to confirm the job. Never change our anchors on my behalf.
Name the customer outcome, the hard limits and how you will test them.
Bring back the result of an independent review and the evidence from the real path.
```

[Choose a path](../product-playbook/decision-framework.md). A small label change can skip the RFC. A few days of work can use the [one-page brief](../product-playbook/templates/lightweight-brief.md). For substantial work use [create-rfc](../skills/create-rfc/SKILL.md). Run the [delivery checks](./agentic-delivery.md) at the depth the stakes warrant.

Give [review-doc](../skills/review-doc/SKILL.md) to a separate reviewer. Wait for approval. Changing a ratified job, outcome or stakes needs a [recorded decision](../skills/amend-durable-doc/SKILL.md). Agent instructions alone cannot block a merge. Check what your own tooling enforces.

Before customers get access, walk through the [release checks](../product-playbook/gates.md). Book the two-week review. [Tempo’s pilot](../examples/tempo/release-record.md) shows why that appointment matters.

For a real reference, see [Switchroom's jobs](https://github.com/switchroom/switchroom/tree/main/reference/jobs). Each file distinguishes intended behaviour from available evidence. Its [delivery RFC](https://github.com/switchroom/switchroom/blob/main/reference/rfcs/durable-work-execution/index.md) is written as a page set.
