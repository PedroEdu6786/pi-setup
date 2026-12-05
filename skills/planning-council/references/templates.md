# Document Templates

The council emits **canonical SDD artifacts** plus a **companion record**, all under
`specs/<slug>/`. **Write prose in the language the user briefed in**; keep requirement IDs, file
names, and code identifiers in English.

## What goes where

| Council produces | File | Format owner |
|---|---|---|
| The specification | `specs/<slug>/spec.md` | **`/spec`** — follow its Output template verbatim (`~/.claude/skills/spec/SKILL.md`) |
| The implementation plan | `specs/<slug>/plan.md` | **`/plan`** — follow its Output template verbatim (`~/.claude/skills/plan/SKILL.md`) |
| Problem anchor | `specs/<slug>/council/00-problem.md` | council (below) |
| Proposals (incl. rejected) | `specs/<slug>/council/02-proposals.md` | council (below) |
| Decision records + dissent | `specs/<slug>/council/03-decisions.md` | council (below) |
| Full risks & test scenarios | `specs/<slug>/council/05-risks-and-tests.md` | council (below) |

**Do not** reproduce or fork the `spec.md` / `plan.md` templates here — read them from the `/spec`
and `/plan` skills so the contract can never drift. The council fills those templates with
adversarially-hardened content; it does not redefine them.

Two rules that make the record trustworthy:
- **IDs match the spec** (`FR1`, `TR1`, `AC1` — the `/spec` scheme, no hyphen) so proposals,
  objections, and decisions all cite the same identifiers downstream.
- **Attribute arguments to personas** as `name (Role)` — e.g. `ponykiller (Infra)`.

## Concept → artifact mapping

| Council concept | Lands in |
|---|---|
| Goals / non-goals | `spec.md` → Goal, Scope (Out of scope) |
| Functional / non-functional reqs | `spec.md` → Requirements (FR / TR) |
| Acceptance criteria | `spec.md` → Acceptance Criteria (AC→FR) |
| Approach, components, data model, interfaces | `plan.md` → Approach / Components / Data model / Interfaces |
| Phase sequencing | `plan.md` → Implementation phases (high-level) |
| Risks, tradeoffs, test strategy | `plan.md` → Risks / Test strategy (key items); full detail in `council/05-risks-and-tests.md` |
| Deferred / cut scope | `spec.md` → Out of scope, with revisit trigger |
| File-by-file tasks | **not the council's job** — produced by `/tasks` |

---

## `council/00-problem.md`

```markdown
# <Title> — Problem Anchor

## The Main Problem
<1–2 sentences. The problem underneath the request, not the proposed solution.>

## Context
<What exists today; why this is coming up now.>

## Known constraints
- <tech stack, deadline, team size, compliance, budget — each one explicit>

## Out of scope (declared up front)
- <what this effort will NOT touch>

## Council seated
| Persona | Seat | Why seated |
|---|---|---|
| rafachafa | Pragmatist Senior Dev | always |
| ... | ... | ... |

## Mode & sizing
<greenfield / hardening; small / large; N proposals, M rounds; agent-call budget target and why.>
```

---

## `council/02-proposals.md`

```markdown
# <Title> — Proposals

## Proposal A — <name> (author: rafachafa, Pragmatist)
- **Approach:** <the shape of the solution>
- **Phase outline:** <high-level phases — design level, not file tasks>
- **Data-model changes:** <tables/fields/migrations, or "none">
- **Explicitly cut:** <what this proposal chose NOT to do, and why>
- **Author-admitted risks:** <failure modes the author already sees>
- **Traces to:** FR1, FR3, ...

## Proposal B — <name> (author: gamachiel, Architect)
<same structure>

## Proposal C — <name> (author: kings, Product)   [if product-shaped]
<same structure>

## Outcome
- **Selected:** <A / B / C / arbitrated hybrid>
- **Rejected — and why they lost:**
  - Proposal X: <the specific objection that killed it, who raised it>
```

---

## `council/03-decisions.md`

```markdown
# <Title> — Decision Records

One record per genuinely contested decision. Dissent is kept verbatim — a plan that hides its
controversies is a trap for future readers.

## D1 — <the decision, one line>
- **Context:** <what forced a choice>
- **Options considered:** <the real alternatives>
- **Arguments for:** <persona (Role)> — <argument>
- **Arguments against:** <persona (Role)> — <argument>
- **Verdict:** <what was decided> — by <consensus / Chair arbitration>
- **Who ticked:** <persona(s) who conceded — "tick tick tick">
- **Dissent (kept):** <the losing argument, in full, so it can be revisited>
- **Revisit trigger:** <the condition under which we should reopen this>
```

In **hardening** mode, also record here what the council *changed* about a pre-existing
`spec.md` / `plan.md` and why — so the upgrade is auditable, not silent.

---

## `council/05-risks-and-tests.md`

```markdown
# <Title> — Risks & Test Scenarios

The full analysis behind `plan.md`'s Risks & Test-strategy sections — the paths most worth
verifying, and what could go wrong beyond the happy path.

## Edge cases
- EC1: <case — empty/huge/concurrent/second-run/partial-failure> → <expected handling> → FR<n>

## Failure modes
- FM1: <what fails> → <blast radius / who feels it> → <mitigation in the plan, or accepted>

## Key test scenarios
- TS1: <scenario worth verifying>. Given <state>, when <action>, then <expected>. Covers FR<n>.

## Accepted risks
- <risks the council consciously chose to live with, with who accepted them (from D-records)>
```
