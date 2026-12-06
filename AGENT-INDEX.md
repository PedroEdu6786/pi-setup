# Agent index

Start with **`foreman`** when you want a change built and verified. Start with **`super-manager`** when you want to clarify a problem and agree on a plan before building. The IDs below link to their prompts.

## Factory agents

| Agent | When to use it |
| --- | --- |
| [`foreman`](pi/agents/foreman.md) | Leads the whole run: agrees on scope, delegates, verifies the result, and hands it back to you. |
| [`super-manager`](pi/agents/super-manager.md) | Leads planning with you: clarifies intent, coordinates research and review, and hands off an agreed plan without implementing it. |
| [`epic-manager`](pi/agents/epic-manager.md) | Leads **one project** in a multi-project run and reports its changes, checks, and dependencies to the main manager. |
| [`scout`](pi/agents/scout.md) | Traces existing code, callers, conventions, and reuse opportunities. Reports cited facts without editing. |
| [`tech-designer`](pi/agents/tech-designer.md) | Takes an agreed brief and writes a technical design and an executable plan. |
| [`plan-b`](pi/agents/plan-b.md) | Creates an independent second design when the choice matters. Does not build it. |
| [`shipwright`](pi/agents/shipwright.md) | Implements one approved task and reports the checks that verify it. |
| [`code-check`](pi/agents/code-check.md) | Default review lane: requirements, behavior, safety, regression tests, and unnecessary complexity. Also reviews assigned plans. |
| [`architect-check`](pi/agents/architect-check.md) | Reviews shared contracts, existing consumers, layer boundaries, and binding architecture rules. |
| [`sql-check`](pi/agents/sql-check.md) | Reviews data guarantees, transaction behavior, and query cost without executing SQL. |
| [`sql-runner`](pi/agents/sql-runner.md) | Collects evidence from schema or approved, read-only QA queries. Returns evidence, not a review verdict. Never connects to production. |

The agent IDs are distinct from the workflow commands: [`/skill:factory-manager`](skills/factory-manager/SKILL.md), [`/skill:factory-plan`](skills/factory-plan/SKILL.md), and [`/skill:factory-review`](skills/factory-review/SKILL.md). Planners, workers, and reviewers consult the [Factory engineering rules index](skills/_shared/factory-engineering-rules.md).

## Knowledge agents

| Agent | When to use it |
| --- | --- |
| [`librarian`](pi/agents/librarian.md) | Finds and cites company documentation, recommends one filing home, and flags conflicts or repetition. Read-only; pass the authorized company root. See the [generic Librarian skill](skills/librarian/SKILL.md) and [vault layout example](docs/librarian-vault-layout.md). |
| [`palace-knowledge`](pi/agents/palace-knowledge.md) | Investigates Palace terminology, workflows, system ownership, and business rules using the authorized knowledge sources. |

## Planning Council personas

These are perspectives the [Planning Council](skills/planning-council/SKILL.md) chair can call on, not general-purpose agents.

| Persona | Perspective |
| --- | --- |
| [`kings`](shared-agents/kings.md) | Product value and whether the team is solving the right problem. |
| [`rafachafa`](shared-agents/rafachafa.md) | The simplest viable engineering solution. |
| [`gamachiel`](shared-agents/gamachiel.md) | Architecture and long-term system structure. |
| [`estebanquito`](shared-agents/estebanquito.md) | Delivery, sequencing, and acceptance criteria. |
| [`cuid`](shared-agents/cuid.md) | Trust boundaries, security, and testable correctness. |
| [`ponykiller`](shared-agents/ponykiller.md) | Operability, deployment, scale, and cost. |
