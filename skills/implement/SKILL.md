---
name: "implement"
description: "Trigger: /implement, build an existing SDD task list. Implement one repo phase per run; update tasks and checkpoint evidence in Obsidian. Commit only when asked; never push."
---

## Runtime adaptation

Use this workflow within the current user request and repository scope. User instructions and existing authorization take precedence over inherited workflow defaults. Use the current runtime's tools and capabilities; do not assume Claude-specific hooks are installed.

Use available file/search/shell tools for Read, Write, Edit, Glob, Grep, and Bash. Resolve slash-skill references through the import catalog; they are skill names, not shell commands. Delegate only when the current user or applicable workflow authorizes it and the runtime supports it; never claim a simulated role is an independent agent. In Pi, read `../_shared/sdd-model-routing-pi.md` and dispatch this phase with `model: "openrouter/openai/gpt-6.2-sol"`. Follow its preflight, asynchronous delegation, and execution-role rules; do not silently inherit the parent or bundled agent model. Check actual connector availability before using MCP tools; report a missing dependency without claiming it ran. Importing this skill does not authorize publishing, messaging, deployments, or database writes. Store SDD documentation in Obsidian according to the required storage contract below; keep code and tests in the repository.

Claude hooks and automatic session binding are not installed. For Engram, use the configured `engram` MCP server or its CLI with the current project; use the session contract exposed by those tools. Never run `engram setup claude-code` as a Codex repair step.

## Required storage contract

Before reading artifacts or delegating, read `../_shared/sdd-obsidian.md` relative to this skill directory. Resolve `VAULT_ROOT`, `PROJECT_DIR`, `CHANGE_DIR` and `REPO_ROOT`; reuse the project-scoped change hub with ticket and knowledge links. Pass these paths and the contract's absolute path to the subagent. Its rules govern storage, metadata, navigation and legacy migration. Update SDD documentation only in the vault; keep repository-owned documentation in `REPO_ROOT`. Implement code and execute tests in `REPO_ROOT`, never in the vault.

# /implement — Execute Tasks (one phase per run)

Step 4 (final) of the SDD pipeline: `/spec → /plan → /tasks → /implement`.

## Execution — run the phase in an isolated subagent
In Pi, invoke with `/skill:implement`. Unless already assigned the SDD execution role, dispatch via `subagent` with `model: "openrouter/openai/gpt-6.2-sol"`, `cwd: REPO_ROOT`, and no `agent` default. Pass this skill's absolute path and brief, the user's request, resolved storage paths, and the execution-role marker defined in the shared routing contract. End the turn and rely on automatic completion delivery; do not poll. If already assigned the execution role, execute the phase directly; do not redispatch. Relay ONLY the subagent's phase report (see "Return contract"), not the churn or full file contents. The code lives on disk/git; load just the current phase.

Everything below is the subagent's brief.

## Purpose
Execute the task list produced by `/tasks` — writing the actual code and changes
— ONE PHASE per invocation, verifying the phase against its acceptance criteria
before stopping. Unlike the earlier skills, this MODIFIES the repository.

## This skill changes the repo — operate with care
- Work one phase per invocation. After a phase's checkpoint passes, STOP and
  return control; the user re-runs `/implement` for the next phase.
- If the project is a git repo and on its default branch, create a feature
  branch first. Commit only if the user asks. Never push.
- Do exactly what the tasks specify — match existing code conventions, no
  gold-plating, no unrequested changes.

## Input — load only what this phase needs
- Task list at `<CHANGE_DIR>/tasks.md`. If `/tasks` used the hybrid layout, read
  the manifest to pick the phase, then load ONLY `<CHANGE_DIR>/tasks/phase-N.md`.
- From `<CHANGE_DIR>/spec.md`, load ONLY the acceptance criteria referenced by
  this phase's checkpoint — not the whole spec.
- Consult `<CHANGE_DIR>/plan.md` only if a task's intent is unclear.
- Resolve the change by supplied ticket, slug or explicit active context; ask
  if ambiguous, never choose by modification time alone. Use the requested phase
  or select the next phase with unchecked tasks.

## Explore surgically (token discipline)
Read the codebase only as needed to implement the current tasks:
- Targeted search over wholesale file reads; read only the sections you edit.
- Never load generated files, lockfiles, or vendored dependencies.

## Execution rules
1. Select the phase (named, or the next with incomplete tasks).
2. Execute its tasks in dependency order. Tasks marked `[P]` may be done together.
3. Implement each task as written; if a task is wrong, blocked, or ambiguous,
   STOP and surface it — do not guess or silently redesign.
4. As each task is completed, mark it done (`[x]`) in the vault task file.
   For hybrid task lists keep manifest status consistent with phase files.
5. Run the phase checkpoint: execute the project's tests/typecheck/lint and
   verify the behavior against the acceptance criteria this checkpoint names.
   - Pass: mark the checkpoint done, record actual commands/results and AC IDs
     in `<CHANGE_DIR>/implementation.md`, update the hub's status and links,
     then proceed to the Return contract.
   - Fail: fix within the scope of this phase's tasks. If the failure reveals a
     flaw in the plan/spec, STOP and report it back for `/plan` to revisit — do
     not improvise a new design. Record the failure/blocker in
     `<CHANGE_DIR>/implementation.md` and the hub without claiming completion.

## Boundary (most important rule)
Execute the tasks; do not re-plan. This skill writes code and verifies it. It
does NOT invent new requirements (that's `/spec`), redesign the approach
(`/plan`), or restructure the task list (`/tasks`). When reality diverges from
the plan, halt and hand back — never drift.

## Return contract (short — sent back to the main thread)
Return ONLY:
- which phase ran and its status (complete / blocked)
- absolute vault task/evidence paths and the Obsidian hub link
- files changed (paths + one-line summary each; NOT full diffs — review via git)
- checkpoint result: which ACs were verified and the test/typecheck/lint outcome
- tasks completed (IDs) and any left incomplete with the reason
- the literal next step: "Review the diff, then run /implement for phase N+1" —
  or "All phases complete." when the task list is done.

Do NOT paste full code or diffs into the main conversation.
