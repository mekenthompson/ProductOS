---
title: Product Spec Template
description: Keep one per product. Set outcomes and measures here, then link the jobs that contribute to each outcome.
status: draft
anchors: [product-vision.md, product-principles.md, invariants.md]
---

# [Product]

## The product, in one line

[Who uses it and what can they do?]

## North Star

[Name one measure of customer progress. Define who counts, exclusions and window. Baseline → target by date. Why should this matter for retention or revenue?]

## Outcomes

Up to four. Only include outcomes with a measurable Signal.

### [outcome-slug]

[What changes for the customer? Why does it matter? Keep this slug stable for the Job Spec’s `serves` field.]

- **Signal** · [Metric, baseline → target by date, or binary rule with proof. How does it move the North Star?]
- **Guardrail** · [What must stay true?]

## The customer model

**Last revised** · [Date, changed belief, evidence and confidence out of four.]

Link the calls and studies. Record the pattern here. Mark guesses `[GUESS]` and flag critical claims with only one source. Research grades evidence.

- **PM** · [Who does the job, who pays, what triggers it and what does the workaround cost?]
- **Design** · [What have we watched them do? What pushes or attracts them, worries them or keeps them in a habit? Where do they give up?]
- **Marketing** · [Their words. Who champions, signs or vetoes? What objections matter?]
- **Research** · [Three to five critical assumptions. For each, link evidence and what would change our minds. Who checks the gaps and when?]

## How it functions, at a high level

[In three to six sentences, how do the parts work together?]

## The job index

- **Outcome slug** · Link the confirmed [Job Spec](./job-spec.md). What metric counts its leading behaviour? If it’s the Signal above, reference it by name.

Group by outcome. Link each active job once. Keep pending jobs without specs separate. An empty active index is fine at setup.

## Evidence & confidence

[How sure are we, out of four, that the outcomes drive the North Star? Link the evidence and name what would change the score.]

## Related

[Measurement chain](../anchors/measurement-chain.md) · [Discovery](../product-playbook/discovery.md)
