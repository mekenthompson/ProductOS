---
title: "Working with an agent"
slug: skills
description: "Where the skills live, how to install them in Claude Code (or any agent harness), how they trigger, and which skill to reach for at each point in the loop."
sidebar:
  order: 0
---

# Working with an agent

I use an agent to ask the next question, write the draft and check the work. I still want to know which parts of the answer came from a customer and which parts we guessed.

## Keep the references together

Each of the eight folders contains a Markdown file called `SKILL.md`. Use **Copy Markdown** on a skill page or keep the [whole reference tree](../guides/adopting.md) together. To try one, point your agent directly at `product/method/skills/create-job-spec/SKILL.md` and ask it to interview you.

If you want automatic discovery, use your agent's supported skills directory. In Claude Code that can be `.claude/skills/`. Moving only the skill folders changes where their relative links point. From `.claude/skills/create-job-spec/SKILL.md`, for example, a template kept in the reference tree lives at `../../../product/method/templates/job-spec.md`. Copy any references inside the skill folder too.

Check the setup by asking the agent to show you the actual template, your product's anchors and the job index before it drafts anything.

## Invoke them

You rarely need to name a skill. Each one declares the natural phrasings it
triggers on, and Claude matches your ask against them:

- *"Write a job spec for this"* → [create-job-spec](./create-job-spec/SKILL.md)
- *"Write this up as an RFC"* / *"spec this initiative"* / *"make an RFC page set"* → [create-rfc](./create-rfc/SKILL.md)
- *"Define our outcomes and North Star"* → [create-product-spec](./create-product-spec/SKILL.md)
- *"Draft the H2 strategy"* / *"which jobs get capacity?"* → [create-strategy](./create-strategy/SKILL.md)
- *"Review this spec before we ratify it"* → [review-doc](./review-doc/SKILL.md)
- *"Update the job spec, the outcome changed"* → [amend-durable-doc](./amend-durable-doc/SKILL.md)
- *"Here's a pile of feedback, what jobs is it about?"* → [feedback-to-jobs](./feedback-to-jobs/SKILL.md)
- *"This works but the user's job didn't get done"* → [uat-ux-debug](./uat-ux-debug/SKILL.md)

In Claude Code you can also invoke one explicitly by name
(`/create-job-spec`, `/review-doc`, …).

Two behaviours to expect, by design:

- **The creation skills interview you.** One question at a time, until you
  and the agent share clarity, and they will not write the document until
  everything is agreed. A spec written from assumptions is worse than no
  spec, because the whole fleet anchors to it. Budget a conversation, not a
  one-shot prompt.
- **Ask for a second opinion.** [review-doc](./review-doc/SKILL.md) runs as
  a *separate fresh process* (never the author) and returns APPROVE /
  REQUEST_CHANGES / BLOCK with file:line citations;
  [amend-durable-doc](./amend-durable-doc/SKILL.md) refuses silent
  edits to ratified `job` / `outcome` / `stakes` lines and walks you through
  the decision record instead. That friction is the feature.

## Which skill, when

| You are… | Reach for |
|---|---|
| Turning raw feedback into jobs | [feedback-to-jobs](./feedback-to-jobs/SKILL.md) → drafts land unratified |
| Pinning down a job before any build | [create-job-spec](./create-job-spec/SKILL.md) |
| Naming the North Star, outcomes, and job index | [create-product-spec](./create-product-spec/SKILL.md) |
| Deciding which jobs get funded this period | [create-strategy](./create-strategy/SKILL.md) |
| Starting a ship-coupled initiative (> 2 weeks) | [create-rfc](./create-rfc/SKILL.md): one file, or a page set rendered to HTML for review |
| Gating any document before it's treated as ratified | [review-doc](./review-doc/SKILL.md) |
| Changing a ratified spec or an active strategy | [amend-durable-doc](./amend-durable-doc/SKILL.md) |
| Debugging a shipped miss from the user outcome | [uat-ux-debug](./uat-ux-debug/SKILL.md) |

Every creation skill exits through
[review-doc](./review-doc/SKILL.md), and durable-document edits route
through [amend-durable-doc](./amend-durable-doc/SKILL.md), but instructions alone do not enforce a merge block. Verify that your own review and merge controls are active. How that maps onto the
method's gates is the [operating contract](../AGENTS.md)'s job; how to
adopt the whole system is the [adopting guide](../guides/adopting.md)'s.
