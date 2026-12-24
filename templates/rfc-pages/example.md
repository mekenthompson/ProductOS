---
title: Working example
---

# Working example

<!-- Which code sits behind each screen, and what should engineering review or replace? Every RFC
     has this page. The working example is real code in the product's own repos, built to settle
     how the change looks, reads and behaves in the real product, so product and design get the
     experience right before anyone commits to a build. It is not the build: engineering reviews
     it against the design and the objectives, then keeps, changes or replaces any part.
     It lives on working branches, pushed so anyone can pull and run them. It needs no pull
     request, so never list a missing one as a gap. A gap is code that is not on a pushed branch,
     or not in a product repo. With no working example yet, keep the page: say so in "Where it
     stands" and say in "What engineering should challenge" what one would need to show.
     Budget: about 900 words on the surface (tables counted, Detail closed). -->

> [!SUMMARY]
> **This page answers:** which code sits behind each screen, what has run, and what engineering should review or replace.
> **Read this if you're:** in engineering, or about to pull a branch and run it.
> **Details Overview steps 3 and 4:** the MVP and what follows.
>
> - {{How many working branches, in which repos}} ([Where it stands](#where-it-stands))
> - {{How many screens have a picture from running code}} ([From screen to code](#from-screen-to-code))
> - {{The one place the example is wrong or unfinished}} ([What engineering should challenge](#what-engineering-should-challenge))

## What it is, and what it isn't

**Working code on our production codebases, built to settle the experience. It isn't the build.**

| | What that means |
|---|---|
| **It is** | Real branches in the product repos, run locally on recorded production data. The pictures on [UI/UX](screens.md) come from this code. |
| **Where it lives** | On working branches, pushed so anyone can pull the code, run it and share it. A working example needs no pull request: engineering may throw the code away. |
| **It's for** | Product and design. They try the screens, wording and interactions in the real product and change them in hours, before anyone commits to a build. |
| **It isn't** | The implementation. Engineering reviews it against the design and the objectives, then keeps, changes or replaces any part and builds it their way. |
| **What holds** | The [acceptance criteria](plan.md#acceptance-criteria) and the experience on UI/UX. How the code gets there is engineering's call. |

## Where it stands

**{{The takeaway, e.g. "Four working branches in two repos; nothing has run against a real database."}}** {{The date you read the branches.}}

| Stat | What it is |
|---|---|
| {{4}} | {{working branches, pushed}} |
| {{3 of 6}} | {{screens with a picture from running code}} |
| {{0}} | {{runs against a real database or a live API}} |

## From screen to code

**{{The takeaway, e.g. "Six screens: three have a picture from running code, two are read in code only, one has no code."}}** Each row links to its card.

| Screen on UI/UX | Tag | Branch | What ran |
|---|---|---|---|
| [{{Screen name}}](screens.md#how-to-read-these-screens) | [working example] | {{repo and branch}} | {{Ran locally at a commit, on which real record, on what date. Or "Read in code", or "No picture yet" and why.}} |

## Behind the screens

**{{The takeaway, e.g. "Two server branches do the work the screens show."}}** Sizes and what was checked are on [Plan](plan.md#the-working-example).

| Branch | What it does | Phase |
|---|---|---|
| {{repo and branch}} | {{…}} | {{MVP}} |

## What engineering should challenge

**{{The takeaway: the two or three places to read first.}}** Then the known gaps, each one a place the example is wrong or unfinished.

- **{{The gap}}.** {{What it means for the screens.}}

## What's missing

**{{The takeaway, e.g. "One screen has no code, and nothing has run on a real record."}}**

- **{{Code that is not on a pushed branch, or not in a product repo}}.** {{…}}
- **{{A screen with no code, or one read in code and never run}}.** {{…}}

**How we know.** {{Branches: read on the code host, date. What ran: the captions on UI/UX.}}
