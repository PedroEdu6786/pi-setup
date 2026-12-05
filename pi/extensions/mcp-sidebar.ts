import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getAgentDir, type ExtensionAPI, type ExtensionContext } from "@earendil-works/pi-coding-agent";
import { truncateToWidth, visibleWidth, type OverlayHandle } from "@earendil-works/pi-tui";

// A passive overlay: never replaces /mcp or opens additional MCP connections.
export default function mcpSidebar(pi: ExtensionAPI) {
  if (process.env.PI_SUBAGENT_ID) return;

  let handle: OverlayHandle | undefined;
  let close: (() => void) | undefined;
  let opening = false;
  let generation = 0;
  let refresh: ReturnType<typeof setInterval> | undefined;
  let enabled = false;
  let configWarning = false;
  let configured = new Map<string, { enabled?: boolean }>();

  function readConfiguration(ctx: ExtensionContext) {
    configured = new Map();
    configWarning = false;
    for (const server of pi.getMcpServers()) configured.set(server.name, { enabled: server.config.enabled });
    for (const path of [join(getAgentDir(), "mcp.json"), join(ctx.cwd, ".pi", "mcp.json")]) {
      try {
        const file = JSON.parse(readFileSync(path, "utf8"));
        for (const [name, entry] of Object.entries(file.mcpServers ?? {})) {
          if (!entry || typeof entry !== "object") continue;
          const config = entry as { enabled?: boolean };
          configured.set(name, { enabled: config.enabled ?? configured.get(name)?.enabled });
        }
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") configWarning = true;
      }
    }
  }

  function stop() {
    generation++;
    enabled = false;
    opening = false;
    if (refresh) clearInterval(refresh);
    refresh = undefined;
    close?.();
    close = undefined;
    handle = undefined;
  }

  function show(ctx: ExtensionContext) {
    if (ctx.mode !== "tui") {
      ctx.ui.notify("MCP sidebar requires interactive Pi. Use /mcp for status.", "info");
      return;
    }
    enabled = true;
    if (handle) {
      handle.setHidden(false);
      return;
    }
    if (opening) return;
    opening = true;
    const current = ++generation;
    readConfiguration(ctx);
    void ctx.ui.custom<void>((tui, _theme, _keys, done) => {
      close = () => done();
      refresh = setInterval(() => {
        if (enabled) tui.requestRender();
      }, 1000);
      refresh.unref?.();
      return {
        render(width: number) {
          const theme = ctx.ui.theme;
          const inner = Math.max(0, width - 2);
          const clean = (text: string) => text.replace(/[\x00-\x1f\x7f-\x9f]/g, "");
          const row = (text: string) => {
            const clipped = truncateToWidth(text, inner);
            return theme.fg("border", "│") + clipped + " ".repeat(Math.max(0, inner - visibleWidth(clipped))) + theme.fg("border", "│");
          };
          const counts = new Map<string, number>();
          for (const tool of pi.getAllTools()) {
            const match = /^mcp__(.+?)__/.exec(tool.name);
            if (match && tool.exposure !== "hidden") counts.set(match[1], (counts.get(match[1]) ?? 0) + 1);
          }
          const names = new Set(configured.keys());
          // Include dynamically registered servers and tools from other MCP adapters.
          for (const server of pi.getMcpServers()) names.add(server.name);
          for (const name of counts.keys()) {
            if (![...names].some((item) => item.replace(/-/g, "_") === name)) names.add(name);
          }
          const lines = [row(theme.fg("accent", " MCP SERVERS")), row(" Registered tools (not live status)"), row("")];
          const dynamic = new Map(pi.getMcpServers().map((server) => [server.name, server.config]));
          const sorted = [...names].sort((a, b) => a.localeCompare(b));
          const maxServers = Math.max(0, Math.floor((tui.terminal.rows - 13) / 2));
          for (const name of sorted.slice(0, maxServers)) {
            const count = counts.get(name.replace(/-/g, "_")) ?? 0;
            const off = (configured.get(name) ?? dynamic.get(name))?.enabled === false;
            lines.push(row(` ${theme.fg(off ? "dim" : count ? "success" : "warning", off ? "○" : count ? "●" : "?")} ${clean(name)}`));
            lines.push(row(theme.fg("dim", off ? "   Disabled in configuration" : count ? `   ${count} registered tools` : "   Connection status: use /mcp")));
          }
          if (sorted.length > maxServers) lines.push(row(` +${sorted.length - maxServers} more — /mcp`));
          if (!sorted.length) lines.push(row(" No MCP servers found"));
          if (configWarning) lines.push(row(theme.fg("warning", " Config unreadable — use /mcp")));
          lines.push(row(""), row(theme.fg("dim", " /mcp  connections & reconnect")), row(theme.fg("dim", " Ctrl+Shift+M  toggle panel")));
          return [theme.fg("border", `┌${"─".repeat(inner)}┐`), ...lines, theme.fg("border", `└${"─".repeat(inner)}┘`)].map((line) => truncateToWidth(line, width));
        },
        invalidate() {},
      };
    }, {
      overlay: true,
      overlayOptions: {
        anchor: "top-right",
        width: 38,
        maxHeight: "80%",
        margin: { top: 1, right: 1, bottom: 5 },
        nonCapturing: true,
        visible: (width, height) => width >= 72 && height >= 18,
      },
      onHandle: (overlay) => {
        if (current !== generation) return;
        handle = overlay;
        opening = false;
        overlay.setHidden(!enabled);
      },
    }).catch((error) => {
      if (current === generation) ctx.ui.notify(`MCP sidebar: ${String(error)}`, "error");
    }).finally(() => {
      if (current === generation) stop();
    });
  }

  function toggle(ctx: ExtensionContext) {
    if (enabled) {
      enabled = false;
      handle?.setHidden(true);
    } else show(ctx);
  }

  pi.registerCommand("mcp-sidebar", {
    description: "Toggle right-side MCP panel; accepts on, off, refresh",
    handler: async (args, ctx) => {
      switch (args.trim().toLowerCase()) {
        case "on": show(ctx); break;
        case "off": enabled = false; handle?.setHidden(true); break;
        case "refresh": readConfiguration(ctx); show(ctx); break;
        case "": toggle(ctx); break;
        default: ctx.ui.notify("Usage: /mcp-sidebar [on|off|refresh]", "info");
      }
    },
  });
  pi.registerShortcut("ctrl+shift+m", {
    description: "Toggle MCP sidebar",
    handler: async (ctx) => toggle(ctx),
  });
  pi.on("session_start", (_event, ctx) => show(ctx));
  pi.on("session_shutdown", () => stop());
}
