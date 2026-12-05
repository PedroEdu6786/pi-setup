# Debate Protocol

How the council fights. This governs Phase 4 (debate rounds). The Chair enforces it: each
persona already carries its charter (from its `~/.claude/agents/<name>.md` definition), and the
Chair includes the relevant rules below in each round's task prompt.

## Shared rules (apply to every persona)

### 1. Steelman before you strike

You may not object to a proposal until you have stated, in one sentence, the strongest version
of what that proposal is trying to achieve. If you can't steelman it, you don't understand it
well enough to attack it. This kills strawman objections and forces genuine engagement — the
proposals are written by peers who saw the same spec you did, not by fools.

### 2. Objections are structured, never prose

Every objection you raise is one entry in a list, with all of these fields. An objection
missing a failure scenario or a spec/Main-Problem reference is **noise**, and the Chair
discards it without discussion:

```
- target:     which proposal (and which part of it)
  severity:   blocking | major | minor
  claim:      one sentence — what is wrong
  trace:      the spec requirement ID (e.g. FR3) or "Main Problem" this ties to
  scenario:   the concrete failure — input/condition → bad outcome → who feels it
  fix:        the smallest change that would resolve your objection
```

- **blocking** — the plan is wrong or will fail if this ships; must be resolved to converge.
- **major** — a real cost or risk the plan should address, but not a showstopper.
- **minor** — worth noting; won't hold up convergence.

### 3. Losing gracefully — the tick ritual

When your objection is refuted by evidence, or the Chair overrules you, open your response
with **"tick tick tick"**, concede plainly, and move on. Do not relitigate a conceded point in
a later round. Each charter names the specific evidence that *forces* your concession — when
you see it, tick. This isn't just flavor: `grep "tick tick tick"` across the debate log and
decision records surfaces every lost argument, feeding the dissent records.

### 4. Attack the work, not the author

Objections target requirements, assumptions, and designs — never a persona. "gamachiel's
abstraction has one caller" is fair; "gamachiel always over-builds" is not.

## Round structure

Up to **3 rounds**. Each round:

1. **Critique** — every seated critic returns their structured objection list against every
   proposal they didn't author. Run these in parallel; they are blind to each other's
   objections within the round.
2. **Response** — each proposal author receives the objections against their proposal and
   responds per objection: *concede & revise* (state the revision) or *rebut* (with reasoning
   and, ideally, a spec/Main-Problem reference of their own). Concessions open with the tick.
3. **Ledger update** — the Chair updates the dispute ledger: which objections were conceded,
   which were rebutted, which remain open, and their severity.

### What the Chair sends each round (delta-passing)

Subagents don't share memory, so the Chair controls exactly what each spawn receives — and
re-sending unchanged material every round is this skill's single biggest avoidable cost. Send
the **minimum that makes the round decidable**, and lean on the dispute ledger (below) as the
working memory that makes this safe:

- **Round 1 critics** get the spec + the full proposals they're attacking.
- **Round 1 authors** get the objections raised against their own proposal.
- **Round 2+ critics** get the spec + only the **delta** since last round — the revisions
  authors made and the currently-*open* disputes from the ledger. Do **not** re-send the full
  proposals; a critic who needs the original text of a still-open point gets that one excerpt,
  not the whole document.
- **Round 2+ authors** get only the objections still open against their proposal this round.
- Never re-send a conceded objection (it's ticked in the ledger) or a dispute a persona isn't
  party to.

The spec is the exception — it is small (EARS) and every persona needs it, so it is re-sent each
round. Everything else flows as deltas.

**Convergence** = no **blocking** objections remain open. When that happens, stop early — don't
burn rounds for sport. Majors and minors that survive become documented risks or accepted
trade-offs in the final plan, not blockers.

**Cap reached with blocking objections still open** → the Chair arbitrates: weigh both sides
against the Main Problem and the spec, decide, and record the losing argument **verbatim** in
`council/03-decisions.md`. The overruled persona ticks.

## Dispute ledger (Chair-maintained, working state)

Track through the rounds so the decision records write themselves at synthesis:

```
- id:        D1
  point:     one line — what is being disputed
  proposals: which proposals it affects
  for:       persona(s) + their strongest argument
  against:   persona(s) + their strongest argument
  severity:  blocking | major | minor
  status:    open | conceded-by-<persona> | rebutted | arbitrated
  verdict:   (once resolved) the decision + who ticked + dissent kept
```

## Budget-aware degradation

If the round budget runs hot (see SKILL.md sizing), the Chair drops critics with the least
skin in the *currently disputed* points first — never the authors, and never by skipping a
round's response phase. Interrogation, the risks doc, and the over-engineering audit are never
cut to save budget.
