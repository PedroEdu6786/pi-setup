<h1 align="center">Pi Setup</h1>

<p align="center"><em>Plan with care. Build what’s needed. Check before shipping.</em></p>

<p align="center">
  <a href="#whats-inside">What’s inside</a> ·
  <a href="#how-i-use-it">How I use it</a> ·
  <a href="#restore">Restore</a> ·
  <a href="AGENT-INDEX.md">Agent index</a>
</p>

**Pi Setup is a restorable snapshot of my [Pi](https://github.com/earendil-works/pi) coding environment.** It captures how I plan changes, delegate work, and review results. Browse it for ideas or restore it on another machine. **Cloning it does not change your live setup.**

## What’s inside

```mermaid
flowchart LR
    accTitle: Contents of the Pi Setup snapshot
    Snapshot[Pi Setup snapshot]
    Snapshot --> Pi["pi/ · Agents, extensions, settings, theme"]
    Snapshot --> Skills["skills/ · Workflows and engineering rules"]
    Snapshot --> Personas["shared-agents/ · Planning Council personas"]
```

- [`pi/`](pi/) — agent prompts, local extensions and tests, package settings, and a custom theme.
- [`skills/`](skills/) — Factory workflows, Planning Council, Obsidian handoffs, the Librarian, and shared engineering rules.
- [`shared-agents/`](shared-agents/) — six Planning Council personas, each with a different review perspective.

## How I use it

A typical Factory run goes from agreeing on scope to handing back a verified change:

```mermaid
flowchart LR
    accTitle: A typical Factory build
    Brief[Agree on scope] --> Plan[Plan the change] --> Build[Build the approved task] --> Check[Review and run checks] --> Handoff[Hand back results and evidence]
```

| I want to… | Start here |
| --- | --- |
| Get a change built and verified | [`/skill:factory-manager`](skills/factory-manager/SKILL.md) leads the run from scope to handoff. |
| Agree on a plan before building | [`/skill:factory-plan`](skills/factory-plan/SKILL.md) clarifies scope and coordinates the design without implementing it. |
| Stress-test a consequential design | [Planning Council](skills/planning-council/SKILL.md) compares independent proposals and hands off a spec and plan. It runs separately from Factory. |
| Review a pull request | [`/skill:factory-review`](skills/factory-review/SKILL.md) runs the relevant review lanes and drafts feedback for approval. |
| Save a session checkpoint or pick up yesterday’s work | Use [`/skill:obsidian-handoff`](skills/obsidian-handoff/SKILL.md) with `write a handoff for the session`, `read yesterday's handoff`, or `summarize what we worked on`. |
| Find or file company knowledge | [`librarian`](pi/agents/librarian.md) finds sources and recommends a home without editing notes. See the [replicable Obsidian layout and local binding example](docs/librarian-vault-layout.md). |

See the [Agent Index](AGENT-INDEX.md) for individual roles and the [engineering rules](skills/_shared/factory-engineering-rules.md) for what planners, builders, and reviewers check.

## Restore

```mermaid
flowchart LR
    accTitle: Restore the Pi Setup snapshot
    Install["1. Clone and install Pi"] --> Preview["2. Back up, preview, and copy"] --> Start["3. Update packages and log in"]
```

### 1. Clone and install

You’ll need access to this private repo, an authenticated GitHub CLI, and Node.js with npm. The snapshot was taken with Pi 1.8.0 and Node.js 26.12.1.

```sh
gh repo clone PedroEdu6786/pi-setup
cd pi-setup
npm install -g @earendil-works/pi-coding-agent@1.8.0
```

### 2. Back up, preview, and copy

| From this repo | To your machine |
| --- | --- |
| `pi/` | `${PI_CODING_AGENT_DIR:-$HOME/.pi/agent}/` |
| `shared-agents/` | `~/.agents/agents/` |
| `skills/` | `~/.agents/skills/` |

Back up any existing destinations first. Run the preview below, then rerun the three `rsync` commands without `-n` when you’re ready to copy. Matching files are replaced; other files are left alone.

```sh
pi_dir="${PI_CODING_AGENT_DIR:-$HOME/.pi/agent}"
mkdir -p "$pi_dir" "$HOME/.agents/agents" "$HOME/.agents/skills"
rsync -avn pi/ "$pi_dir/"
rsync -avn shared-agents/ "$HOME/.agents/agents/"
rsync -avn --exclude='/palace-librarian/' --exclude='/palace-knowledge/' skills/ "$HOME/.agents/skills/"
```

<details>
<summary>Upgrading an older snapshot? Move retired files out of the discovery path.</summary>

Before copying, move these files out of `$pi_dir/agents/` (names listed without `.md`):

- **Old generic overrides:** `architect`, `code-design-adviser`, `ic-code-design-adviser`, `implementation-author`, `planner`, `reviewer`, `worker`.
- **Previous Factory IDs:** `factory-worker`, `factory-reviewer`, `factory-architect`, `factory-sql-reviewer`, `sql-reviewer`, `factory-manager`, `factory-plan-manager`, `factory-project-manager`, `factory-scout`, `factory-planner`, `factory-planner-alt`, `factory-sql-validator`, `project-lead`.

Also move the retired `requirements`, `spec`, `plan`, `tasks`, `implement`, and `slack-handoff` directories out of `~/.agents/skills/`. The restore copy does not delete them. The Pi subagent package may still provide some generic agents outside Factory.

</details>

### 3. Update packages and log in

```sh
pi list --no-approve
pi update --extensions --no-approve
```

Open Pi and use `/login` to connect your model provider. Type `/skill:factory` to check that the Factory commands appear. Unpinned packages may install newer versions than this snapshot originally used.

> Keep the restored skills in `~/.agents/skills/` only; another copy under `$pi_dir/skills/` can create duplicate commands. Superpowers and Ponytail are restored from the package declarations.

### What to set up separately

| If you want to… | What you’ll need |
| --- | --- |
| Run Factory planning or review | Restore access to your Obsidian vault and any tools needed for that workflow, such as Graphify for code maps and GitHub CLI for PR review. |
| Run Planning Council | See its [persona setup and debate protocol](skills/planning-council/SKILL.md). This restore doesn’t modify a separate Claude installation. |
| Use the Librarian | Open or create a company vault using the [vault layout example](docs/librarian-vault-layout.md), fill in its Filing Guide, and give the agent the authorized root. Restore includes the generic skill, not a live vault or a private company binding. |
| Use the Palace Knowledge agent | Restore the skill and authorized vault access from approved work sources. No vault notes are included. |
| Reproduce the local environment | Adjust hard-coded machine paths if needed. Install `fd` (for example, `brew install fd` on macOS) and Herdr separately if you use them. |

External services are not part of the base restore. Configure them separately with the [optional integrations guide](docs/optional-integrations.md).

## Check the extension tests

With the npm installation of Pi above, run:

```sh
PI_PACKAGE_DIR="$(npm root -g)/@earendil-works/pi-coding-agent" \
  node --test $(find pi/extensions -name '*.test.mjs')
```

## Refresh the snapshot

Copy only the intended settings, instructions, agent definitions, extensions, and themes into their existing repo paths. For `skills/`, refresh only the listed skill directories and shared references; don’t mirror the whole directory. Review supporting scripts and notes before adding any skill. Run `gitleaks git --staged --redact` before committing. Never commit credentials, sessions, logs, trust decisions, vault files, or package caches.

## Credits and upstream references

- [Pi](https://github.com/earendil-works/pi) and [pi-interactive-subagents](https://github.com/HazAT/pi-interactive-subagents) provide the agent harness and visible subagent panes.
- [Superpowers](https://github.com/obra/superpowers) and [Ponytail](https://github.com/DietrichGebert/ponytail) provide development workflows and small-change guidance. Ponytail’s review format inspired Factory’s reports.
- [pi-style](https://github.com/quanperie2001/pi-style) provides Pi styling. [Graphify](https://github.com/Graphify-Labs/graphify) and [GitHub CLI](https://github.com/cli/cli) support code mapping and PR workflows.

The Factory engineering rules are written locally. See the [local reference library](skills/_shared/factory-references/README.md) for the upstream sources and offline copies that inform them.
