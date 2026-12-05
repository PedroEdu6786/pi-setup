# Recover my Pi setup

This is a manual snapshot of my user-level Pi setup. It includes settings, global instructions, 12 Pi agents, 6 shared agents, 9 Factory and planning skills, local extensions and their tests, the custom theme, and a credential-free MCP template. It does not change the live configuration or sync automatically.

## Restore

1. Clone this private repo and install Pi. The snapshot was taken with Pi 1.8.0 and Node.js 26.12.1.

   ```
   gh repo clone PedroEdu6786/pi-setup
   cd pi-setup
   npm install -g @earendil-works/pi-coding-agent@1.8.0
   ```

2. If restoring onto an existing installation, back up the destination directories first. Preview the copy; if it looks right, rerun the three `rsync` commands without `-n`. The copy replaces matching files, but does not delete other files. When updating an older snapshot, move the retired global overrides out of `$pi_dir/agents` first: `architect`, `code-design-adviser`, `ic-code-design-adviser`, `implementation-author`, `planner`, `reviewer`, `scout`, and `worker` (each ending in `.md`). The Pi subagent package can still provide its own versions of some of those names outside the Factory workflow.

   ```
   pi_dir="${PI_CODING_AGENT_DIR:-$HOME/.pi/agent}"
   mkdir -p "$pi_dir" "$HOME/.agents/agents" "$HOME/.agents/skills"
   rsync -avn pi/ "$pi_dir/"
   rsync -avn shared-agents/ "$HOME/.agents/agents/"
   rsync -avn skills/ "$HOME/.agents/skills/"
   ```

3. Run `pi list --no-approve` to check the four package declarations, then `pi update --extensions --no-approve` to install or reconcile them. Open Pi and use `/login` to reconnect your model provider. The unpinned packages may install newer versions than this snapshot originally used.

### What the skill snapshot covers

- **Factory:** `factory-manager`, `factory-plan`, and `factory-review`, including their helper scripts.
- **Planning:** `planning-council`, `requirements`, `spec`, `plan`, `tasks`, and `implement`, including their bundled notes and the two shared SDD references they load.

Install these skills in `~/.agents/skills/` only. Pi discovers them there; copying them into `$pi_dir/skills/` as well can create duplicate commands. Superpowers and Ponytail are restored from the package declarations instead. Other local, synced, and work-specific skills are not in this snapshot.

If you use Planning Council, its older templates and shared personas also reference `spec/SKILL.md`, `plan/SKILL.md`, and `planning-council/references/debate-protocol.md` under `~/.claude/skills/`. If those paths are absent, link them to the restored files (or adjust the references locally). Don’t replace an existing Claude skill without checking it first.

### Reconnect MCP servers separately

- If you already have `mcp.json`, merge entries manually. On a clean setup, copy `mcp.example.json` to `$pi_dir/mcp.json` and edit that local copy.
- Work server addresses are placeholders. Retrieve the real URLs from the approved work configuration. Provide `IX_MCP_TOKEN` from your secret manager, not from Git. For Slack, supply your OAuth client ID and inject `SLACK_MCP_CLIENT_SECRET`. Set `enabled` to `true` only after configuring each disabled server.
- CodeGraph needs the `codegraph` executable on PATH (the original installation used the npm package `@colbymchenry/codegraph`). Use `/mcp` in Pi to verify connections and sign in where required.

### Restore dependencies outside Pi

| Dependency | What to restore separately |
| --- | --- |
| Planning and review tools | Restore access to your Obsidian vault separately; no vault notes are included. Factory helper scripts require the relevant local tools, such as Graphify for code maps and GitHub CLI for PR review. |
| Factory SQL lane | After restoring the Factory skills, make sure `factory-manager` and `factory-review` dispatch `sql-reviewer`, not the retired Factory-specific reviewer. Keep `factory-sql-validator` for owner-approved QA evidence. Remove `agents/factory-sql-reviewer.md` if restoring over the old snapshot. |
| Palace Knowledge | Restore the skill and access to the vault from approved work sources. The vault is not in this repo. |
| Machine-specific paths | Some agent definitions and instructions use absolute paths. Adjust them if your home directory or project locations change. |
| Local tools | Install `fd` with your package manager rather than copying the machine-specific binary (macOS: `brew install fd`). Install Herdr separately if you want the Herdr integrations. |

## Check the extension tests

With the npm installation of Pi above, run:

```sh
PI_PACKAGE_DIR="$(npm root -g)/@earendil-works/pi-coding-agent" \
  node --test $(find pi/extensions -name '*.test.mjs')
```

## Refresh the snapshot

Copy only the intended settings, instructions, agent definitions, extensions, and themes into their existing repo paths. For `skills/`, refresh only the listed skill directories and shared references. Review supporting scripts and notes before adding any new skill; do not mirror the entire global skill directory. Keep MCP changes in the template and do not copy the live file. Review the staged diff and run `gitleaks git --staged --redact` before committing. Never commit credentials, sessions, logs, trust decisions, vault files, or package caches.
