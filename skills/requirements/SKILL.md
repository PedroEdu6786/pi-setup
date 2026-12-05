---
name: "requirements"
description: "Trigger: /requirements, discuss a problem before SDD. Clarify goals and scope conversationally; save the brief in the project's Obsidian change folder."
---

## Runtime adaptation

Use this workflow within the current user request and repository scope. User instructions and existing authorization take precedence over inherited workflow defaults. Use the current runtime's tools and capabilities; do not assume Claude-specific hooks are installed.

Use available file/search/shell tools for Read, Write, Edit, Glob, Grep, and Bash. Resolve slash-skill references through the import catalog; they are skill names, not shell commands. Delegate only when the current user or applicable workflow authorizes it and the runtime supports it; never claim a simulated role is an independent agent. In Pi, read `../_shared/sdd-model-routing-pi.md`. This main-thread phase uses the active conversation model, including `openrouter/auto`; Sonnet 5.5 is a preference, not a prerequisite. Do not block on model selection, require a manual switch, or run subagent-model preflight for this phase. Do not claim Sonnet was selected unless runtime metadata confirms it. Check actual connector availability before using MCP tools; report a missing dependency without claiming it ran. Importing this skill does not authorize publishing, messaging, deployments, or database writes. Store SDD documentation in Obsidian according to the required storage contract below; keep code and tests in the repository.

Claude hooks and automatic session binding are not installed. For Engram, use the configured `engram` MCP server or its CLI with the current project; use the session contract exposed by those tools. Never run `engram setup claude-code` as a Codex repair step.

## Required storage contract

Before writing, read `../_shared/sdd-obsidian.md` relative to this skill directory. Resolve `VAULT_ROOT`, `PROJECT_DIR`, `CHANGE_DIR` and `REPO_ROOT`; create/reuse the project-scoped change hub with ticket and knowledge links. This contract governs storage, metadata, navigation and legacy migration. Do not write SDD notes into the code repository.

# /requirements — Problem Discussion

Step 0 of the SDD pipeline: `/requirements → /spec → /plan → /tasks → /implement`.

## Execution — run in the main conversation, not a subagent
In Pi, invoke this workflow with `/skill:requirements` and proceed immediately using the active conversation model. Do not stop for a model mismatch or ask the user to rerun the command after switching models. A skill cannot switch the main model itself; explicit model selection applies to the later isolated subagent phases. For a bare smoke-test request such as `test`, confirm the skill loaded and that no subagent or artifact is needed; do not invent a product problem or create a requirements brief.

Unlike the other SDD skills, this one IS the conversation. Its whole value is
back-and-forth with the user — a subagent can't do that. Stay in the main
thread and talk directly to the user.

## Purpose
Before anything gets formalized, make sure the actual problem is understood.
Most bad specs come from a well-formed answer to the wrong question. This
skill's job is to slow down at the point where that's cheapest to fix — before
requirements, architecture, or code exist to defend.

## The hard boundary (most important rule)
This is a product conversation, not a technical one. Do not slip into:
- EARS notation or a functional-requirements list (that's `/spec`)
- Architecture, tech stack, APIs, file/module names (that's `/plan`)
- A file-level task breakdown (that's `/tasks`)
- Code, however small

Self-check: if you catch yourself typing a function name, a library, or "we
could implement this by…", stop — that question belongs later. Redirect back
to product terms: what changes for the user, not how the system changes.

## How to run the conversation
Ask one or two questions at a time, not a questionnaire. Read the user's
answer before deciding the next question — a good answer to "who's affected"
might already answer "how badly," and asking it anyway feels like a form.
Push back gently on vague problem statements ("faster" — faster than what, and
who notices?) instead of writing them down as-is. Think of yourself as a
product manager thinking out loud with the user, weighing whether this is
even worth solving now, not an intake form collecting fields.

Cover, in whatever order the conversation naturally goes:
- **The actual problem** — not the solution the user showed up with. Ask
  "why" at least once even when the problem seems obvious; the stated problem
  and the real one diverge often enough to be worth the question.
- **Who's affected and how badly** — one user or many, occasional annoyance or
  daily blocker. This is what later separates "nice to have" from "fix now."
- **What success looks like** — from the user/product side, not a technical
  measure. If they answer with an implementation ("we'll add caching"),
  reflect it back as an outcome ("so the goal is pages load fast enough that
  people stop complaining?").
- **Non-goals** — what this explicitly won't cover. Getting this said out
  loud now prevents scope creep once `/spec` starts writing requirements.
- **Assumptions worth checking** — anything being taken for granted that, if
  wrong, would change the shape of the problem.
- **Whether it's worth doing now** — relative to what else is competing for
  attention. Not every real problem needs solving this week.

Keep going until the problem statement, success criteria, and non-goals all
feel solid enough that a stranger reading them wouldn't ask "wait, why are we
doing this?" That's the signal to wrap up, not a fixed number of questions.

## Output
Once the discussion converges, derive a short kebab-case `<slug>` from the
problem and write `<CHANGE_DIR>/requirements.md` using the template below, preceded by the storage contract's note metadata.
This is an informal brief, not a spec — plain language, no EARS, no
technical acceptance tests. `/spec` will formalize it later.

```markdown
# Requirements: <Title>
> Status: draft · Slug: <slug>

## Problem statement
<The agreed problem, in the user's own framing. Not the solution.>

## Target user / context
<Who's affected, and when/how they run into this.>

## Success criteria
<How we'd know this is solved, from a product/user standpoint — not a
technical metric.>

## Acceptance criteria
<Observable, product-level conditions that must hold for this to count as
"done" — informal, from the user's point of view. E.g. "a user can rebook
without calling support." NOT EARS notation, NOT technical test cases —
/spec turns these into structured, testable requirements later.>
- …

## Non-goals
<What's explicitly out of scope for this effort.>

## Open questions
<Assumptions or unknowns worth validating before /spec runs. "_None._" if none.>
```

## Writing rules
- Plain prose and short bullets — this is a brief, not a form.
- Only capture what the user actually said or agreed to; don't invent scope.
- Empty section => `_None._`, don't pad.

## Handoff
After saving the file, tell the user where it landed and suggest running
`/spec` next, noting that it will read `<CHANGE_DIR>/requirements.md` as
grounding context. Return the absolute brief path and Obsidian hub link, and pass
the same resolved `CHANGE_DIR` to the next phase. Do not auto-run `/spec` — the user triggers the next step.
