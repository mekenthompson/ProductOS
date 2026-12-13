---
title: Job Spec Template
description: Use this for a customer job you need to test. If a spec already describes that job, reuse it when the solution changes.
job: "[The job in the customer's words]"
outcome: "[The change they can observe]"
stakes: "[What goes wrong if we miss it]"
serves: "[outcome-slug]"
invariants: ["invariant-slug"]
---

# Job Spec · [job]

Keep the job, outcome and stakes stable. If the implementation changes, say what you retired. If the job itself changes, record the decision and get it confirmed again.

A line per section can be enough for a small change. Expand the evidence, tests and operational checks as the risk increases. Keep account names, revenue and renewal dates in [Job Links](./job-links.md).

## The job

**Struggling moment** · When [trigger], [person] gets stuck because [what happens today].

**Job story** · When [situation], I want to [make progress] so I can [outcome]. Add a second story only if the job differs.

## Today's alternatives

- **Today they** [describe the workaround, competing product or decision to live with it].
- **The bar** · [Why does that work well enough? What would make switching worthwhile?]

## The bet

**This job assumes** [one belief we can test]. If that’s wrong, [what changes about the job?].

## Evidence & confidence

Optional for a small change. Link up to three sources, strongest first. Mark guesses.

- **Evidence** · [What did we observe? Where?]
- **Confidence** · [1–4 on the RICE scale, with a reason.]

## Measures of success

- **Mechanism** · [How will this change what the person does?]
- **Leading indicator** · [Earliest behaviour we can observe.]
- **Where the number lives** · [Link to the Product Spec metric and outcome Signal. Put targets there and instrumentation in the RFC.]

## Good / bad

**Good looks like**

- [What can someone now do without help?]

**Bad looks like (never ship this)**

- [What would leave them worse off?]
- **Silent failure** · [What might look successful while leaving the person stuck?]

## What the job requires

**Must be able to**

- [Start with a verb. Describe the capability. Leave technical choices to the team.]

**Won't**

- [What would we refuse even if someone asked for it?]

## Prove it

Give the reviewer a runnable check for every surface, including the silent failure. If a test is missing, mark the coverage gap. A plan alone can’t prove the job.

- **[Job × surface]** · [Scenario path and steps]. **Watch** [observable result]. **Invariant** [named limit]. **Result** [evidence or gap].
- **Silent failure** · [Reproduce the misleading success. What would expose it? Which limit applies?]

**Fuzz corpus** · [For higher stakes, vary timing, retries, order and partial failure. For probabilistic outcomes, test the distribution against an agreed threshold and real outcomes.]

## Verdict

**Done when** [one observable result the scenarios above demonstrate].

## Abandon signal

**We named the wrong job if** [what people still do even when our solution works exactly as intended].

## Production-readiness

Optional where risk is low. [Which reliability, performance, availability or security checks does engineering need? Who owns the evidence?]

## Related

[Frame the job](../guides/jtbd-guide.md) · [Product Spec](./product-spec.md) · [Delivery](../guides/agentic-delivery.md) · [Write an RFC](../guides/writing-an-rfc.md) · [Discovery](../product-playbook/discovery.md)
