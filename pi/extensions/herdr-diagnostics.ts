// Local observer only: no Herdr requests, status publishing, or session content.
import { appendFileSync, constants } from "node:fs";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

export default function (pi: ExtensionAPI) {
  const loadedAt = new Date().toISOString();
  const logPath = `/tmp/pi-herdr-diagnostics-${process.pid}.jsonl`;
  const observed = { session_start: 0, agent_start: 0, agent_settled: 0 };
  let logError: string | null = null;
  let sessionStartReason: string | null = null;

  function snapshot(ctx: ExtensionContext) {
    const herdrEnv = process.env.HERDR_ENV;
    const envEnabled = herdrEnv === "1";
    const paneIdPresent = Boolean(process.env.HERDR_PANE_ID);
    const socketPathPresent = Boolean(process.env.HERDR_SOCKET_PATH);
    return {
      pid: process.pid,
      loadedAt,
      mode: ctx.mode ?? "missing",
      hasUI: ctx.hasUI ?? null,
      HERDR_ENV: herdrEnv === undefined ? "absent" : envEnabled ? "1" : "other",
      paneIdPresent,
      socketPathPresent,
      // Mirrors v9's gates, not proof that the managed extension loaded/delivered.
      v9EnvEnabled: envEnabled && paneIdPresent && socketPathPresent,
      v9LifecycleEligible: envEnabled && paneIdPresent && socketPathPresent && ctx.mode === "tui",
      idle: typeof ctx.isIdle === "function" ? ctx.isIdle() : null,
      sessionStartReason,
      observed: { ...observed },
    };
  }

  function record(event: keyof typeof observed, ctx: ExtensionContext) {
    observed[event]++;
    try {
      appendFileSync(logPath, JSON.stringify({ timestamp: new Date().toISOString(), event, ...snapshot(ctx) }) + "\n", {
        encoding: "utf8",
        mode: 0o600,
        flag: constants.O_WRONLY | constants.O_CREAT | constants.O_APPEND | constants.O_NOFOLLOW,
      });
      logError = null;
    } catch (error) {
      // Do not include error text, environment values, or session details.
      logError = (error as NodeJS.ErrnoException).code ?? "write_failed";
    }
  }

  function display(ctx: ExtensionContext) {
    const text = `Herdr diagnostics (observer only)\n${JSON.stringify({ ...snapshot(ctx), logPath, logError }, null, 2)}`;
    if (ctx.hasUI) ctx.ui.notify(text, logError ? "warning" : "info");
  }

  pi.on("session_start", (event, ctx) => {
    sessionStartReason = event.reason ?? "missing";
    record("session_start", ctx);
  });
  pi.on("agent_start", (_event, ctx) => { record("agent_start", ctx); });
  pi.on("agent_settled", (_event, ctx) => { record("agent_settled", ctx); });
  pi.registerCommand("herdr-status", {
    description: "Show read-only Herdr environment and observed Pi lifecycle diagnostics",
    handler: async (_args, ctx) => { display(ctx); },
  });
}
