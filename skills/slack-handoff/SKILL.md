---
name: slack-handoff
description: "Trigger: Slack handoff, session closeout, next-agent prompt. Save session context to Obsidian and send a short handoff to the user's Slack self-DM."
license: Apache-2.0
metadata:
  author: PedroEdu6786
  version: "1.1"
---

# Slack handoff

## Activation Contract

Use for `/skill:slack-handoff [task]` or when the user wants to close out the current conversation with a durable Obsidian handoff and a Slack message to themselves. Use the optional task as the next agent's assignment.

## Hard Rules

Use the current conversation, not Slack history. Send only to the authenticated user's Slack self-DM. Do not launch an agent or close the session. Omit secrets and unnecessary sensitive details. Do not claim unverified results or overwrite existing notes.

## Decision Gates

- If the assignment or vault destination cannot be determined from the session, ask for the missing information before writing or sending. Review stays read-only unless the user requests changes.
- If the note cannot be written or verified, stop before contacting Slack. If Slack fails, keep the note and report the failure; do not claim delivery or retry an uncertain send.

## Execution Steps

1. Resolve the vault and project from the current work. Prefer a confirmed folder from the conversation; otherwise use the vault and existing project/change routing in [the Obsidian storage contract](../_shared/sdd-obsidian.md). Follow the vault conventions. Do not invent a project location.
2. Create a new dated Markdown handoff in that folder. Capture the goal and scope, work completed, decisions and rationale, relevant artifacts and exact refs, checks and results, blockers or unknowns, and the first next step. Verify the file exists and build its Obsidian link.
3. Compose the short Slack message below. For an unreviewed message, create a self-DM draft via Slack MCP and ask the user to approve the exact text. After approval, send it to the self-DM with `slack_send_message`. Do not search Slack history; use the connector's authenticated self-DM destination.

## Output Contract

Make the Slack message itself a ready-to-paste prompt:

- **Handoff: [project or ticket] — [topic]**
- **Task for the next agent:** [direct instruction, scope, and expected result]
- **Status:** [where things stand now]
- **Evidence:** [target refs, check results, links, and material checks not run]
- **Blocker:** [only if applicable; impact and what would unblock it]
- **Where we left off:** [stop point and first step]
- **Full handoff (Obsidian):** [verified note link and readable vault-relative path]

After sending, return the Obsidian note link and Slack permalink. If approval is pending, say it is a draft, not sent.
