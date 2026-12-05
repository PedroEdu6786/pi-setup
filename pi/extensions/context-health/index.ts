import type { ContextUsage, ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

const STATUS_KEY = "context-health";
const CONSIDER_PERCENT = 60;
const RECOMMEND_PERCENT = 75;
const CRITICAL_PERCENT = 90;

type HealthStatus = {
  text: string;
  color: "dim" | "success" | "warning" | "error";
};

/** Use Pi's effective context estimate, not cumulative session token consumption. */
export function contextHealth(usage: ContextUsage | undefined): HealthStatus {
  const percent = usage?.percent;
  if (percent == null || !Number.isFinite(percent) || percent < 0) {
    return { text: "Context: measuring", color: "dim" };
  }

  // Do not round a value below a threshold up into the next displayed band.
  const label = `Context ${Math.floor(percent)}%`;
  if (percent >= CRITICAL_PERCENT) {
    return { text: `${label}: /compact now | /new for a fresh task`, color: "error" };
  }
  if (percent >= RECOMMEND_PERCENT) {
    return { text: `${label}: recommend /compact`, color: "warning" };
  }
  if (percent >= CONSIDER_PERCENT) {
    return { text: `${label}: consider /compact`, color: "warning" };
  }
  return { text: `${label}: healthy`, color: "success" };
}

export default function contextHealthExtension(pi: ExtensionAPI) {
  const update = (ctx: ExtensionContext) => {
    if (ctx.mode !== "tui") return;
    const status = contextHealth(ctx.getContextUsage());
    // Cooperate with the native footer and pi-style; never replace either surface.
    ctx.ui.setStatus(STATUS_KEY, ctx.ui.theme.fg(status.color, status.text));
  };

  pi.on("session_start", (_event, ctx) => update(ctx));
  pi.on("message_end", (_event, ctx) => update(ctx));
  pi.on("turn_end", (_event, ctx) => update(ctx));
  pi.on("agent_settled", (_event, ctx) => update(ctx));
  pi.on("session_compact", (_event, ctx) => update(ctx));
  pi.on("session_tree", (_event, ctx) => update(ctx));
  pi.on("model_select", (_event, ctx) => update(ctx));
  pi.on("session_shutdown", (_event, ctx) => {
    if (ctx.mode === "tui") ctx.ui.setStatus(STATUS_KEY, undefined);
  });

  pi.registerCommand("context-health", {
    description: "Explain context health and when to compact or start fresh",
    handler: async (_args, ctx) => {
      update(ctx);
      if (!ctx.hasUI) return;
      ctx.ui.notify(
        `${contextHealth(ctx.getContextUsage()).text}\n` +
          "60%: consider /compact; 75%: recommend /compact; 90%: /compact now.\n" +
          "/compact summarizes older conversation to free context. " +
          "/new starts a fresh conversation (save a handoff first). " +
          "/reload reloads extensions/settings; it does not free conversation context.\n" +
          "Recommendations only: nothing is compacted or reset automatically by this extension.",
        "info",
      );
    },
  });
}
