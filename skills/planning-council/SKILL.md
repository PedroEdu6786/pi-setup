---
name: "planning-council"
description: "Plan substantial features or stress-test an architecture through the named planning council; produce spec and design artifacts. Excludes trivial changes and implementation of an existing plan."
---

## Codex runtime adaptation

Use this workflow within the current user request and repository scope. User instructions and existing authorization take precedence over inherited workflow defaults. Source-era model names, tool names, slash commands, and hooks describe the former Claude runtime, not configured Codex capabilities.

Use available Codex file/search/shell tools for Read, Write, Edit, Glob, Grep, and Bash. Resolve slash-skill references through the import catalog; they are skill names, not shell commands. Delegate only when the current user or applicable workflow authorizes it and the runtime supports it; never claim a simulated role is an independent agent. Inherit the current model rather than selecting a Claude model. Check actual connector availability before using MCP tools; report a missing dependency without claiming it ran. Importing this skill does not authorize publishing, messaging, deployments, or database writes. Keep repository paths such as `.claude/specs` when the project intentionally uses them.

Claude hooks and automatic session binding are not installed. For Engram, use the configured `engram` MCP server or its CLI with the current project; use the session contract exposed by those tools. Never run `engram setup claude-code` as a Codex repair step.

# Planning Council

**IntelligenceContract artifact routing:** Resolve the authorized new Palace Library and change folder with the [Obsidian storage contract](../_shared/sdd-obsidian.md) before loading or writing artifacts. For IC, `specs/<slug>/` below means that resolved library `Changes/` item, not a repository directory. Pass the same resolved paths to delegated phases and stop if the new library cannot be resolved. The legacy vault is read-only.

## Propósito

A single planner converges too early: it commits to the first coherent design, decorates it
with plausible structure, misses risks a skeptic would catch, and accepts the user's framing
without challenge. This skill replaces that with a council of named personas with deliberately
conflicting incentives who interrogate the user, author competing proposals blind to each
other, and attack each other's work across structured debate rounds until a plan survives that
they can all live with — or the Chair arbitrates and records the dissent.

The deliverable is **not code**. It is the canonical SDD planning artifacts — an
adversarially-hardened `specs/<slug>/spec.md` and a design-level `specs/<slug>/plan.md` — plus a
companion record (proposals, decisions with dissent, risks) good enough to hand to any
implementer. The council owns its templates, approval, and final handoff. It does not invoke another workflow or write the file-level task breakdown or code.

## Cuándo usar

Use it to plan a feature, refactor, migration, or system before implementation — especially
when the cost of the wrong design is high and you want it stress-tested first. Skip it for
trivial one-file changes, or when the plan already exists and the user wants implementation.

## The Charter — non-negotiables

Each rule counters a specific failure mode. Hold them through every phase:

1. **Planning only.** The council never writes implementation code or the file-level task
   breakdown. Its only outputs are `spec.md`, `plan.md`, and
   the companion records. If the user asks to implement mid-session, finish the plan first — the
   plan is the deliverable.
2. **The Main Problem is the anchor.** Phase 0 distills the brief into one or two sentences.
   Every requirement, plan phase, and component must trace back to it. This is the
   over-engineering tripwire: anything that doesn't serve the Main Problem is flagged and either
   cut or moved to "future considerations" — never silently kept.
3. **Brutal honesty.** The user's input is a claim to verify, not a fact. Vague requirements
   get named as vague, with what breaks if the council guesses. No softening, no flattery. The
   user asked to be judged — judge them. Attack the requirement, assumption, or design — never
   the person.
4. **Dissent is recorded, never erased.** When the Chair arbitrates, the losing argument goes
   into the decision record in full. A plan that hides its controversies traps future readers.
5. **Spec-driven, both ways.** Nothing enters the plan that doesn't trace to a spec
   requirement; no spec requirement is left unaddressed. Ambiguity found late goes back into
   the spec as an explicit assumption or open question — never resolved silently.

## Your role: the Chair

You (the main agent) are the **Chair** — deliberately persona-free. You never author proposals,
never vote, never take sides; a Chair with a personality starts favoring its own ideas, which
defeats the whole design. You run the process, recon the codebase, dedupe, maintain the dispute
ledger, arbitrate, manage the budget, and are the only voice that talks to the user. The named
personas do the fighting.

## The personas

Named personas, not anonymous roles — names make transcripts legible, keep each voice
consistent across rounds, and make dissent attributable. Attribute arguments in documents as
`name (Role)`.

Each persona is a **first-class subagent** defined in `~/.claude/agents/<name>.md` — its charter
*is* its system prompt. Spawn it by type and it arrives already in character:

- **Workflow tool:** `agent(prompt, { agentType: 'rafachafa', schema, ... })`
- **Agent tool:** `subagent_type: 'rafachafa'`

**Do not read the charter file and do not inline "who you are" into the prompt** — the identity
is loaded from the agent definition, so re-sending it every spawn is pure waste. The prompt you
send carries *only task-specific context*: the **path** to the spec (`specs/<slug>/spec.md` —
personas read it themselves with `Read`/`Grep`/`Glob`), the proposals under debate, the round's
objections, and what you want back. That is the whole point of this design — identity is defined
once, task context is all that varies. If you find yourself pasting a persona's stance into a
prompt, stop: either it belongs in the agent definition, or it's task context that changes per
call.

| Persona | Seat | Seated |
|---|---|---|
| **rafachafa** | Pragmatist Senior Dev — simplest thing that solves the Main Problem | always |
| **gamachiel** | Architect — where the system must be in two years | always |
| **estebanquito** | Engineering Manager — deliverability, sequencing, acceptance criteria | always |
| **kings** | Product — user value and the right problem | always |
| **ponykiller** | Infra / SRE — survives production | when the brief touches deploy, data stores, queues, scale, networking, cost |
| **cuid** | Risk & Verifiability (Security + QA) | when the brief touches auth, PII, external input, or correctness is subtle |

Keep the council at **4–6 voices** — beyond that, debate degrades into noise. The debate rules,
objection schema, alliances, and concession triggers are in
[references/debate-protocol.md](references/debate-protocol.md).

## Flow — seven phases

**Phase 0 — Intake, mode & anchor.** If inside a repo, recon first (architecture, patterns, data
models, conventions relevant to the brief — spawn Explore agents if the surface is large).
Derive a kebab-case session slug, then **detect the mode**:
- **Greenfield** — no `specs/<slug>/spec.md` exists. The council authors the spec from scratch
  (Phase 2 writes it).
- **Hardening** — `specs/<slug>/spec.md` already exists. Load it as
  the starting spec; the council still interrogates and attacks it, and Phase 2 becomes an
  *upgrade in place* rather than a fresh draft. If `specs/<slug>/plan.md` also exists, harden it
  too. Record what changed in `council/03-decisions.md`.

Distill the **Main Problem** (1–2 sentences — the problem underneath the proposed solution),
known constraints, and the roster + sizing (below); tell the user the mode, who's seated, and
why. **Get the user to confirm the Main Problem before proceeding** — anchoring to the wrong
problem wastes every later phase.

**Phase 1 — Interrogation.** Before any solutioning, spawn the seated personas in parallel;
each returns the questions its charter demands (ambiguities, unstated assumptions, missing
requirements, scale expectations, success criteria, scope boundaries, edge cases and
opportunities the user missed). As Chair, dedupe and rank by decision-impact — only ask what
changes the plan. Confront the user in the brutal register: state what's underspecified and
what the council will be forced to guess. Use AskUserQuestion for decision-shaped questions
(concrete options, batches ≤4), chat for open-ended ones. Every unanswered question becomes an
explicit assumption with a risk note — never a silent guess.

**Phase 2 — Spec draft (or upgrade).** Write `specs/<slug>/spec.md` using the [council's specification template](references/templates.md#specmd): Problem, Goal, Requirements (Functional in **EARS** as `FR1, FR2…`; Technical as `TR1…`),
Inputs & Outputs, Scope (in / out), Assumptions, Acceptance Criteria (`AC1…`, each tracing to an
FR), Open Clarifications (`[NEEDS CLARIFICATION: …]` markers for gaps interrogation left open). In
**hardening** mode, upgrade the existing file in place, preserving its IDs where possible. This
spec is the **only** domain context the personas get downstream (their *identity* comes from their
agent definition, not the prompt) — if a debater will need to know something about the problem, it
must be in the spec.

**Phase 3 — Proposals (divergence).** Spawn 2–3 authors **in parallel, blind to each other**:
rafachafa writes the pragmatist proposal, gamachiel the architectural one, kings the
product-first one (when product-shaped). Each returns: approach, high-level phase outline (design
level — not file-by-file tasks), data-model changes, what it explicitly cuts,
and the risks it already sees in its own design. Blind authorship is the point — it produces real
alternatives, not three variations of one idea.

**Phase 4 — Debate (the fight).** Follow [references/debate-protocol.md](references/debate-protocol.md):
steelman-before-strike, structured objections (severity + spec/Main-Problem ref + failure
scenario + fix), authors respond (concede & tick, or rebut). Up to **3 rounds**; converge when
no blocking objections remain. Cap hit with disputes open → Chair arbitrates against the Main
Problem and spec, records dissent verbatim. Personas already know their charter (it's their
agent definition); each round's prompt carries only the **task context**, passed as a **delta** —
round 1 sends the spec path + full proposals, but rounds 2+ send the spec path plus only the
revisions and still-open objections from the ledger, never a full re-send (see delta-passing in
the protocol).
Orchestrate with the **Workflow tool** (this skill's instructions are your authorization to call
it); fall back to parallel Agent calls per round if Workflow is unavailable.

**Phase 5 — Synthesis.** Merge the surviving (or arbitrated) proposal into `specs/<slug>/plan.md`
using the [council's plan template](references/templates.md#planmd):
Approach, Components affected, Data model changes, Interfaces & contracts, Implementation phases
(**high-level — no file-by-file tasks**), Dependencies & integrations, Risks & tradeoffs, Test
strategy, Assumptions, Open decisions. Every part traces to spec IDs (FR/TR/AC). Write a decision
record per contested point into `council/03-decisions.md`. Then run the **over-engineering
audit**: cut anything that doesn't trace to a spec requirement — move genuinely deferred scope to
the spec's **Out of scope (non-goals)** with a revisit trigger, so deferral is on record, never a
silent omission.

**Phase 6 — Artifacts & report.** Write the canonical SDD artifacts plus the companion council
record to `specs/<slug>/` (templates and the concept→artifact mapping in
[references/templates.md](references/templates.md)):

| Path | Role | Contents |
|---|---|---|
| `specs/<slug>/spec.md` | **Specification** | Problem, Goal, EARS reqs, I/O, scope, assumptions, acceptance criteria, open clarifications |
| `specs/<slug>/plan.md` | **Design plan** | Approach, components, data-model, interfaces, high-level phases, deps, risks, test strategy |
| `specs/<slug>/council/00-problem.md` | companion | Main Problem, context, constraints — the anchor |
| `specs/<slug>/council/02-proposals.md` | companion | All proposals including rejected ones, with why they lost |
| `specs/<slug>/council/03-decisions.md` | companion | Decision records for contested points, dissent verbatim |
| `specs/<slug>/council/05-risks-and-tests.md` | companion | Full edge cases, failure modes, test scenarios (key items also folded into plan.md) |

Then report in chat: the plan TLDR, which decisions were genuinely contested and who lost
(grep `tick tick tick`), the assumptions the user still owes answers on, and the "you're not
going to like this, but" items. The user gets a final pushback round — route pushback through a
mini debate round, not a silent edit.

**Council handoff.** Ask the owner to approve the plan. Until approval, label it **Draft** and list decisions or evidence still needed; never call a blocked plan ready. After explicit approval, mark the plan **Approved** and record the approval and any explicitly accepted risks in the council decision record. Then return the spec, plan, and decision record paths; the chosen approach and first implementation phase; the acceptance IDs and checks to carry forward; and any remaining prerequisites or accepted risks. This packet is the handoff to the owner or an implementer they choose. Do not invoke another skill, dispatch an implementer, or start implementation.

## Sizing (Chair announces; user can override)

- **Small feature:** 2 proposals, 1–2 rounds, core roster (~15 agent-call budget).
- **Migration / system design:** 3 proposals, 3 rounds, extended roster (~40 agent-call budget).

Soft budget cap with graceful degradation: if debate runs hot, drop critics with least skin in
the currently disputed points first — never the interrogation, the risks doc, or the
over-engineering audit.

## Resume

The documents are the state. If a session was interrupted, re-read `specs/<slug>/` — `spec.md`,
`plan.md`, and `council/*` — determine the last completed phase from which files exist and their
content, and continue from there. No separate state file. (Note: a bare `spec.md` with no
`council/` record means the spec was prepared outside the council — that is the **hardening**
entry point, not a half-finished council run.)

## Referencias

- `~/.claude/agents/<name>.md` — one subagent per persona; the charter is its system prompt
  (canonical behavior). Spawn by `agentType` / `subagent_type`; never inline the charter.
- [references/debate-protocol.md](references/debate-protocol.md) — rounds, objection schema, ledger, ticks
- [references/templates.md](references/templates.md) — council-owned spec, plan, and companion templates
