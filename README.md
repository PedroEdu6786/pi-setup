<h1 align="center">Pi Setup</h1>

<p align="center"><em>Plan with care. Build what’s needed. Check before shipping.</em></p>

<p align="center">
  <img alt="Snapshot: Pi 1.8.0" src="https://img.shields.io/badge/Pi%20snapshot-1.8.0-24292f?style=flat-square">
  <img alt="Node.js 26.12.1" src="https://img.shields.io/badge/Node.js-26.12.1-356859?style=flat-square">
  <img alt="Manual restore" src="https://img.shields.io/badge/restore-manual-6f42c1?style=flat-square">
</p>

<p align="center">
  <a href="#restore">Restore</a> ·
  <a href="AGENT-INDEX.md">Agent Index</a> ·
  <a href="skills/_shared/factory-engineering-rules.md">Engineering Rules</a> ·
  <a href="#credits-and-upstream-references">Credits</a>
</p>

---

## What’s inside

A personal, restorable snapshot of my [Pi](https://github.com/earendil-works/pi) coding environment: agent prompts, workflows, extensions, settings, and a theme. **Cloning this repo doesn’t change your live setup.**

| I want to… | Start here |
| --- | --- |
| Get a change built and verified | [`foreman`](pi/agents/foreman.md) leads the run; [`shipwright`](pi/agents/shipwright.md) builds the approved task. |
| Agree on a plan before building | [`super-manager`](pi/agents/super-manager.md) works with you on scope and coordinates the design. |
| Stress-test a consequential design | [Planning Council](skills/planning-council/SKILL.md) compares independent proposals and hands off its own spec and plan. It runs separately from Factory. |
| Review a pull request | [Factory Review](skills/factory-review/SKILL.md) uses code, architecture, and SQL checks as needed and drafts feedback for approval. |

The [Agent Index](AGENT-INDEX.md) lists all 12 Pi agents and six Planning Council personas. The engineering rules and upstream references are readable offline.

## Restore

### 1. Clone and install

This is a private repo. The snapshot was taken with Pi 1.8.0 and Node.js 26.12.1.

```sh
gh repo clone PedroEdu6786/pi-setup
cd pi-setup
npm install -g @earendil-works/pi-coding-agent@1.8.0
```

### 2. Preview the restore

Back up the destination directories first. If the preview looks right, rerun the three `rsync` commands without `-n`. Matching files are replaced; other files are left alone.

```sh
pi_dir="${PI_CODING_AGENT_DIR:-$HOME/.pi/agent}"
mkdir -p "$pi_dir" "$HOME/.agents/agents" "$HOME/.agents/skills"
rsync -avn pi/ "$pi_dir/"
rsync -avn shared-agents/ "$HOME/.agents/agents/"
rsync -avn skills/ "$HOME/.agents/skills/"
```

<details>
<summary>Upgrading an older snapshot? Move retired agent overrides out of the discovery path.</summary>

Before restoring, move these files out of `$pi_dir/agents/` (names listed without `.md`):

- **Old generic overrides:** `architect`, `code-design-adviser`, `ic-code-design-adviser`, `implementation-author`, `planner`, `reviewer`, `worker`.
- **Previous Factory IDs:** `factory-worker`, `factory-reviewer`, `factory-architect`, `factory-sql-reviewer`, `sql-reviewer`, `factory-manager`, `factory-plan-manager`, `factory-project-manager`, `factory-scout`, `factory-planner`, `factory-planner-alt`, `factory-sql-validator`, `project-lead`.

The Pi subagent package may still provide some generic agents outside the Factory workflow.

</details>

### 3. Reconnect Pi

```sh
pi list --no-approve
pi update --extensions --no-approve
```

Open Pi and use `/login` to reconnect your model provider. Unpinned packages may install newer versions than the snapshot originally used.

### What the skill snapshot covers

- **Factory:** `factory-manager`, `factory-plan`, and `factory-review`, including their helper scripts, the [engineering rules index](skills/_shared/factory-engineering-rules.md), individual rule files, and scoped TypeScript and C# profiles. Planners, workers, and review lanes open only the rules relevant to their assignment; project rules take precedence.
- **Planning Council:** Standalone design challenge with its own [templates and handoff](skills/planning-council/SKILL.md). It does not run inside Factory.

When upgrading an older snapshot, move the retired `requirements`, `spec`, `plan`, `tasks`, and `implement` directories out of `~/.agents/skills/`; the restore copy does not remove them.

Install the remaining skills in `~/.agents/skills/` only. Pi discovers them there; copying them into `$pi_dir/skills/` as well can create duplicate commands. Superpowers and Ponytail are restored from the package declarations instead. Other local, synced, and work-specific skills are not in this snapshot.

Planning Council's persona setup and bundled debate protocol are described in its [skill instructions](skills/planning-council/SKILL.md). Restoring this snapshot does not modify separate Claude installations.

### Reconnect MCP servers separately

- If you already have `mcp.json`, merge entries manually. On a clean setup, copy `mcp.example.json` to `$pi_dir/mcp.json` and edit that local copy.
- Work server addresses are placeholders. Retrieve the real URLs from the approved work configuration. Provide `IX_MCP_TOKEN` from your secret manager, not from Git. For Slack, supply your OAuth client ID and inject `SLACK_MCP_CLIENT_SECRET`. Set `enabled` to `true` only after configuring each disabled server.
- CodeGraph needs the `codegraph` executable on PATH (the original installation used the npm package `@colbymchenry/codegraph`). Use `/mcp` in Pi to verify connections and sign in where required.

### Restore dependencies outside Pi

| Dependency | What to restore separately |
| --- | --- |
| Planning and review tools | Restore access to your Obsidian vault separately; no vault notes are included. Factory helper scripts require the relevant local tools, such as Graphify for code maps and GitHub CLI for PR review. |
| Factory SQL lane | After restoring the Factory skills, make sure `factory-manager` and `factory-review` dispatch `sql-check`, not the retired Factory-specific reviewer. Keep `sql-runner` for owner-approved QA evidence. Remove `agents/factory-sql-reviewer.md` if restoring over the old snapshot. |
| Palace Knowledge | Restore the skill and access to the vault from approved work sources. The vault is not in this repo. |
| Machine-specific paths | Some agent definitions and instructions use absolute paths. Adjust them if your home directory or project locations change. |
| Local tools | Install `fd` with your package manager rather than copying the machine-specific binary (macOS: `brew install fd`). Install Herdr separately if you want the Herdr integrations. |

## Credits and upstream references

Thanks to the projects that make this setup possible.

| Used in this setup | What it provides |
| --- | --- |
| [Pi](https://github.com/earendil-works/pi) and [pi-interactive-subagents](https://github.com/HazAT/pi-interactive-subagents) | Agent harness and visible subagent panes. |
| [Superpowers](https://github.com/obra/superpowers) and [Ponytail](https://github.com/DietrichGebert/ponytail) | Development workflows, small-change guidance, and the review format that inspired Factory's reports. |
| [pi-style](https://github.com/quanpersie2001/pi-style) | Pi styling package. |
| [Graphify](https://github.com/Graphify-Labs/graphify), [CodeGraph](https://github.com/colbymchenry/codegraph), and [GitHub CLI](https://github.com/cli/cli) | Code maps, repository navigation, and GitHub PR workflow tools. |

The Factory engineering rules are written locally. The [local reference library](skills/_shared/factory-references/README.md) holds selected upstream instructions by category so agents can read them offline. The links below credit the originals; they are not installed dependencies:

- [Google Engineering Practices](https://github.com/google/eng-practices) and [Google Style Guides](https://github.com/google/styleguide): review design, complexity, testing, and TypeScript type safety.
- [.NET Runtime](https://github.com/dotnet/runtime), [VS Code](https://github.com/microsoft/vscode), [Awesome Copilot](https://github.com/github/awesome-copilot), and [AGENTS.md](https://github.com/agentsmd/agents.md): scoped agent guidance, project instructions, and .NET design and C# practices.
- [Microsoft Cloud Design Patterns](https://github.com/mspnp/cloud-design-patterns) and the [Azure Architecture Center](https://learn.microsoft.com/en-us/azure/architecture/patterns/): explaining where a pattern fits and where it doesn't.
- [ArchUnit](https://github.com/TNG/ArchUnit) and [dependency-cruiser](https://github.com/sverweij/dependency-cruiser): examples of checking architectural boundaries with tools.
- [Uber Go Style Guide](https://github.com/uber-go/guide) and [Python PEPs](https://github.com/python/peps): cross-language research on error handling and idiomatic defaults.

## Check the extension tests

With the npm installation of Pi above, run:

```sh
PI_PACKAGE_DIR="$(npm root -g)/@earendil-works/pi-coding-agent" \
  node --test $(find pi/extensions -name '*.test.mjs')
```

## Refresh the snapshot

Copy only the intended settings, instructions, agent definitions, extensions, and themes into their existing repo paths. For `skills/`, refresh only the listed skill directories and shared references. Review supporting scripts and notes before adding any new skill; do not mirror the entire global skill directory. Keep MCP changes in the template and do not copy the live file. Review the staged diff and run `gitleaks git --staged --redact` before committing. Never commit credentials, sessions, logs, trust decisions, vault files, or package caches.
