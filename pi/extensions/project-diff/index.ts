import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { DiffBrowser } from "./browser.ts";
import { loadFileDiff, loadInventory } from "./git.ts";

export default function projectDiff(pi: ExtensionAPI): void {
  let active: DiffBrowser | undefined;
  pi.on("session_shutdown", () => {
    active?.dispose();
    active = undefined;
  });
  pi.registerCommand("diff", {
    description: "Full-screen browser for staged, unstaged and new files (read-only)",
    handler: async (args, ctx) => {
      if (ctx.mode !== "tui") {
        ctx.ui.notify("/diff requires the interactive terminal UI.", "info");
        return;
      }
      if (args.trim()) {
        ctx.ui.notify("Usage: /diff — browse all uncommitted changes in this project.", "info");
        return;
      }
      if (active) return;
      const interaction: { browser?: DiffBrowser } = {};
      try {
        await ctx.ui.custom<void>((tui, _theme, keybindings, done) => {
          const browser = new DiffBrowser(
            ctx.cwd, { loadInventory, loadFileDiff }, () => ctx.ui.theme,
            () => tui.terminal.rows, keybindings, () => tui.requestRender(), () => done(),
          );
          interaction.browser = active = browser;
          void browser.refresh();
          return browser;
        }, {
          overlay: true,
          overlayOptions: { width: "100%", maxHeight: "100%", anchor: "top-left", margin: 0 },
        });
      } finally {
        interaction.browser?.dispose();
        if (active === interaction.browser) active = undefined;
      }
    },
  });
}
