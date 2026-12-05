# SDD model routing in Pi

Read this contract before starting an SDD phase in Pi. For isolated subagent phases, use explicit OpenRouter-qualified selectors, not inherited models or bundled agent defaults. Requirements stays in the main conversation and uses its active model without a model-selection gate.

## Phase models

Validated against Pi's available models and OpenRouter's live catalog on 2026-11-02. Opus 5.5 and GPT-6.1 Sol are the latest stable releases verified on that date; these pins do not automatically advance.

| Skill | Pi model selector | Execution |
| --- | --- | --- |
| requirements | Active session model; Sonnet 5.5 preferred, not required | Main conversation; never block for a model switch |
| spec | `openrouter/anthropic/claude-opus-5.5` | Isolated subagent |
| plan | `openrouter/anthropic/claude-opus-5.5` | Isolated subagent |
| tasks | `openrouter/anthropic/claude-sonnet-5.5` | Isolated subagent |
| implement | `openrouter/openai/gpt-6.2-sol` | Isolated subagent |

The first `openrouter/` selects the Pi provider. The remaining string is the exact OpenRouter model ID. Do not send the Pi provider prefix as part of an API model ID. Do not substitute shorthand (`opus`, `sonnet`, `sol`), old hyphenated versions (`claude-opus-4-6`), preview/batch variants, or another provider.

## Before execution

1. For isolated subagent phases only, confirm the exact provider + model ID appears in `pi --list-models` (read its columns; search is fuzzy). If unavailable, run `pi update --models` once and check again. If still missing, stop and report the selector; do not invent a replacement or silently inherit the parent model. Never print credentials.
2. For requirements, proceed with the active conversation model, including `openrouter/auto`. Sonnet 5.5 is a non-blocking preference only. Skip subagent-model preflight; never require a model switch or a command retry to start the discussion. A skill cannot switch the main session model merely by declaring it. Do not change the global default, spawn a substitute conversation, or claim Sonnet is active without runtime evidence.
3. For the other phases, call Pi's `subagent` tool with an explicit `model` from the table, `cwd: REPO_ROOT`, and `interactive: false`. Omit `agent` to avoid unrelated bundled personas, model defaults, or backend selection. Pass the absolute skill path, storage contract path, resolved paths, user request, and `SDD execution role: execute the brief directly; do not redispatch this phase` in `task`. When already in that execution role, perform the work directly without spawning another copy. A bare spawn has no `auto-exit` agent default: honor the harness's completion instructions, including calling its child-only `subagent_done` tool after the final phase report when required, so the parent receives completion.
4. Subagent calls are asynchronous. After dispatch, end the turn or do independent work; rely on automatic completion delivery. Do not poll, sleep, or claim completion before receiving the result. Relay only the phase's return contract.
5. On an unknown-model error or HTTP 404, check the exact selector against Pi and the live public catalog at `https://openrouter.ai/api/v1/models` (compare its `data[].id` with the ID after the Pi provider prefix). Distinguish a missing model from endpoint/routing errors. Stop and surface the actual error if unresolved; do not blindly retry the same bad ID, edit cached catalogs, or fabricate success. Catalog presence alone does not prove inference availability.

## Commands and portability

Use `/skill:requirements`, `/skill:spec`, `/skill:plan`, `/skill:tasks`, and `/skill:implement` in Pi. In particular, `/plan` may invoke the subagent extension's separate planning workflow instead of the SDD skill.

Outside Pi, inspect the runtime's supported model selection and delegation API. Do not send these provider-qualified strings to Claude/Codex tools that do not accept them. Report unsupported model routing rather than silently claiming the requested models were used.
