---
title: Job Spec Template
description: Use this for a customer job you need to test. If a spec already describes that job, reuse it when the solution changes.
job: "[The job in the customer's words]"
outcome: "[The change they can observe]"
stakes: "[What goes wrong if we miss it]"
serves: "[outcome-slug]"
invariants: ["invariant-slug"]
---

# Job Spec · [Job]

Keep `job`, `outcome` and `stakes` stable. Changing any of them needs a [decision](./decision-record.md) and fresh ratification. Retiring an approach only needs a note.

## The job

**Struggling moment** · [What just happened? Where does the person get stuck?]

**Job story** · When [situation], I want to [progress] so I can [outcome].

## Today's alternatives

[What do they do today? What makes switching worth the effort?]

## The bet

[Which belief about this job, if wrong, would stop us?]

## Evidence & confidence

Up to three sources, strongest first. Explain confidence and flag guesses. Optional for small changes. Keep account data in [Job Links](./job-links.md).

## Measures of success

How does the customer’s behaviour change? What would we see first? Link the [Product Spec](./product-spec.md) metric and outcome Signal for targets.

## Good / bad

- **Good** · [What can someone now do unaided?]
- **Bad** · [What would leave them worse off?]
- **Silent failure** · [What looks successful while leaving them stuck?]

## What the job requires

- **Must** · [Verb-first capabilities.]
- **Won’t** · [What would we refuse to do?]

## Prove it

For each job and surface, including the silent failure, give the reviewer a runnable check.

- [Scenario or steps] · [Observable result] · [Invariant protected] · [Evidence or explicit coverage gap]

Keep these checks, their invariants and evidence or gaps here. Give each check a stable ID so the RFC’s [outcome UAT table](../guides/agentic-delivery.md#the-outcome-uat-table) can link to it and name the release phase.

**Fuzz seed** · [Vary timing, order, retries or partial failure. For probabilistic results, test a distribution against an agreed threshold and real outcomes.]

## Verdict

Done when [observable result demonstrated by the checks].

## Abandon signal

[What would someone still do, even if the solution worked perfectly, that would tell us we picked the wrong job?]

## Production-readiness

[For higher stakes, link engineering limits, checks, evidence and owner.]

## Related

[Link the current proposal, if any.] · [How to frame a job](../guides/jtbd-guide.md)
