# Agent Guidance Patterns: Shared Playbook vs Language Profile vs Scoped Specialist

Research only. Sources were read via `gh api` (raw contents), fetched 2026-12-05. Nothing was executed.

## Which upstream examples were checked

- [agentsmd/agents.md `AGENTS.md`](https://github.com/agentsmd/agents.md/blob/main/AGENTS.md): a single root file. Next.js project, four sections (dev server, dependencies, coding conventions, commands table). Sections 1–2 are project-specific operational rules; section 3 is two generic bullets.
- [agentsmd/agents.md `README.md`](https://github.com/agentsmd/agents.md/blob/main/README.md): describes AGENTS.md as "a README for agents" and gives a sample with Dev environment / Testing / PR sections. Does not define nested-file precedence in the fetched text.
- [dotnet/runtime `.github/copilot-instructions.md`](https://github.com/dotnet/runtime/blob/main/.github/copilot-instructions.md): repo-wide file (105 lines). Holds PR process, publication authorization rules, and test-file conventions (line 41). Points to `.github/instructions/` for code conventions.
- [dotnet/runtime `.github/instructions/conventions.instructions.md`](https://github.com/dotnet/runtime/blob/main/.github/instructions/conventions.instructions.md): frontmatter `applyTo: "src/**"`. Sits under a general "Change Scope & Justification" section ("Prefer the simplest solution that works", "Justify each addition").
- [dotnet/runtime `.github/instructions/csharp.instructions.md`](https://github.com/dotnet/runtime/blob/main/.github/instructions/csharp.instructions.md): `applyTo: "**/*.cs"`.
- [dotnet/runtime `.github/instructions/tests.instructions.md`](https://github.com/dotnet/runtime/blob/main/.github/instructions/tests.instructions.md): `applyTo: "src/tests/**,**/tests/**"`.
- [dotnet/runtime `.github/instructions/native.instructions.md`](https://github.com/dotnet/runtime/blob/main/.github/instructions/native.instructions.md): `applyTo` lists C/C++/asm extensions.
- [microsoft/vscode `AGENTS.md`](https://github.com/microsoft/vscode/blob/main/AGENTS.md): 7 lines. A thin pointer to `.github/copilot-instructions.md` plus one cancellation rule and an anchor link.
- [microsoft/vscode `.github/copilot-instructions.md`](https://github.com/microsoft/vscode/blob/main/.github/copilot-instructions.md): 179 lines. Project overview, validation, coding guidelines, and a pointer to `instructions/*.instructions.md` files (e.g. design-tokens, design-system skill).
- [microsoft/vscode `src/vs/workbench/contrib/imageCarousel/AGENTS.md`](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/imageCarousel/AGENTS.md): 64 lines, a nested, feature-scoped living doc (architecture, URI scheme, design decisions). Last commit 2026-11-18.
- [microsoft/vscode `src/vs/platform/agentHost/test/node/AGENTS.md`](https://github.com/microsoft/vscode/blob/main/src/vs/platform/agentHost/test/node/AGENTS.md): one-rule nested file. Tests touching SessionDatabase must use `SessionDatabase.open(':memory:')`.
- [microsoft/vscode `src/vs/platform/agentHost/AGENTS.md`](https://github.com/microsoft/vscode/blob/main/src/vs/platform/agentHost/AGENTS.md): nested "living spec" that says to keep it in sync with code after changes.
- [microsoft/vscode `extensions/copilot/src/platform/authentication/common/AGENTS.md`](https://github.com/microsoft/vscode/blob/main/extensions/copilot/src/platform/authentication/common/AGENTS.md): nested usage guide for one service (session kinds).
- [github/awesome-copilot `instructions/agents.instructions.md`](https://github.com/github/awesome-copilot/blob/main/instructions/agents.instructions.md): 997 lines; `applyTo: '**/*.agent.md'`. A meta-guide for writing custom agent files.
- [github/awesome-copilot `instructions/agent-safety.instructions.md`](https://github.com/github/awesome-copilot/blob/main/instructions/agent-safety.instructions.md): `applyTo: '**'`. Governance principles (fail closed, least privilege, allowlists, append-only audit).
- [github/awesome-copilot `docs/README.instructions.md`](https://github.com/github/awesome-copilot/blob/main/docs/README.instructions.md): states that the `applyTo` patterns of a resource "are not enforced" when it is copied into the repo-wide `.github/copilot-instructions.md`.

## Key question 1: shared playbook vs language profile vs spawned specialist

### Takeaway
Production repos use three layers. A repo-wide file holds process and authorization rules. Scoped instruction files hold language or area conventions and say which others to combine with. Nested AGENTS.md files hold feature-local facts. None of the sources I read spawns a separate specialist agent per language from these files; the specialist role is expressed as a `.agent.md` file (awesome-copilot) or a skill, not as a runtime spawn.

### Cited Findings
- dotnet/runtime splits into one general file (`conventions`, `applyTo: "src/**"`) plus language files (`csharp`, `native`) and area files (`jit`, `system-net-*`, `cdac`, etc.). Each language file says to "also apply" `conventions` and `tests`. — [conventions](https://github.com/dotnet/runtime/blob/main/.github/instructions/conventions.instructions.md), [csharp](https://github.com/dotnet/runtime/blob/main/.github/instructions/csharp.instructions.md), [native](https://github.com/dotnet/runtime/blob/main/.github/instructions/native.instructions.md)
- dotnet/runtime's `tests` file notes that test conventions "differ across areas" (libraries use xUnit; `src/tests/` uses a `return 100` convention) and tells the reader to apply area rules when they conflict. — [tests](https://github.com/dotnet/runtime/blob/main/.github/instructions/tests.instructions.md)
- dotnet/runtime's `conventions` file states: "Where a more specific file conflicts with a general one, the more specific file wins." — [conventions](https://github.com/dotnet/runtime/blob/main/.github/instructions/conventions.instructions.md)
- dotnet/runtime keeps process and authorization in the repo-wide file, not in the scoped files (e.g. publication authorization, PR process). — [copilot-instructions](https://github.com/dotnet/runtime/blob/main/.github/copilot-instructions.md), lines 53–55; `conventions` points back to it for PR process.
- dotnet/runtime's repo-wide file opens with a user-override clause: "If at any time, the user directs you explicitly to override any of these instructions, the user's directive overrides said instructions." — [copilot-instructions](https://github.com/dotnet/runtime/blob/main/.github/copilot-instructions.md), line 1
- microsoft/vscode uses a thin root `AGENTS.md` that defers to `.github/copilot-instructions.md`, and that file points to `instructions/*.instructions.md` for topics such as design tokens. — [AGENTS.md](https://github.com/microsoft/vscode/blob/main/AGENTS.md), [copilot-instructions](https://github.com/microsoft/vscode/blob/main/.github/copilot-instructions.md), line 115
- microsoft/vscode puts feature-local rules in nested AGENTS.md files next to the code (imageCarousel, agentHost, agentHost/test/node, copilot authentication). These files contain architecture and gotchas, not generic style. — [imageCarousel AGENTS.md](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/imageCarousel/AGENTS.md)
- The nested vscode `agentHost/test/node/AGENTS.md` is a one-rule file that is a hard requirement ("MUST use an in-memory database"). — [agentHost test AGENTS.md](https://github.com/microsoft/vscode/blob/main/src/vs/platform/agentHost/test/node/AGENTS.md)
- awesome-copilot uses `applyTo` glob frontmatter for scoped files (`**/*.agent.md`, `**`), and its own docs warn that `applyTo` is not enforced when a file is merged into the repo-wide instructions. — [agents.instructions.md](https://github.com/github/awesome-copilot/blob/main/instructions/agents.instructions.md), [agent-safety.instructions.md](https://github.com/github/awesome-copilot/blob/main/instructions/agent-safety.instructions.md), [docs/README.instructions.md](https://github.com/github/awesome-copilot/blob/main/docs/README.instructions.md)
- agentsmd/agents.md is a single-file example with project-specific operational rules (dev server only, do not run production build in agent sessions, lockfile sync). — [AGENTS.md](https://github.com/agentsmd/agents.md/blob/main/AGENTS.md), sections 1–4

### Inferences
- The shared playbook should hold only rules that apply to every change: scope discipline, root-cause fixes, authorization, and the publication contract. dotnet's `conventions` file is a good template for the "always apply" layer.
- Language profiles work best as small files with an `applyTo` glob plus a line naming the general files to combine with. Do not put process rules in them.
- Nested notes fit feature-local facts that a reader cannot infer from the code (in-memory DB rule, service usage gotchas). They are a poor fit for generic style rules.
- Because `applyTo` is not enforced in the repo-wide file (per awesome-copilot docs), a Factory setup that concatenates files should not rely on globs alone. Keep the "which files apply" logic explicit in each file's text.

### Gaps
- I did not find a source that spawns a separate specialist agent per language from these files. The specialist pattern I found is `.agent.md` files (awesome-copilot, dotnet `.github/agents/`), which are user-invoked agent definitions. Runtime routing logic was not inspected in any repo.
- I did not verify the frontmatter of every vscode `.github/instructions/*.md` file; I read only the file list and the design-tokens pointer.

## Key question 2: how scoping semantics are defined in source

### Takeaway
Scope is defined by file location and by `applyTo` globs in frontmatter. Precedence between files is written as prose inside the files ("more specific wins", "also apply"), not enforced by a tool I could find. The AGENTS.md "nearest file wins" rule was not confirmed from the fetched text.

### Cited Findings
- Frontmatter scope in dotnet: `applyTo: "src/**"` (conventions), `"**/*.cs"` (csharp), `"src/tests/**,**/tests/**"` (tests). Multiple globs are comma-separated in one string. — [conventions](https://github.com/dotnet/runtime/blob/main/.github/instructions/conventions.instructions.md), [csharp](https://github.com/dotnet/runtime/blob/main/.github/instructions/csharp.instructions.md), [tests](https://github.com/dotnet/runtime/blob/main/.github/instructions/tests.instructions.md)
- awesome-copilot frontmatter also carries `description` and `applyTo`. — [agents.instructions.md](https://github.com/github/awesome-copilot/blob/main/instructions/agents.instructions.md), lines 1–4
- vscode nested AGENTS.md files have no frontmatter; their scope is their directory. — [imageCarousel AGENTS.md](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/imageCarousel/AGENTS.md)
- The vscode nested `agentHost/AGENTS.md` describes itself as a "Living spec — keep in sync with code after each significant change." — [agentHost AGENTS.md](https://github.com/microsoft/vscode/blob/main/src/vs/platform/agentHost/AGENTS.md), header comment

### Inferences
- A scoped file's `applyTo` decides when it loads. A file that says "also apply X" depends on X being loaded too, so the dependency must be written in prose.
- Directory-scoped AGENTS.md files work by location, so they need no glob. Keep them within the feature folder so they only load when that folder is in play.

### Gaps
- I could not confirm the AGENTS.md spec's precedence rule for nested files from the fetched sources (agents.md site and the repo README were not sufficient). Do not treat "closest file wins" as verified.
- How the Copilot or other loader resolves multiple matching `applyTo` files, and in what order, is not documented in the sources I read.

## Key question 3: escalation criteria and a validation pilot

### Takeaway
The sources support a split: keep always-on rules short, put language-specific rules in scoped files, and use nested notes for feature facts. They do not provide evidence that this split improves agent output. Any pilot must measure that itself.

### Suggested escalation criteria (my synthesis, not from a source)
Move a rule out of the shared playbook into a language profile when all of these hold:
- It applies only to one language or file glob (for example, C# null-check style or Go test naming).
- It would be wrong or noise for the other languages in the Factory.

Move a rule into a nested, feature-local note when:
- It is a gotcha of one module that a reader cannot derive from the code (dotnet and vscode examples above).
- It is a hard MUST for that folder (vscode agentHost test rule).

Consider a separate specialist (an `.agent.md` or Factory agent) only when:
- The task needs a different tool set or permission level, not just different style rules.
- A language's review checklist is long enough that loading it always would crowd out the task.

Keep these in the shared playbook even when a language file exists:
- Authorization and publication rules (dotnet copilot-instructions, lines 53–55).
- Scope discipline ("Don't bundle unrelated changes"; dotnet conventions).
- Safety defaults such as fail-closed and least privilege (awesome-copilot agent-safety, `applyTo: '**'`).

### Suggested validation pilot (not run)
- Pick two languages already in the Factory. For each, write one scoped file with an `applyTo` glob that defers to the shared playbook.
- Pick 5–10 past tasks in those languages. Run each with (a) the shared playbook only and (b) playbook plus the language file, and compare review findings.
- Measure rule violations found in review, not agent self-reports. Record the prompt and context size for each run.
- Report results as observed for this team. Do not generalize from them without repeating on more tasks.

### Gaps
- No public evidence I found shows that language-scoped files improve agent output. dotnet and vscode show that these files exist in production; they do not report outcomes.
- Context-budget effects (how much always-loaded text an agent can handle) are not covered by any source I read.

## Source reliability notes
- All quoted text was read from the raw file contents on the default branch at fetch time. Line numbers may shift as upstream changes.
- The dotnet, vscode, and awesome-copilot files are maintained by their owners and show real use; agentsmd/agents.md is the spec's own example repo, so its sample is illustrative rather than production evidence.
- I did not execute, install, or load any fetched file.
