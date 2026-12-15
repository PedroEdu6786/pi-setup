# SDD artifact storage — Obsidian

## Required contract

Read this contract when a workflow such as Factory uses Obsidian for change artifacts. Obsidian is the canonical store for those documents; the working repository remains the source for code, tests and runtime configuration. Never create repository-local `specs/`, `.claude/specs/` or `openspec/` documentation for an Obsidian-backed change, duplicate vault notes into the repo, or silently fall back to another backend. Preserve the workflow's phase boundaries, approval gates, requirement IDs, templates, and verification rules.

## Resolve once, pass explicitly

1. For Palace work, select the new Palace Library with the machine-local `palace-librarian` binding or a caller-authorized new library root. Open its Overview and Filing Guide first. The old Palace vault is never a write destination, even if an earlier handoff points there; consult it read-only for a gap and propose a selective adaptation for approval. If the new library is inaccessible, stop rather than falling back for writes. For non-Palace work, require an explicitly authorized vault and read its conventions; no vault is assumed.
2. Resolve the repository to its existing project folder using project indexes, aliases, and repository identity. Palace uses `Projects/<Project>/`; IntelligenceContract / IntelligenceContract2 / IC2 and worktrees resolve to `Projects/IntelligenceContract`, and BillingService to `Projects/BillingService`. Do not assume any other project is Palace-owned; ask if ambiguous. For non-Palace work use the selected vault’s layout.
3. Resolve one feature, bug, refactor or other change. Reuse its existing folder by ticket ID or confirmed slug. New work lives at `<project-dir>/Changes/<ticket-id>-<slug>/`, omitting the ticket prefix when none is supplied. Use a short filesystem-safe kebab-case slug; preserve ticket IDs as given. Never invent a ticket or rename a folder automatically when a ticket is added later. If several candidates match, ask; modification time alone is not evidence of active work.
4. Define absolute `VAULT_ROOT`, `PROJECT_DIR`, `CHANGE_DIR` and `REPO_ROOT`. Pass these plus ticket identity and this contract's absolute path to every delegated phase. Subagents must use those resolved paths, not rediscover a project from their working directory. Artifact paths resolve under `CHANGE_DIR`; code/test paths resolve under `REPO_ROOT`. Do not switch shell working directory to the vault for code execution.

## Layout and navigation

```text
<project-dir>/
  index.md                         # existing project entry point
  Changes/
    <ticket-id>-<slug>/
      index.md                     # change hub: identity, links, status
      requirements.md              # informal brief, when phase is used
      spec.md
      plan.md                      # generic pipeline
      tasks.md
      tasks/phase-N.md             # only for a large task list
      implementation.md            # observed phase/checkpoint results
```

Create only artifacts needed by phases actually run; do not fabricate completed phases or approvals. This contract does not change BillingService-specific workflows or standalone Planning Council.

Before writing, resolve the destination (including symlinks) inside the authorized new vault and work scope. On first write create the change hub and add one relative link from the project’s Changes index (or the index required by the selected vault). Preserve all other content. If the confirmed project has no index, create a minimal one and link it from its existing parent index; ask if no appropriate entry point exists. The hub links back to the project and to artifacts that actually exist. Preserve user-authored sections; update links idempotently.

## Note metadata and knowledge links

Prepend valid YAML frontmatter to each new SDD note (before the phase's unchanged Markdown body):

```yaml
---
title: "<human-readable title>"
description: "<one-line purpose>"
tags: [sdd, feature] # bug/refactor/change instead of feature as appropriate
created: YYYY-MM-DD
updated: YYYY-MM-DD
project: "<canonical project name>"
change: "<stable folder name>"
artifact: "spec" # index, requirements, plan, tasks, etc.
status: "draft" # reflect actual state; never imply approval
tickets: []
---
```

Populate `tickets` with known ticket URLs/IDs, or leave it empty. Use the actual current date, quote/escape strings, preserve `created` on updates, and update only edited notes. The hub owns overall lifecycle status; phase notes report their own state. Frontmatter is discovery metadata, not proof of approval.

Add exactly one `Scope and evidence` section to each curated note: Scope (project/change), Evidence (ticket, agreed requirement, inspected source revision/path or actual test result), Review limits (unknowns/unverified claims). Keep implementation-specific findings separate from reusable principles.

In the hub maintain concise sections for Summary, Status and open questions, Artifacts, Tickets, Related changes, Concepts and knowledge, and Scope and evidence. Use relative standard Markdown links to concrete vault files/headings (the current vault convention), not ambiguous basename-only links. External tickets use their supplied URLs; preserve a bare ID as text if its URL is unknown. Do not invent URLs, relationships or empty concept notes.

Search the project's existing notes and relevant reusable resources for meaningful related features, bugs, decisions and concepts. Link only relevant, verified targets, with a short explanation of the relationship; there is no link quota. Reuse the canonical concept explanation rather than copying it into every change. If new reusable knowledge genuinely emerges, create a concise evidence-backed note in the appropriate existing knowledge area, link it from its index and the change hub, and link back to the source change. Do not reorganize unrelated vault material.

## Resume, migration and completion

- Load canonical artifacts directly from `CHANGE_DIR` and preserve their stable FR/TR/AC/task IDs. Read full contents unless the phase explicitly defines a narrower read scope (for example, only the current task phase and its acceptance criteria). Do not treat search previews, Engram summaries or chat as substitutes for canonical notes.
- If only artifacts in a legacy vault, repository, or Engram exist, explain what was found and ask before migrating. Migration copies selected artifacts, fixes links and verifies content; never deletes originals without separate authorization. If vault and legacy versions conflict, ask which version to retain.
- Keep the same change folder through completion. Mark verified completion in the hub; do not move it and break links. Blocked or failed verification cannot become complete.
- Implementation phases update task checkboxes in the vault and append actual checkpoint evidence to `implementation.md` (commands, outcome, AC IDs, blockers; no secrets or fabricated passes). Do not commit, push or sync the vault automatically.
- Return absolute artifact paths and a usable hub link: `obsidian://open?vault=<URL-encoded-vault-folder-name>&file=<URL-encoded-vault-relative-index-path-without-.md>`. Preserve each phase's concise summary and next-step contract; pass the same `CHANGE_DIR` to the next phase.
