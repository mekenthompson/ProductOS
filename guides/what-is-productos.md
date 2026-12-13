---
title: How ProductOS fits together
description: Follow one product decision from a customer request through delivery to the point where the team changes its mind.
last_reviewed: 2026-12-13
---

# How ProductOS fits together

An agent can give me a working calendar before I've figured out why people are ringing each other. That bothers me more than how long the build takes.

**If you’re doing this for the first time**, [take one customer request](./try-it.md). If you already know the job, [choose the document you need](./templates.md). You can use one part of ProductOS without rolling out the whole thing.

## Follow the diagrams

Each diagram follows a decision at [Tempo](../examples/tempo/README.md), a fictional scheduling company. Pick the question you have today.

- **What gets funded?** [Compare three accounts](./org-as-an-api.md) and [see what lost time](../examples/tempo/strategy/decisions/2026-04-22-gridline-integration-move.md).
- **What should we build?** [Size the change](../product-playbook/decision-framework.md) and [try booking one person twice](./agentic-delivery.md).
- **How would we know it worked?** [Compare what we can log with what we have to watch](../anchors/measurement-chain.md).
- **Can customers use it yet?** [Check what counts as a release](../product-playbook/gates.md) and [what sales can promise](../product-playbook/release-phases.md).
- **Do we invite more customers?** [Review the evidence](../product-playbook/templates/release-record.md) and [take the result back into planning](../product-playbook/product-loop.md).

## When the team disagrees

I’d give the designer who watched the call the floor before we looked at the dashboard. Both can be right. We can see more bookings start in the new calendar and still have no idea why someone picked up the phone.

[See the decision from each seat at the table](../examples/tempo/README.md#what-id-ask-the-team). If you’re trying this in your own team, [decide who owns the call](../product-playbook/working-together.md) before you bring in an agent.

## What I keep in the repo

**The decisions people own.** The [vision](../anchors/product-vision.md) says who we serve. [Principles](../anchors/product-principles.md) tell the team what good work looks like. [Invariants](../anchors/invariants.md) rule out things the product must never allow. Our strategy can change without changing any of those.

**The job we agree on.** The Product Spec names the outcomes and lists the jobs. Each Job Spec describes one job in the customer's words. If we throw the calendar away tomorrow, a scheduler still has a shift to fill.

**The change we're making.** Choose a tracker entry, a [one-page brief](../product-playbook/templates/lightweight-brief.md) or a [request for comments (RFC)](../templates/rfc.md) for a substantial proposal. Pull requests carry the implementation. An independent reviewer checks the work against the job. Before release, a person walks through the customer path.

**What we learnt.** The [Product Playbook](../product-playbook/README.md) covers research, product management, design and marketing. Each discipline makes a prediction it can check. Write the miss down where the next decision will happen.

## Start with one

[Bring one job into your repo](./adopting.md). The [agent skills](../skills/README.md) can interview you, draft the first version and help check the work. People own the decisions.
