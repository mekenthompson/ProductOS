---
title: How ProductOS fits together
description: Follow one product decision from a customer request through delivery to the point where the team changes its mind.
last_reviewed: 2026-12-13
---

# How ProductOS fits together

An agent can give me a working calendar before I've figured out why people are ringing each other. That bothers me more than how long the build takes.

ProductOS is the method I use to keep the reason for the work in front of everyone doing it. We write down what we think will change, turn it into something we can test, then go back to the customer. The same Markdown files work for people and agents.

## Follow the diagrams

Start anywhere. Each view follows a decision at [Tempo](../examples/tempo/README.md), a fictional scheduling company. The coloured panels show what the team would do with the evidence.

| Question | Explore | Keep the decision in |
|---|---|---|
| Whose problem comes first? | [Compare three accounts](./org-as-an-api.md) | [Job Links](../templates/job-links.md) |
| What gets less time? | [Compare the two plans](../examples/tempo/strategy/decisions/2026-04-22-gridline-integration-move.md) | [Decision record](../templates/decision-record.md) |
| How much work is justified? | [Change the stakes](../product-playbook/decision-framework.md) | [Strategy](../templates/strategy.md) and the [proposal](../templates/rfc.md) |
| Can two sites book the same person? | [Compare both builds](./agentic-delivery.md) | [Job Spec](../templates/job-spec.md) |
| What can we actually measure? | [Follow a booking](../anchors/measurement-chain.md) | [Product Spec](../templates/product-spec.md) |
| Does a single pilot count as a release? | [Change who has access](../product-playbook/gates.md) | [Release record](../product-playbook/templates/release-record.md) |
| What can sales promise? | [Compare release phases](../product-playbook/release-phases.md) | [Copy kit](../templates/copy-kit.md) |
| Do we invite more customers? | [Review the evidence](../product-playbook/templates/release-record.md) | [Tempo’s two-week decision](../examples/tempo/release-record.md) |
| What do we do next? | [Go round the Product Loop](../product-playbook/product-loop.md) | [Customer model](../templates/product-spec.md#the-customer-model) |

## When the team disagrees

I’d give the designer who watched the call the floor before we looked at the dashboard. Both can be right. We can see more bookings start in the new calendar and still have no idea why someone picked up the phone.

[See the decision from each seat at the table](../examples/tempo/README.md#what-id-ask-the-team). If you’re trying this in your own team, [decide who owns the call](../product-playbook/working-together.md) before you bring in an agent.

## What I keep in the repo

**The decisions people own.** The [vision](../anchors/product-vision.md) says who we serve. [Principles](../anchors/product-principles.md) tell the team what good work looks like. [Invariants](../anchors/invariants.md) rule out things the product must never allow. Our strategy can change without changing any of those.

**The job we agree on.** The Product Spec names the outcomes and lists the jobs. Each Job Spec describes one job in the customer's words. If we throw the calendar away tomorrow, a scheduler still has a shift to fill.

**The change we're making.** A request for comments (RFC) sets out a substantial proposal. Pull requests carry the implementation. An independent reviewer checks the work against the job. Before release, a person walks through the customer path.

**What we learnt.** The [Product Playbook](../product-playbook/README.md) covers research, product management, design and marketing. Each discipline makes a prediction it can check. Write the miss down where the next decision will happen.

## Start with one

[Try it on a request](./try-it.md), [choose a template](./templates.md) or [bring it into your repo](./adopting.md).
