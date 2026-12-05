---
name: "spec"
description: "Trigger: /spec, capture requirements, spec a feature or bug. Write a minimal EARS specification in the project's Obsidian change folder; no implementation detail."
---

## Runtime adaptation

Use this workflow within the current user request and repository scope. User instructions and existing authorization take precedence over inherited workflow defaults. Use the current runtime's tools and capabilities; do not assume Claude-specific hooks are installed.

Use available file/search/shell tools for Read, Write, Edit, Glob, Grep, and Bash. Resolve slash-skill references through the import catalog; they are skill names, not shell commands. Delegate only when the current user or applicable workflow authorizes it and the runtime supports it; never claim a simulated role is an independent agent. In Pi, read `../_shared/sdd-model-routing-pi.md` and dispatch this phase with `model: "openrouter/anthropic/claude-opus-5.5"`. Follow its preflight, asynchronous delegation, and execution-role rules; do not silently inherit the parent or bundled agent model. Check actual connector availability before using MCP tools; report a missing dependency without claiming it ran. Importing this skill does not authorize publishing, messaging, deployments, or database writes. Store SDD documentation in Obsidian according to the required storage contract below; keep code and tests in the repository.

Claude hooks and automatic session binding are not installed. For Engram, use the configured `engram` MCP server or its CLI with the current project; use the session contract exposed by those tools. Never run `engram setup claude-code` as a Codex repair step.

## Required storage contract

Before writing or delegating, read `../_shared/sdd-obsidian.md` relative to this skill directory. Resolve `VAULT_ROOT`, `PROJECT_DIR`, `CHANGE_DIR` and `REPO_ROOT`; create/reuse the project-scoped change hub with ticket and knowledge links. Pass these paths and the contract's absolute path to the subagent. Its rules govern storage, metadata, navigation and legacy migration; never write SDD notes into the code repository.

# /spec — Requirement → Specification

Step 1 of the SDD pipeline: `/spec → /plan → /tasks → /implement`.

## Execution — run in an isolated subagent
In Pi, invoke with `/skill:spec`. Unless already assigned the SDD execution role, dispatch via `subagent` with `model: "openrouter/anthropic/claude-opus-5.5"`, `cwd: REPO_ROOT`, and no `agent` default. Pass the user's requirement, this skill's absolute path and brief, resolved storage paths, and the execution-role marker defined in the shared routing contract. End the turn and rely on automatic completion delivery; do not poll. Relay ONLY the subagent's return summary (see "Return contract"). If already assigned the execution role, execute the brief directly; do not redispatch. The spec lives on disk, keeping the main thread's context flat.

Everything below is the subagent's brief.

## Purpose
Produce a precise, MINIMAL, machine-parseable specification capturing exactly
WHAT must be built and WHY — never HOW. The readers are the `/plan` skill and
future-you. Optimize for testability and parseability, not prose.

## The hard boundary (most important rule)
Focus on WHAT users need and WHY. Avoid HOW to implement — NO tech stack, NO
APIs, NO code structure, NO architecture, NO file/module names, NO libraries,
NO task breakdown. That belongs to `/plan` and `/tasks`.
Self-check: if the draft says "we could…", "one approach…", or names a
function/file/library, that is a bug — remove it.

## Functional requirements MUST use EARS notation
Write every functional requirement in Easy Approach to Requirements Syntax so it
is atomic and testable. The five patterns (full reference + examples in
`references/ears.md` — read it if unsure):
- Ubiquitous:   THE SYSTEM SHALL <response>
- Event-driven: WHEN <trigger> THE SYSTEM SHALL <response>
- State-driven: WHILE <state> THE SYSTEM SHALL <response>
- Optional:     WHERE <feature is included> THE SYSTEM SHALL <response>
- Unwanted:     IF <unwanted condition> THEN THE SYSTEM SHALL <response>

## Handling gaps — inline markers, ask only when blocked
When the requirement omits something, insert an inline
`[NEEDS CLARIFICATION: <the specific question>]` marker at that spot instead of
guessing. Do NOT interrogate the user for every gap.
Ask a SINGLE batched set of targeted questions ONLY when a gap would make the
spec wrong or unusable (unclear core problem/goal, contradictory requirement, or
an unstateable required input/output/acceptance condition). Ask only about the
problem/requirements — never about implementation.

## Workflow
1. Treat the requirement given (message, ticket, or linked doc) and any agreed
   `<CHANGE_DIR>/requirements.md` brief as source of truth. Resolve the same change
   folder through the storage contract; derive a short kebab-case `<slug>` only for new work.
2. Ask blocking questions only if needed (see above), else proceed.
3. Write the spec to `<CHANGE_DIR>/spec.md` using the template below, preceded
   by the storage contract's note metadata. Update the change hub's artifact links.
   Keep it minimal — every downstream skill re-reads it, so bloat is paid 3×.
4. Run the completeness checklist.
5. Return via the Return contract. Do NOT auto-run `/plan` — the user triggers
   the next step.

## Output template (fixed — this is the contract with /plan)
```markdown
# Spec: <Title>
> Status: draft · Slug: <slug>

## Problem
<1–3 sentences: what problem, who has it, why it matters now. No solution.>

## Goal
<One sentence: the desired end state / definition of done.>

## Requirements
### Functional (EARS)
- **FR1:** WHEN … THE SYSTEM SHALL …
- **FR2:** …
### Technical / Non-functional
- **TR1:** <constraint: performance, security, compatibility, platform, data, limits>

## Inputs & Outputs
<Concrete data in / data out and interfaces or contracts touched, with field
names/types/shapes ONLY as stated. Mark unknowns with [NEEDS CLARIFICATION].>

## Scope
### In scope
- …
### Out of scope (non-goals)
- …

## Assumptions
<Any assumption made to write the spec, stated so /plan can challenge it.
"_None._" if none.>

## Acceptance Criteria
- [ ] **AC1:** <observable, testable condition>  (verifies FR1)
- [ ] **AC2:** …

## Open Clarifications
<Auto-collected list of every [NEEDS CLARIFICATION] marker above. "_None._"
when clean.>
```

## Writing rules
- Every FR/TR/AC is atomic, testable, and traceable via ID.
- Bullets over paragraphs. No filler, no restating, no rationale essays.
- Include only what is stated or clarified — never invent requirements; tag gaps
  with `[NEEDS CLARIFICATION]` instead.
- Empty section => `_None._`, don't pad.

## Completeness checklist (self-review gate before returning — treat as unit tests)
- [ ] No implementation / architecture / tech-stack detail anywhere.
- [ ] Every functional requirement is valid EARS and testable.
- [ ] Every acceptance criterion traces to a requirement ID.
- [ ] Every `[NEEDS CLARIFICATION]` is either resolved or surfaced in the return.

## Return contract (short — sent back to the main thread)
Return ONLY:
- the absolute spec path (`<CHANGE_DIR>/spec.md`) and Obsidian hub link
- a one-line summary: N functional reqs, M acceptance criteria, K open clarifications
- the list of any unresolved `[NEEDS CLARIFICATION]` items
- the literal next step: "Run /plan when ready."

Do NOT paste the full spec back into the main conversation.
