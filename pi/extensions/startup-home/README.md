# Pi startup home

A compact, theme-native home for personal Pi sessions. It replaces only the startup header; pi-style still owns the editor, status line, messages, and tool presentation. Requires Pi 1.4.0's public extension API.

## Use it

Restart Pi for the full entrance, or run `/reload` to load the extension into the current session. Existing conversations get a one-line header, not a splash.

| Command | Result |
| --- | --- |
| `/home` | Open a compact, centered menu for Skills, Plugins, and Tools. |
| `/home skills` | Search skills and open a short description. |
| `/home extensions` | Browse Plugins (known command/tool extension sources). |
| `/home tools` | Search registered non-hidden tools and inspect their descriptions. |
| `/home motion off` | Stop the sweep and disable it until reload/restart. |
| `/home motion on` | Allow the sweep on the next `/new`, unless the CLI flag disables it. |

All browsing stays in the same centered, bordered card, with horizontal padding and space above/below the content. Lists show at most seven names at a time; type to filter by name, use ↑↓ to move, and Enter to open a four-line summary. Enter again reveals the full description and source; ↑↓ scrolls those details. Esc returns to the previous view (and closes from Home); Ctrl+C closes from anywhere. Search and selection survive returning from an item.

The card is capped at 76 columns and 22 rows and shrinks for small terminals, keeping the selected item visible. The startup header is unchanged.

Capability browsing is read-only: it never runs a skill/tool, calls a model, changes the tool set, or overwrites your editor draft.

For motion-free launches:

```sh
PI_HOME_ANIMATION=0 pi
# Or for one launch:
pi --home-no-animation
```

## Behavior

- Fresh startup and `/new`: full home; one 840 ms logo sweep, no startup delay or input capture.
- First prompt, agent run, or shell command: collapse to one line.
- Resumed/forked sessions and conversations reloaded in place: compact header, no animation.
- Empty `/reload`: full home without replaying the animation.
- Narrow/short terminals: stacked or six-line layout; wide terminals: two columns.
- Live themes and model changes are respected. No render-time disk or network access.
- Git branch is read asynchronously at session start and on `/home`, with a 1.2 second timeout and cancellation on replacement/shutdown. Missing Git/non-repo directories omit the branch.
- RPC, JSON, and print mode: no header, animation, or Git process.

“Ready to prompt” describes the editor, **not** provider authentication or MCP health. Pi's own diagnostics remain visible. Use `/mcp` for server health when the MCP extension is enabled.

### Count semantics

- **Skills:** runtime skill inventory from `getCommands()` (Pi includes loaded skills even when skill slash commands are disabled).
- **Extensions ≥N:** distinct source paths exposed by registered commands/tools. The public API does not expose all event-only extensions, so this is explicitly a lower bound, not a disk scan or package count. Built-in tools aren't counted as extensions.
- **Tools:** registered non-hidden tools; “active” means declared to the model, not an authenticated/healthy remote connection. Deferred/codemode tools can be callable without being active.

## Configuration and rollback

Integration in `~/.pi/agent/settings.json`:

```json
{
  "quietStartup": "header",
  "piStyle": { "startup": { "mode": "off" } }
}
```

`quietStartup: "header"` hides the native resource inventory but keeps diagnostics and the custom header. Turning off only pi-style startup prevents competing header owners. A project-level or session pi-style override can turn its header back on; keep its startup mode off while using this extension. `--verbose` deliberately brings the native listings back.

To revert:

1. Move `~/.pi/agent/extensions/startup-home/` outside the extensions directory.
2. Remove `quietStartup` (or restore its previous value), and restore pi-style's startup mode to `compact` (or remove that override).
3. Restart Pi.

The original settings were backed up at `~/.pi/agent/backups/settings-before-startup-home-20261026-125240.json`. Prefer reverting just these settings rather than restoring the whole backup if other settings have changed since installation.

## Verify

```sh
node --test ~/.pi/agent/extensions/startup-home/tests/home.test.mjs
```

Tests use the installed Pi dependencies via jiti; no application repository dependencies or model requests are needed. Coverage includes width/Unicode safety, themes, resource provenance, hidden tools, motion bounds and teardown, fresh/resumed/reloaded sessions, non-TUI modes, stale Git completions, and read-only browsing. All browser screens are checked across 1–40 terminal rows, including search, empty results, summary/expanded details, back navigation, focus propagation, and selection preservation.

Compact browser verification: 34 tests passed, strict TypeScript checking against the installed Pi 1.4.0 declarations passed, and a separate read-only review found no concrete correctness issues. Offline terminal smoke checks covered fullscreen and regular mode, menu/list/detail navigation, filtering, and fullscreen resizing from 110×40 to 60×8. No model requests were made. The earlier installation verification also covered pi-style coexistence, `/reload`, and shell-command collapse.
