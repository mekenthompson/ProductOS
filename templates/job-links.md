---
title: Job Links Template
description: Keep account names, demand, revenue and renewal dates here. Update them without rewriting the customer’s job.
serves: "[job-slug]"
captured: "[YYYY-MM-DD]"
source_systems: []
reconcile_on: account_name
join_keys:
  feedback:
  support_domain:
  slack_channel:
  crm_account:
  crm_opportunity:
  usage_org:
contributing_accounts:
  - account: "[Name]"
    arr:
    potential_arr:
    opportunity_type: "[New / Renewal / Expansion]"
    renewal_date:
    stage:
    demand_size:
    roadmap_priority:
    sentiment:
---

# Job Links · [Job]

[Link to the Job Spec] · Keep this file beside it. Limit access to the people who should see account data.

## Contributing accounts

Use the fields at the top of this file. Repeat the account block once per match. Keep unsigned business in `potential_arr`. A blank means unknown. Demand counts feedback tickets for this job.

## What the join returns

[Which account needs attention first? What do the evidence and dates change about the order of work?]

## Reconciliation notes

[Match on account name, then check the email domain. Flag missing profiles or uncertain matches for a person. Record exceptions and refresh the snapshot before relying on it.]

[How to connect the evidence](../guides/org-as-an-api.md)
