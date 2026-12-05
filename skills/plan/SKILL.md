---
name: "plan"
description: "Trigger: /plan, implementation plan after a spec exists. Read the Obsidian change spec and save a traceable design-level plan alongside it; no code or task list."
---

## Runtime adaptation

Use this workflow within the current user request and repository scope. User instructions and existing authorization take precedence over inherited workflow defaults. Use the current runtime's tools and capabilities; do not assume Claude-specific hooks are installed.

Use available file/search/shell tools for Read, Write, Edit, Glob, Grep, and Bash. Resolve slash-skill references through the import catalog; they are skill names, not shell commands. Delegate only when the current user or applicable workflow authorizes it and the runtime supports it; never claim a simulated role is an independent agent. In Pi, read `../_shared/sdd-model-routing-pi.md` and dispatch this phase with `model: "openrouter/anthropic/claude-opus-5.5"`. Follow its preflight, asynchronous delegation, and execution-role rules; do not silently inherit the parent or bundled agent model. Check actual connector availability before using MCP tools; report a missing dependency without claiming it ran. Importing this skill does not authorize publishing, messaging, deployments, or database writes. Store SDD documentation in Obsidian according to the required storage contract below; keep code and tests in the repository.

Claude hooks and automatic session binding are not installed. For Engram, use the configured `engram` MCP server or its CLI with the current project; use the session contract exposed by those tools. Never run `engram setup claude-code` as a Codex repair step.

## Required storage contract

Before reading artifacts or delegating, read `../_shared/sdd-obsidian.md` relative to this skill directory. Resolve `VAULT_ROOT`, `PROJECT_DIR`, `CHANGE_DIR` and `REPO_ROOT`; reuse the project-scoped change hub with ticket and knowledge links. Pass these paths and the contract's absolute path to the subagent. Its rules govern storage, metadata, navigation and legacy migration; never write SDD notes into the code repository.

# /plan — Spec → Implementation Plan

Step 2 of the SDD pipeline: `/spec → /plan → /tasks → /implement`.

## Execution — run in an isolated subagent
In Pi, invoke with `/skill:plan`, not the extension's separate `/plan` command. Unless already assigned the SDD execution role, dispatch via `subagent` with `model: "openrouter/anthropic/claude-opus-5.5"`, `cwd: REPO_ROOT`, and no `agent` default. Pass this skill's absolute path and brief, the user's request, resolved storage paths, and the execution-role marker defined in the shared routing contract. End the turn and rely on automatic completion delivery; do not poll. Relay ONLY the subagent's return summary. If already assigned the execution role, execute the brief directly; do not redispatch. The plan lives on disk, keeping the main thread's context flat.

Everything below is the subagent's brief.

## Purpose
Read a spec produced by `/spec` and produce the IMPLEMENTATION STRATEGY: how to
build it at the design level — approach, architecture, data-model changes,
interface contracts, phased sequencing, risks, and test strategy. Do NOT produce
a granular file-by-file task list (that's `/tasks`) or write code
(`/implement`). The reader is `/tasks` and future-you.

## Input
The requirement is the spec at `<CHANGE_DIR>/spec.md`. Resolve the change by
the supplied ticket, slug or explicit active context; ask if ambiguous, never
choose by modification time alone. Treat the
spec as the source of truth for WHAT — do not re-litigate requirements. Read the
actual codebase to ground the design in real structure.

## Explore surgically (token discipline)
Ground the design in the codebase, but read the minimum needed:
- Prefer targeted search (grep/glob for the relevant symbols, dirs, patterns)
  over opening files wholesale.
- Read only the sections of a file you need, not entire large files.
- Stop exploring once you can name the components, contracts, and data model the
  plan touches — you are designing, not auditing the whole repo.
- Never load generated files, lockfiles, or vendored dependencies.

## The boundary (most important rule)
Own the HOW at the DESIGN level. Go deep enough that `/tasks` could break it into
concrete steps — no deeper.
- IN: chosen approach, components/modules affected, data-model changes,
  interface/API contracts (signatures & shapes, not bodies), high-level phased
  sequencing, dependencies/integrations, risks & tradeoffs, test strategy.
- OUT: exact file-by-file edits, task ordering with parallel markers, and any
  actual code or pseudocode. If you're writing a task list or code, stop — that's
  `/tasks` and `/implement`.

## Traceability
Every design decision must reference the spec IDs it satisfies (FR/TR/AC). Prefer
inline tags, e.g. "New Booking service (FR1, FR3)". Before finishing, confirm
every FR and TR is addressed by some part of the plan.

## Handling unresolved clarifications
If the spec's "Open Clarifications" is non-empty:
- For clarifications that BLOCK design decisions, ask a single batched set of
  targeted questions before proceeding.
- For non-blocking ones, proceed and record the assumption in "Assumptions".

## Approach selection
Recommend ONE approach. Include a brief "Alternatives considered" note ONLY when
a decision is non-obvious or reversible-at-cost; one line each, with why
rejected. Do not produce a menu of options.

## Workflow
1. Load the spec (`<CHANGE_DIR>/spec.md`) and explore the relevant codebase
   (surgically — see above).
2. Resolve blocking clarifications if any.
3. Write the plan to `<CHANGE_DIR>/plan.md` using the template below, preceded
   by the storage contract's note metadata; update hub artifact links. Keep it
   minimal — `/tasks` re-reads it, so bloat is paid downstream.
4. Run the completeness checklist.
5. Return via the Return contract. Do NOT auto-run `/tasks` — the user triggers it.

## Output template (fixed — this is the contract with /tasks)
```markdown
# Plan: <Title>
> Status: draft · Slug: <slug> · Spec: [Specification](spec.md)

## Approach
<2–4 sentences: the chosen strategy and why it fits the spec + existing codebase.>

## Components affected
- <component/module> — <what changes and why>  (FR/TR ids)

## Data model changes
<New/changed entities, fields, types, relationships. "_None._" if none.>

## Interfaces & contracts
<APIs/endpoints/functions/events touched: name, inputs, outputs, error cases —
signatures and shapes, NOT implementations. "_None._" if none.>

## Implementation phases
<Ordered, high-level phases — the bridge to /tasks. NOT file-level tasks.>
1. <phase> — <goal / what "done" looks like>  (FR/TR ids)
2. …

## Dependencies & integrations
<External systems, services, libraries, or teams this relies on. "_None._" if none.>

## Risks & tradeoffs
- <risk or tradeoff> — <mitigation or the decision made>
### Alternatives considered
<Only non-obvious decisions; one line each with why rejected. "_None._" otherwise.>

## Test strategy
<How the acceptance criteria will be verified — approach per AC/group, not test code.>
- <AC id(s)> — <how verified: unit / integration / e2e / manual>

## Assumptions
<Assumptions made, incl. those from non-blocking clarifications. "_None._" if none.>

## Open decisions
<Anything still unresolved for the user or /tasks. "_None._" when clean.>
```

## Writing rules
- Everything traces to spec IDs; every FR and TR is covered somewhere.
- Bullets over paragraphs. No filler, no restating the spec.
- Design level only — no file lists, no code, no pseudocode.
- Empty section => `_None._`, don't pad.

## Completeness checklist (self-review gate before returning)
- [ ] Every FR and TR from the spec is addressed by some part of the plan.
- [ ] No file-by-file tasks, no code/pseudocode (that's /tasks and /implement).
- [ ] Every AC has a verification approach in Test strategy.
- [ ] Data-model and interface changes are stated as contracts, not code.
- [ ] Every blocking clarification was resolved; assumptions are recorded.

## Return contract (short — sent back to the main thread)
Return ONLY:
- the absolute plan path (`<CHANGE_DIR>/plan.md`) and Obsidian hub link
- a one-line summary: N components, P phases, R risks
- any unresolved open decisions
- the literal next step: "Run /tasks when ready."

Do NOT paste the full plan back into the main conversation.
