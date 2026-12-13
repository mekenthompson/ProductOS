---
title: The notification went to the wrong people
description: A worked example of a passing test, a failed job and the evidence an independent reviewer needs before release.
last_reviewed: 2026-12-13
---

# The notification went to the wrong people

> “People kick off a big export and then just sit there refreshing the page. Can we ping their team when it’s done?”

Here's a fictional review. I'd start by asking the person making the request what they mean by “their team”. That one word changes the test.

## The job

The product owner confirms that the person who started the export and every intended member of the project need to know it finished. They should be able to close the tab and do something else.

The agent drafts the [Job Spec](../templates/job-spec.md) against the agreed outcome, `unattended-work`.

- **Success.** The owner and project team get a notice within ten seconds of completion on a surface they already use.
- **Limits.** Only intended recipients get it. Include the job name and owner. Leave the contents and results out.
- **Silent failure.** The delivery log says “sent” while the intended team still has no idea the export finished.
- **Invariant.** No message reaches someone the sender didn't address.

## The test passes. The job fails.

The reviewer starts an export, closes the browser and watches a message arrive in the workspace default channel in under ten seconds. The agent's test passed. Everyone in the company could see the message.

| Check | Verdict |
|---|---|
| Does this advance an outcome? | Yes. People should be able to leave a long job unattended. |
| Does it satisfy the job? | **No.** The job explicitly rules out outsiders. |
| Does it meet our standards? | Incomplete. The test only checked arrival. |
| Did we cross a hard limit? | **Yes.** We sent the notice to people outside the project. |

**Block the change.** A private message to the owner alone would fix the broadcast and still leave the team waiting.

## What I'd ask the reviewer to repeat

1. Start with an owner, two project members and an outsider. Close the tab. Check the time, recipients and message contents.
2. Repeat with no project channel. Deliver directly to the intended recipients. Check that everyone gets the message and nobody else does.
3. Repeat with an outsider in the channel. Use direct delivery again. If recipients can't be verified, stop delivery and surface the failure. A safe failure still leaves the job incomplete.

The agent should show the original build failing these cases and the revised build passing them. Someone else repeats the checks on the real surfaces. Product confirms the result and engineering checks production readiness before [release approval](../product-playbook/gates.md).

## Did we actually save anyone time?

Come back after two weeks. Ask someone to start the next export. Do they walk away or still sit there refreshing? If they still watch the tab, find out what they don't trust.

[Try this on your own request](./try-it.md) or [follow another job into a pilot](../examples/tempo/release-record.md).
