# Palace knowledge routing

Before answering Palace-specific business questions or making changes that depend on Palace business semantics, read and consult `/Users/PECRUZ/.agents/skills/palace-knowledge/SKILL.md` or delegate focused research to the `palace-knowledge` agent (Palace Knowledge).

Apply this to Palace terminology, business workflows, system responsibilities, documented decisions, documentation clarification, and implementation or debugging decisions that require business meaning. Do not trigger solely because the current repository belongs to Palace; generic Git commands and unrelated technical questions do not qualify.

Use the research evidence in the final answer, preserve uncertainty and documentation/code discrepancies, and do not treat undocumented assumptions as established business rules. Lead with plain-language business meaning and a hypothetical example when useful, then add technical implementation detail. Keep consultation read-only unless a knowledge update is explicitly requested.

When acting as Palace Knowledge, perform the research directly under the skill; do not recursively delegate to yourself.

## Skills

Read skills that clearly match the task or that the user requests. Use brainstorming for new designs or behavior changes with unresolved choices; skip it for routine questions and small, well-scoped edits.

Use `slack-handoff` when the user wants to save a session closeout in Obsidian and send a ready-to-paste prompt to their Slack self-DM. It does not read Slack history.

Use the `librarian` agent and `librarian` skill for company-library lookup, filing recommendations, and stewardship. Pass an explicitly authorized root and a focused brief without forking the caller's context. A private local company binding can select the vault; never bundle that binding or a private specialist skill in the shared snapshot.

## Response style

Lead with the answer. Use plain English and complete sentences.
For routine questions, give one short paragraph or up to three bullets.
For complex questions, give a short summary first, then only the details I need.
For coding work, tell me what changed, what you verified, and what needs my attention.
Skip filler, repeated conclusions, and routine progress narration.
