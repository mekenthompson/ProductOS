---
title: Working example
---

# Working example

> [!SUMMARY]
> **This page answers:** which code sits behind each screen, what has run, and what engineering should review or replace.
> **Read this if you're:** in engineering, or about to pull a branch and run it.
> **Details Overview steps 3 and 4:** the MVP and what follows.
>
> - There is no working example in this fictional case ([Where it stands](#where-it-stands))
> - None of the three screens has run; each is a mock-up ([From screen to code](#from-screen-to-code))
> - A working example would need to show a stale answer and a conflict on a real account ([What engineering should challenge](#what-engineering-should-challenge))

## What it is, and what it isn't

**Working code on our production codebases, built to settle the experience. It isn't the build.** Every RFC carries one. This one doesn't yet.

| | What that means |
|---|---|
| **It is** | Real branches in the product repos, run locally on recorded production data. The pictures on [UI/UX](screens.md) would come from this code. |
| **Where it lives** | On working branches, pushed so anyone can pull the code, run it and share it. A working example needs no pull request: engineering may throw the code away. |
| **It's for** | Product and design. They try the screens, wording and interactions in the real product and change them in hours, before anyone commits to a build. |
| **It isn't** | The implementation. Engineering reviews it against the design and the objectives, then keeps, changes or replaces any part and builds it their way. |
| **What holds** | The [acceptance criteria](plan.md#acceptance-criteria) and the experience on UI/UX. How the code gets there is engineering's call. |

## Where it stands

**No branch has been built.** Tempo is a fictional company, so there is no product repo to build in.

| Stat | What it is |
|---|---|
| 0 | working branches |
| 0 of 3 | screens with a picture from running code |

## From screen to code

**Three screens on UI/UX, all mock-ups.** Each row links to its card.

| Screen on UI/UX | Tag | Branch | What ran |
|---|---|---|---|
| [Every screen](screens.md#how-to-read-these-screens) | [mock-up] | None | Nothing. The pictures are drawn. |

## Behind the screens

**Nothing sits behind the screens yet.** When engineering or product builds a working example, list one row per branch here.

| Branch | What it does | Phase |
|---|---|---|
| None | | |

## What engineering should challenge

**Nothing to challenge yet. A working example here would need to show three things.**

- **A stale answer.** What the scheduler sees when one site's roster is older than the freshness target.
- **A conflict.** The same instructor booked at two sites, on a real account's data.
- **A single-location account.** That nothing changes for it.

## What's missing

**Everything: no branch, and no picture from running code.**

- **No working example.** The dates on [Plan](plan.md#phases-and-dates) come from the gates, not from a build.

**How we know.** This is a fictional case, written to show the page set.
