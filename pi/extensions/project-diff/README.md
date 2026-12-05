# Full-screen project diff

Run `/reload`, then `/diff` to browse **all uncommitted changes** in the current Git project. The browser fills the terminal: files grouped by folder on the left, a color-coded unified diff on the right. Moving to a file previews it immediately.

## Navigation

| Key | Action |
| --- | --- |
| ↑ / ↓ or j / k | Move through files, or scroll the focused diff pane |
| Enter | Focus the diff |
| Tab / Shift+Tab | Switch between files and diff |
| Page Up / Page Down | Move a page in the focused pane |
| Home / End | First/last file, or start/end of the diff |
| ← / → | Pan long diff lines horizontally |
| `[` / `]` | Previous/next file from either pane |
| n / p | Next/previous changed section (hunk) |
| r | Refresh from disk, preserving the selected file if it still exists |
| Esc / q / Ctrl+C | Close and return to the conversation |

Below 72 columns, one pane is shown at a time; use Tab to switch. The selected file's complete path appears along the bottom. Diff lines include old and new line numbers where available.

## What is shown

- **Staged** and **Unstaged** changes are separate sections. They are not combined against HEAD, so changes that cancel each other out remain visible.
- **New, untracked files** are included; Git-ignored files are excluded.
- File status has two columns: **index / worktree**. `M` = modified, `A` = added, `D` = deleted, `R` = renamed, `U` = unmerged, `·` = unchanged, and `??` = untracked.
- Renames retain the original path. Binary files and changes without a text patch show explanatory metadata rather than garbled content.
- The inventory covers the entire repository even when Pi starts in a subdirectory.
- File contents load on selection. Press r if another process changes the working tree while browsing.

## Safety and limits

The browser is read-only. It does not stage, discard, commit, run tools/models, edit your prompt, or send diff contents to the conversation. Git runs without external diff drivers or text conversion; displayed text is sanitized to prevent terminal escape injection. Reads are bounded, and closing or switching files cancels outstanding requests.

This version does not compare branches or commits, edit files, resolve conflicts, or show side-by-side old/new source panes. A unified diff uses the available width for readable lines.

## Verify

```sh
node --test ~/.pi/agent/extensions/project-diff/tests/*.test.mjs
```

Tests use Node and the existing Pi installation, without adding dependencies to application projects. Backend tests create temporary Git repositories; UI tests exercise navigation, resizing, themes, errors, and cancellation/stale results.

Verified with 30 diff-browser tests plus 34 existing `/home` tests (64 passing), strict TypeScript checking against Pi 1.4.0, and offline terminal smoke checks in fullscreen and regular modes. Smoke checks covered staged/unstaged sections, untracked file previews, closing back to the conversation, and resizing from 130×38 to 60×12. Two review findings—navigation among hunks near EOF and horizontal panning with six-digit line numbers—have dedicated passing regression tests.

## Remove

Move `~/.pi/agent/extensions/project-diff/` outside the extensions directory and run `/reload`. No settings changes are needed, and `/home` is unaffected.
