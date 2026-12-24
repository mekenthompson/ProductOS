<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="branding/lockup-horizontal-reversed.svg">
    <img src="branding/lockup-horizontal.svg" alt="ProductOS" width="380">
  </picture>
</p>

# What will your customer do differently?

I'm Ken Thompson. ProductOS is how I run product with AI agents.

I want to come back to a change six weeks later and be able to answer three questions. What did we think the customer would do? What did they actually do? What are we changing as a result?

I keep those decisions in Markdown alongside the code. The team and the agent work from the same files. A different person can pick up the job and check the result without having to find the chat where we agreed on it.

**[Start with one request](https://theproductos.com/guides/try-it/)** · [See the diagrams](https://theproductos.com/guides/what-is-productos/) · [Choose a template](./guides/templates.md)

## Start with the last thing someone asked you to build

Take the request for a shared calendar in [Tempo](./examples/tempo/README.md), a fictional scheduling product.

| What we thought | What we checked | What changed |
| --- | --- | --- |
| If schedulers can see who's free, they'll stop ringing around. | We watched someone check the calendar and pick up the phone. | They needed to agree a swap. We held the rollout and went back to the calls. |

The [Job Spec](./examples/tempo/job-spec.md) records the bet. The [release record](./examples/tempo/release-record.md) explains the decision. That's the part I want a team to be able to repeat.

[What I’d ask the team](./examples/tempo/README.md#what-id-ask-the-team) · [What we funded and what got less time](./examples/tempo/strategy/decisions/2026-04-22-gridline-integration-move.md)

## What do I need to write?

If the team already agreed the job, link to it. Pick **one** way to scope the change with your Tech Lead.

| How much work? | Where the decision goes |
| --- | --- |
| Up to half a day | A tracker item. |
| More than half a day, up to two weeks | A [one-page brief](./product-playbook/templates/lightweight-brief.md). |
| More than two weeks | An [RFC](./templates/rfc.md) for approval and delivery. |

[Check the stakes](./product-playbook/decision-framework.md) before settling on a path. Every path still needs proof the job works and approval before customers get access.

The [13 templates](./guides/templates.md) cover different decisions. A call can stand on its own. Write up [research](./product-playbook/templates/research.md) when you have a question to test across the evidence. Keep the original prediction with the change so you can check it later.

## Use it in your repo

There’s nothing to install. [Adopt the method](./guides/adopting.md) at the depth your work warrants.

1. **Decide what matters.** People own the [vision](./anchors/product-vision.md), [principles](./anchors/product-principles.md) and [invariants](./anchors/invariants.md). [Strategy](./templates/strategy.md) records what gets funded now and what waits.
2. **Name the job.** The [Product Spec](./templates/product-spec.md) lists outcomes and jobs. A [Job Spec](./templates/job-spec.md) says what someone has to be able to do and how we'll know. An agent can interview you and draft it. You confirm the job.
3. **Give the agent a test.** [Delivery](./guides/agentic-delivery.md) includes independent review. Check the change advances an outcome, does the job, meets every principle and crosses no invariant. [Match the effort to the stakes](./product-playbook/decision-framework.md).
4. **Watch it in use.** [Release approval](./product-playbook/gates.md) is a separate decision. Use the [release record](./product-playbook/templates/release-record.md#two-week-read-ddmmyyyy) to check the prediction two weeks after each phase. The [post-launch review](./product-playbook/templates/post-launch-review.md) covers later investment decisions.

The [Product Playbook](./product-playbook/README.md) covers discovery, design, commercial decisions and learning. The [skills](./skills/README.md) and [operating contract](./AGENTS.md) tell agents how to work within those decisions.

For a real example, see [Switchroom's public jobs](https://github.com/switchroom/switchroom/tree/main/reference/jobs). Read the coverage notes as well as the scenarios. Its [delivery RFC is a page set](https://github.com/switchroom/switchroom/blob/main/reference/rfcs/durable-work-execution/index.md), with a Working example page that maps each screen to the code behind it.

## Work on this site

[theproductos.com](https://theproductos.com/) publishes the same Markdown through Starlight. Edit the source folders here. The entries in `src/content/docs/` are symlinks, apart from the homepage. The interactive examples live in `src/components/decisions.ts`.

Use Node 24 and run `npm ci`, then `npm run dev`. Check both builds with `CUSTOM_DOMAIN=theproductos.com npm run build` and `GITHUB_REPOSITORY=owner/ProductOS npm run build` with no custom domain set. The Pages workflow derives the project path for forks.

The build uses Astro’s unified Markdown processor to keep the repository links and callouts working. The npm override for `css-what` keeps the SVG optimiser on a patched parser. Remove it when SVGO and its selector dependency accept the patched version directly, then check `npm audit` and both builds.

[MIT licence](./LICENSE)
