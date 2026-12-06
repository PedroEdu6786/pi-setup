# Librarian Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or superpowers:subagent-driven-development. Steps use checkbox syntax for tracking.

**Goal:** Install a read-only Pi agent named `librarian`.

**Architecture:** A Pi role selects Sonnet 5.5 and the `librarian` skill. The skill reads the selected company's Filing Guide; a bundled blank guide can be adopted explicitly. Specialist routing goes through the caller until equivalent child access can be enforced.

**Tech stack:** Pi Markdown agent and skill, Obsidian Markdown, existing subagent extension.

**Spec:** [Librarian agent definition](../../librarian-agent-definition.md)

## Global constraints

- No vault writes, migration, retention job, permanent workers, or external fetches.
- No company selected by default. No forked context or read of out-of-scope links. Pi tools are not a filesystem sandbox.
- The installed role must be `librarian` with `openrouter/anthropic/claude-sonnet-5.5` and `medium` thinking.

## Task: Ship and check the role and skill

- [x] Establish that `librarian` is absent. Prepare a fictional lookup/filing scenario that includes an out-of-scope link, unverified runtime claim, and an existing change with a related acceptance criterion.
- [x] Create `pi/agents/librarian.md`, `skills/librarian/SKILL.md` and skill reference/templates. Register in `AGENT-INDEX.md` and `pi/AGENTS.md`.
- [x] Validate the paths, installed model, and safe tool list. Install only these new assets in the established user agent/skill directories; do not replace existing files.
- [x] Exercise the role on fictional notes and inspect its response for source specificity, scope handling, and the expected **Update** recommendation. The rerun cited the status section, treated deployment as unverified, chose one existing change section, and declined an out-of-scope title. Fixture hashes were unchanged. This tests behavior, not filesystem isolation.
