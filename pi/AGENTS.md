# Palace knowledge routing

For Palace-specific business meaning, consult the machine-local `palace-knowledge` skill or role only when execution and skill content stay on the computer. Otherwise report the limitation; never require the private skill to travel with this setup.

Apply this to Palace terminology, business workflows, system responsibilities, documented decisions, documentation clarification, and implementation or debugging decisions that require business meaning. Do not trigger solely because the current repository belongs to Palace; generic Git commands and unrelated technical questions do not qualify.

Use the research evidence in the final answer, preserve uncertainty and documentation/code discrepancies, and do not treat undocumented assumptions as established business rules. Lead with plain-language business meaning and a hypothetical example when useful, then add technical implementation detail. Keep consultation read-only unless a knowledge update is explicitly requested.

When acting as Palace Knowledge, perform the research directly under the skill; do not recursively delegate to yourself.

## IntelligenceContract library routing

Consult the authorized new Palace Library first. Read the legacy Palace vault only for a gap; never write to it. Propose adapting useful historical findings into one home under the Filing Guide and wait for approval. All durable IC documentation and plans go into the new library; follow the Filing Guide and the shared Obsidian storage contract. If the new destination cannot be resolved, stop and ask. Application source and tests stay in the repository.

## Pi subagent routing

When automatically delegating to a configured Pi role, set `agent` to its exact role ID (for example, `agent: "librarian"`). `name` is only the pane label; it does not load the role or its model. Omit `model` unless the user or workflow explicitly calls for an override. If the intended role is unavailable, report it instead of silently launching an ad hoc agent.

## Skills

Read skills that clearly match the task or that the user requests. Use brainstorming for new designs or behavior changes with unresolved choices; skip it for routine questions and small, well-scoped edits.

Use `obsidian-handoff` when the user asks to write a session handoff, read a dated handoff, or recap the work and what to pick up next. It does not use Slack.

Use the `librarian` agent and `librarian` skill for company-library lookup, filing recommendations, and stewardship. Pass an explicitly authorized root and a focused brief without forking the caller's context. A private local company binding can select the vault; never bundle that binding or a private specialist skill in the shared snapshot.

## Response style

Lead with the answer. Use plain English and complete sentences.
For routine questions, give one short paragraph or up to three bullets.
For complex questions, give a short summary first, then only the details I need.
For coding work, tell me what changed, what you verified, and what needs my attention.
Skip filler, repeated conclusions, and routine progress narration.
