import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { VERSION } from "@earendil-works/pi-coding-agent";
import { HomeHeader } from "./home.ts";
import { openHome, type Category } from "./browser.ts";
import { plain, snapshot, type HomeSnapshot } from "./resources.ts";

export default function startupHome(pi: ExtensionAPI): void {
  pi.registerFlag("home-no-animation", {
    description: "Disable the startup-home logo animation", type: "boolean", default: false,
  });

  let header: HomeHeader | undefined;
  let gitAbort: AbortController | undefined;
  let branch: string | undefined;
  let sessionGeneration = 0;
  let motion = process.env.PI_HOME_ANIMATION !== "0" && process.env.TERM !== "dumb";
  let expanded = true;
  let cached: HomeSnapshot | undefined;

  function current(ctx: ExtensionContext): HomeSnapshot {
    // The compact header is rendered during streaming: avoid rebuilding the
    // complete capability inventory on each token. /home always refreshes it.
    if (expanded || !cached) cached = snapshot(pi, ctx, branch);
    return {
      ...cached, branch,
      model: plain(ctx.model?.name || ctx.model?.id || "No model selected"),
      provider: plain(ctx.model?.provider || "Use /model to select one"),
    };
  }

  function cleanup(): void {
    sessionGeneration++;
    gitAbort?.abort();
    gitAbort = undefined;
    header?.dispose();
    header = undefined;
    cached = undefined;
  }

  async function refreshBranch(ctx: ExtensionContext): Promise<void> {
    gitAbort?.abort();
    const controller = new AbortController();
    gitAbort = controller;
    const generation = sessionGeneration;
    try {
      const result = await pi.exec("git", ["symbolic-ref", "--quiet", "--short", "HEAD"], {
        cwd: ctx.cwd, timeout: 1200, signal: controller.signal,
      });
      if (controller.signal.aborted || generation !== sessionGeneration) return;
      branch = result.code === 0 ? plain(result.stdout.trim()) : result.code === 1 ? "detached HEAD" : undefined;
      header?.refresh();
    } catch {
      // Git is optional (missing binary, non-repo directory, or timeout).
    } finally {
      if (gitAbort === controller) gitAbort = undefined;
    }
  }

  pi.on("session_start", (event, ctx) => {
    cleanup();
    branch = undefined;
    if (ctx.mode !== "tui") return;
    const hasConversation = ctx.sessionManager.getBranch().some(entry => entry.type === "message");
    expanded = !hasConversation && event.reason !== "resume" && event.reason !== "fork";
    const animate = motion && pi.getFlag("home-no-animation") !== true &&
      (event.reason === "startup" || event.reason === "new");
    ctx.ui.setHeader((tui) => {
      header = new HomeHeader(
        () => current(ctx), () => ctx.ui.theme, () => tui.requestRender(),
        () => tui.terminal.rows, VERSION, !expanded, animate,
      );
      return header;
    });
    void refreshBranch(ctx);
  });

  function collapse(): void {
    expanded = false;
    header?.collapse();
  }
  pi.on("before_agent_start", collapse);
  pi.on("input", () => { collapse(); return { action: "continue" }; });
  pi.on("user_bash", () => { collapse(); });
  pi.on("model_select", () => { header?.refresh(); });
  pi.on("session_shutdown", cleanup);

  pi.registerCommand("home", {
    description: "Workspace overview; /home skills|extensions|tools; /home motion on|off",
    handler: async (args, ctx) => {
      if (ctx.mode !== "tui") {
        ctx.ui.notify("/home requires the interactive terminal UI.", "info");
        return;
      }
      const argument = args.trim();
      if (argument === "motion off" || argument === "motion on") {
        motion = argument === "motion on";
        header?.stopMotion();
        header?.refresh();
        ctx.ui.notify(`Home animation ${motion ? "on for the next /new" : "off"} (until /reload). Use PI_HOME_ANIMATION=0 to disable across launches.`, "info");
        return;
      }
      if (["skills", "extensions", "tools"].includes(argument)) {
        await openHome(snapshot(pi, ctx, branch), ctx, argument as Category);
        return;
      }
      if (argument) {
        ctx.ui.notify("Usage: /home [skills|extensions|tools|motion on|motion off]", "warning");
        return;
      }
      header?.stopMotion();
      await refreshBranch(ctx);
      await openHome(snapshot(pi, ctx, branch), ctx);
    },
  });
}
