---
name: "tasks"
description: "Trigger: /tasks, break an SDD plan into tasks. Read the Obsidian change plan; save dependency-ordered tasks with exact repo paths and acceptance checkpoints alongside it."
---

## Runtime adaptation

Use this workflow within the current user request and repository scope. User instructions and existing authorization take precedence over inherited workflow defaults. Use the current runtime's tools and capabilities; do not assume Claude-specific hooks are installed.

Use available file/search/shell tools for Read, Write, Edit, Glob, Grep, and Bash. Resolve slash-skill references through the import catalog; they are skill names, not shell commands. Delegate only when the current user or applicable workflow authorizes it and the runtime supports it; never claim a simulated role is an independent agent. In Pi, read `../_shared/sdd-model-routing-pi.md` and dispatch this phase with `model: "openrouter/anthropic/claude-sonnet-5.5"`. Follow its preflight, asynchronous delegation, and execution-role rules; do not silently inherit the parent or bundled agent model. Check actual connector availability before using MCP tools; report a missing dependency without claiming it ran. Importing this skill does not authorize publishing, messaging, deployments, or database writes. Store SDD documentation in Obsidian according to the required storage contract below; keep code and tests in the repository.

Claude hooks and automatic session binding are not installed. For Engram, use the configured `engram` MCP server or its CLI with the current project; use the session contract exposed by those tools. Never run `engram setup claude-code` as a Codex repair step.

## Required storage contract

Before reading artifacts or delegating, read `../_shared/sdd-obsidian.md` relative to this skill directory. Resolve `VAULT_ROOT`, `PROJECT_DIR`, `CHANGE_DIR` and `REPO_ROOT`; reuse the project-scoped change hub with ticket and knowledge links. Pass these paths and the contract's absolute path to the subagent. Its rules govern storage, metadata, navigation and legacy migration; never write SDD notes into the code repository. Task code/test paths remain relative to `REPO_ROOT`, not the vault.

# /tasks — Plan → Executable Task List

Step 3 of the SDD pipeline: `/spec → /plan → /tasks → /implement`.

## Execution — run in an isolated subagent
In Pi, invoke with `/skill:tasks`. Unless already assigned the SDD execution role, dispatch via `subagent` with `model: "openrouter/anthropic/claude-sonnet-5.5"`, `cwd: REPO_ROOT`, and no `agent` default. Pass this skill's absolute path and brief, the user's request, resolved storage paths, and the execution-role marker defined in the shared routing contract. End the turn and rely on automatic completion delivery; do not poll. Relay ONLY the subagent's return summary. If already assigned the execution role, execute the brief directly; do not redispatch. The task list lives on disk, keeping the main thread's context flat.

Everything below is the subagent's brief.

## Purpose
Read a plan produced by `/plan` and decompose it into a granular, ordered,
executable task list — each task naming the exact file(s) to change and tracing
to the plan phase and spec requirements it satisfies. Do NOT write code (that's
`/implement`). The reader is `/implement` and future-you.

## Input
The source of truth for HOW is the plan at `<CHANGE_DIR>/plan.md`; also read
`<CHANGE_DIR>/spec.md` for acceptance criteria and requirement IDs. Resolve the
change by supplied ticket, slug or explicit active context; ask if ambiguous,
never choose by modification time alone. Do not re-litigate the plan — decompose it.

## Explore surgically (token discipline)
Read the codebase only to resolve EXACT file paths and existing structure for
each task:
- Prefer targeted search (grep/glob) over opening files wholesale.
- Read only the sections you need, not entire large files.
- Stop once you can name the real files each task touches — you are planning
  edits, not auditing the repo.
- Never load generated files, lockfiles, or vendored dependencies.

## The boundary (most important rule)
Produce the task list, NOT the code.
- IN: atomic tasks, each with an action verb, the exact file path(s), a
  dependency-correct order, parallel markers, and traceability to plan phase +
  spec IDs; per-phase checkpoints that validate against acceptance criteria.
- OUT: actual code, diffs, or full implementations. A task SAYS what to change in
  which file (e.g. "Add `email` field to the Booking model in
  `models/booking.py`"); it does not contain the implementation. If you're
  writing code, stop — that's `/implement`.

## Task conventions
- ID scheme: `T<phase>.<n>` (e.g. T1.1, T1.2, T2.1) so tasks trace to plan phases.
- Each task is atomic — ideally one file, one coherent change, independently
  checkable.
- Mark tasks that can run in parallel (no dependency on their siblings) with `[P]`.
- Order by dependency: data models before services, services before endpoints,
  endpoints before UI, and so on.
- Every task names the exact file path and traces to a spec ID (FR/TR/AC).
- End each phase with a checkpoint task that verifies the phase's acceptance
  criteria before the next phase begins.

## Handling open decisions
If the plan's "Open decisions" is non-empty and a decision BLOCKS task breakdown,
ask a single batched set of targeted questions before proceeding. Otherwise
proceed and record the assumption.

## Output — file layout
DEFAULT: write a single `<CHANGE_DIR>/tasks.md` using the template below.
SWITCH-POINT (scaling): if the breakdown is large — roughly more than ~25 tasks
or many phases — switch to a hybrid to keep `/implement` cheap:
- `<CHANGE_DIR>/tasks.md` = manifest: phase list, per-phase status, and
  cross-phase dependencies (the at-a-glance view).
- `<CHANGE_DIR>/tasks/phase-N.md` = the granular tasks for that phase.
This lets `/implement` load only the current phase. Below the threshold, keep one
file — do not split prematurely. State which layout was used in the return.

## Workflow
1. Load `<CHANGE_DIR>/plan.md` and `<CHANGE_DIR>/spec.md`; explore the codebase surgically.
2. Resolve blocking open decisions if any.
3. Decompose each plan phase into tasks using the conventions above.
4. Write `tasks.md` (or the hybrid layout) under `CHANGE_DIR` using the template
   below, preceded by the storage contract's note metadata. Link actual artifacts
   from the hub and use relative links from the manifest to phase notes. Keep it
   minimal — `/implement` re-reads it.
5. Run the completeness checklist.
6. Return via the Return contract. Do NOT auto-run `/implement` — the user triggers it.

## Output template (fixed — this is the contract with /implement)
```markdown
# Tasks: <Title>
> Status: draft · Slug: <slug> · Plan: [Plan](plan.md) · Spec: [Specification](spec.md)

## Overview
<one line: N tasks across P phases; X tasks parallelizable [P]>

## Phase 1: <name>   (plan phase 1)
- [ ] **T1.1** [P] <action verb + what> — `path/to/file`  (FR1)
- [ ] **T1.2** <action verb + what> — `path/to/file`  (FR2)
- [ ] **T1.C** Checkpoint: <verify against which AC(s)>  (AC1)

## Phase 2: <name>   (plan phase 2)
- [ ] **T2.1** …
```

## Writing rules
- Every plan phase becomes a phase here; every FR and each AC is covered by at
  least one task.
- One coherent change per task; name the exact file path.
- Action verbs (Add/Create/Update/Remove/Rename), not vague "handle/support".
- No code, no diffs. Bullets only. Empty section => `_None._`.

## Completeness checklist (self-review gate before returning)
- [ ] Every plan phase is decomposed into tasks.
- [ ] Every FR and TR from the spec is covered by at least one task.
- [ ] Every AC is verified by a checkpoint task.
- [ ] Every task names a real, exact file path (verified against the repo).
- [ ] Dependency order is correct; [P] tasks are truly independent.
- [ ] No code or diffs anywhere.

## Return contract (short — sent back to the main thread)
Return ONLY:
- the absolute task file path(s), Obsidian hub link, and layout used (single file / hybrid)
- a one-line summary: N tasks across P phases, X parallelizable
- any unresolved open decisions
- the literal next step: "Run /implement when ready."

Do NOT paste the full task list back into the main conversation.
