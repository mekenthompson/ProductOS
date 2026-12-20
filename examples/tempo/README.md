---
title: "Tempo: the Worked Example"
slug: examples/tempo
description: "A short introduction to Tempo, the fictional team-scheduling product, and a map of the worked set: strategy, product spec, job spec, job links, and RFC, in doc order."
sidebar:
  order: 1
---

# Tempo: the worked example

A scheduler needs someone to cover Saturday. We think that if she can see who's free across all the sites, she'll stop ringing around. Then we watch her use it.

Tempo, the companies and every result here are fictional. Start with the [two-week review](./release-record.md) if you want to know what we got wrong.

## What I'd ask the team

**Would you give this to the next customer?** I’d keep the five pilot accounts and hold there. Eight of the ten bookings we watched started in the new view. On five of those eight the scheduler still made a call. One was about trading shifts. We know what happened on that call. We don’t know about the other four.

- **Founder and product lead** · What loses a week if we keep working on this? [Compare the January and April plans](./strategy/decisions/2026-04-22-gridline-integration-move.md). We’ve funded work on leave data. We still need to find out if that matters to the buyer.
- **Product manager** · Sit with the people arranging the next five swaps. Ask what they needed from the call. Write down what would change your mind in the [release record](./release-record.md).
- **Designer** · A slot can say “free” and the person can still say no. Before you draw a swap button, watch how two people agree on Saturday. Where does the scheduler know it’s safe to stop looking? [Capture the last time it happened](../../product-playbook/templates/customer-call.md).
- **Engineer** · Two sites take the same slot. Show us what the second scheduler sees and how they recover. [Try the competing bookings](../../guides/agentic-delivery.md). The Tech Lead signs off on production readiness.
- **Research and analytics** · Which calls could the event log miss? Pair observation with the [booking measures](../../anchors/measurement-chain.md). Keep unknowns visible.
- **Sales, marketing and support** · We can show how to check availability. We can’t say the calls will stop. [Check the commitments for this phase](../../product-playbook/release-phases.md) before making a promise.

If you’ve just joined, tell me which part of that decision you’d challenge and what you’d check first. I want us to write down the miss while we can still learn from it. Scoring the prediction is separate from approving a release. Here’s [how we work together](../../product-playbook/working-together.md) and [what to expect in your first 90 days](../../product-playbook/product-handbook.md#first-90-days).

## Follow one job

1. [Strategy](./strategy/README.md) · Why fund cross-site scheduling now?
2. [Product Spec](./product-spec.md) · What do we believe about schedulers and their buyers?
3. [Job Spec](./job-spec.md) · Can someone fill a shift without chasing people?
4. [Job Links](./job-links.md) · Which accounts have the problem, and what's at stake?
5. [RFC](./rfc.md) · Which change will we try? What would stop us? The same RFC [as a page set](./rfc-pages/index.md), written for agents in markdown and [rendered for people](https://theproductos.com/examples/tempo/rfc-html/index.html).
6. [Release record](./release-record.md) · What did we see when we sat with a scheduler?

[Choose a template for your own product](../../guides/templates.md).
