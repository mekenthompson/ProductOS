---
title: "Job Links Example: Tempo"
description: "A worked Job Links file for Tempo's see-everyones-free-time-at-once job: the accounts that have it, the ARR riding on them, and the renewal dates that money is tied to, all kept out of the durable Job Spec."
sidebar:
  order: 6
serves: see-everyones-free-time-at-once    # the Job Spec this links to

reconcile_on: account_name                 # primary join key. fallback: email_domain
join_keys:
  feedback: "FB-1182, [FitClub]"           # feedback ticket id + account-tagged title
  support_domain: fitclub.example          # support keys off contact email domain
  slack_channel: "#cus-fitclub"            # shared customer channel slug
  crm_account: "FitClub"                   # CRM account name (the spine)
  crm_opportunity: "FitClub Renewal Q3"    # the live opportunity, if any
  usage_org: fitclub                       # analytics / product-usage org slug

contributing_accounts:
  - account: FitClub
    arr: 120000
    opportunity_type: Renewal
    renewal_date: 2026-09-30
    stage: Renewal
    demand_size: 24
    roadmap_priority: P1
    sentiment: improving                   # green since the cross-location milestone shipped
  - account: BrightSmile
    arr: 60000
    opportunity_type: Expansion
    renewal_date: 2026-11-15
    stage: Meeting Set
    demand_size: 11
    roadmap_priority: P1
    sentiment: at_risk                      # pressing on integration depth vs Gridline
  - account: CityCare
    arr: 0
    potential_arr: 35000
    opportunity_type: New
    renewal_date: null
    stage: Discovery
    demand_size: 6
    roadmap_priority: P2
    sentiment: neutral                       # third location slipped to Q4 2026

source_systems: [feedback, support, slack, crm, finance]
captured: 2026-05-06                          # snapshot date. it ages; re-run before you rely on it.
---

# Job Links Example: Tempo

These fictional accounts share a [job](./job-spec.md). The account fields above show what we knew when we made the call. Refresh the snapshot before using it again.

## Contributing accounts

Match feedback, support and sales records by account name. Check the email domain when names differ. Count feedback tickets under `demand_size`. Keep potential revenue separate until the customer signs.

## What the join returns

Check the next roster with FitClub before renewal. Then ask BrightSmile which integration would change its decision. We could miss the risk there if we simply counted requests. CityCare can wait until we know when the third site opens.

## Reconciliation notes

BrightSmile’s feedback arrived under two spellings. The shared email domain confirmed the match. We flagged accounts without a profile for someone to check.

[Blank Job Links](../../templates/job-links.md) · [Product Spec](./product-spec.md) · [Tempo strategy](./strategy/STRATEGY.md)
