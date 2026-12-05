// Runtime helpers for Pi’s Factory subagent workflow. Only acts in factory-* agent panes and in sessions
// that loaded /skill:factory-manager; every other session is untouched.
const agent = process.env.PI_SUBAGENT_AGENT ?? "";
const managerPane = agent === "factory-manager" || agent === "factory-plan-manager";
const MANAGER_CONTEXT_BUDGET = 100_000;
const COMPACTION_RETRY_GROWTH = 20_000;

// 1. Ponytail level per agent. Runs at load, before Ponytail reads PONYTAIL_DEFAULT_MODE.
const ponytailLevels: Record<string, string> = {
  "factory-reviewer": "lite",
  "sql-reviewer": "lite",
  "factory-architect": "lite",
  "factory-planner": "full",
  "factory-planner-alt": "lite",
  "factory-worker": "full",
};
if (ponytailLevels[agent] && !process.env.PONYTAIL_DEFAULT_MODE) process.env.PONYTAIL_DEFAULT_MODE = ponytailLevels[agent];

// 2. Manager turns can use medium or less, including when resuming an old session.
const ABOVE_MEDIUM = new Set(["high", "xhigh", "max"]);

// 3. Spawn guard: in Factory manager sessions, only these agents may be spawned, and only
//    with these models (never Fable or Astra). Omitting `model` uses the agent file default.
const ALLOWED_AGENTS = ["factory-scout", "factory-planner", "factory-planner-alt", "factory-worker", "factory-reviewer", "sql-reviewer", "factory-architect", "factory-sql-validator", "factory-project-manager"];
const ALLOWED_MODELS = ["openrouter/anthropic/claude-opus-5.5", "openrouter/anthropic/claude-sonnet-5.5", "openrouter/anthropic/claude-haiku-5.5", "openrouter/openai/gpt-6.1-sol"];

export function spawnViolation(input: { agent?: string; model?: string }): string | undefined {
  if (!input.agent || !ALLOWED_AGENTS.includes(input.agent)) return `Agent "${input.agent}" is not allowed. Use only: ${ALLOWED_AGENTS.join(", ")}.`;
  if (input.model) {
    const base = input.model.replace(/:(off|minimal|low|medium|high|xhigh|max)$/, "");
    if (!ALLOWED_MODELS.includes(base)) return `Model "${input.model}" is not allowed (no Fable or Astra for subagents). Omit model or use: ${ALLOWED_MODELS.join(", ")}.`;
  }
}

export default function factory(pi: any) {
  let active = false;
  let managerCompaction = false;
  let lastCompactionAttempt = 0;
  let savedPolicy = false;

  pi.on("session_start", (_event: any, ctx: any) => {
    const entries = ctx?.sessionManager?.getEntries?.() ?? [];
    savedPolicy = entries.some((e: any) => e?.type === "custom" && e?.customType === "factory-effort");
    active = savedPolicy || managerPane || agent === "factory-project-manager";
    managerCompaction = managerPane || (!agent && savedPolicy);
    lastCompactionAttempt = 0;
  });

  pi.on("input", (event: any) => {
    if (!String(event?.text ?? "").trimStart().match(/^\/skill:factory-(manager|plan)\b/)) return;
    if (!agent || managerPane) managerCompaction = true;
    active = true;
  });

  pi.on("agent_settled", (event: { aborted: boolean }, ctx: any) => {
    if (!managerCompaction || event.aborted || !ctx.isIdle() || ctx.hasPendingMessages()) return;
    const tokens = ctx.getContextUsage()?.tokens;
    if (typeof tokens !== "number" || !Number.isFinite(tokens)) return;
    if (tokens < MANAGER_CONTEXT_BUDGET) {
      lastCompactionAttempt = 0;
      return;
    }
    if (tokens - lastCompactionAttempt < COMPACTION_RETRY_GROWTH) return;
    lastCompactionAttempt = tokens;
    ctx.compact({
      customInstructions: "Preserve the Factory run ID and log path, phase, exact owner approvals and scope limits, pending agent results and who owns them, blockers, artifact paths, and the next action. Clearly distinguish proposed work from approved work. Drop repeated reports and tool output.",
      onComplete: () => {
        if (ctx.hasUI) ctx.ui.notify("Factory Manager compacted this session. The run is unchanged.", "info");
      },
      onError: (error: Error) => {
        if (ctx.hasUI) ctx.ui.notify(`Factory Manager could not compact: ${error.message}`, "warning");
      },
    });
  });

  pi.on("before_agent_start", () => {
    if (!active) return;
    if (!savedPolicy) {
      pi.appendEntry("factory-effort", {});
      savedPolicy = true;
    }
    if (ABOVE_MEDIUM.has(pi.getThinkingLevel())) pi.setThinkingLevel("medium");
  });

  pi.on("tool_call", (event: any) => {
    if (!active || event.toolName !== "subagent") return;
    const reason = spawnViolation(event.input ?? {});
    if (reason) return { block: true, reason };
  });
}
