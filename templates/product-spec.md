---
title: Product Spec Template
description: Keep one per product. Set outcomes and measures here, then link the jobs that contribute to each outcome.
status: draft
anchors: [product-vision.md, product-principles.md, invariants.md]
---

# [Product name] product spec

Use one Product Spec for the whole product. It owns the job index. If a change serves none of the outcomes below, go back to the decision about scope.

## The product, in one line

[Who uses this? What does it let them do?]

## North Star

Which single measure would tell us the [vision](../anchors/product-vision.md) is coming true?

- **Metric** · [Name.]
- **Definition** · [Who counts, what counts, what’s excluded and over what period?]
- **Now → target** · [Baseline] → [target] by [date].
- **Why this one** · [How does this reflect customer progress? Can we explain the relationship with retention and revenue?]

## Outcomes

Repeat this block for each outcome, up to four. If you can’t name a measurable Signal yet, keep the idea separate until you can.

### [outcome-slug]

[What can the customer now do? Why does it matter? Use a stable slug for the Job Spec’s `serves` field.]

- **Signal** · [Measure, baseline → target and date, or a binary rule with evidence of enforcement. How does it move the North Star?]
- **Guardrail** · [What must stay true while this improves?]

## The customer model

**Last revised** · [Date, what changed and the evidence that changed our minds.] **Confidence** · [1–4 and why.]

Product, design, marketing and research each contribute. Research grades the evidence. Mark guesses with `[GUESS]` and flag critical claims that rely on a single source.

- **Who hires the job** · [When does it happen? Who does the work? Who pays?]
- **Forces** · [What pushes them away from the old way, attracts them, worries them or keeps them in the habit? Give evidence for each.]
- **Workaround** · [What do they do now? Why is it hard to give up?]
- **Behaviour** · [What have we watched them do? Where do they stall? What won’t they tolerate?]
- **Language and buying** · [Their words. Who champions, evaluates, signs or vetoes? What objections have we heard?]
- **Economics** · [How do they make money? What costs them most? What does a bad month look like?]
- **What must be true** · [Three to five critical assumptions. For each, link the evidence and say what would change our minds.]
- **Known unknowns** · [How will we find out? Who will do it and by when?]

## How it functions, at a high level

[Use three to six sentences. Explain how the parts work together so a new team member understands the scope.]

## The job index

Group active jobs by outcome. Link each [Job Spec](./job-spec.md) once. Its leading indicator becomes a number here.

- **Outcome** · [Stable slug from above.]
- **Active job** · [Link to the agreed Job Spec.] **Metric** · [How do we count the behaviour? Which Signal does it move?]

**Pending jobs** · [List ideas without specs separately. Leave the active index empty until the first job is confirmed.]

## Evidence & confidence

[Link evidence for the connection between outcomes and the North Star. How confident are we on the 1–4 scale? What would change that assessment?]

## Related

[Principles](../anchors/product-principles.md) · [Invariants](../anchors/invariants.md) · [Measurement chain](../anchors/measurement-chain.md) · [Discovery](../product-playbook/discovery.md)
