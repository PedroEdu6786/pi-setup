import { basename, dirname } from "node:path";
import { stripVTControlCharacters } from "node:util";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

export interface ResourceItem {
  name: string;
  description: string;
  path: string;
}

export interface HomeSnapshot {
  project: string;
  cwd: string;
  model: string;
  provider: string;
  branch?: string;
  skills: ResourceItem[];
  extensions: ResourceItem[];
  tools: ResourceItem[];
  activeTools: number;
  warning?: string;
}

// Paths, Git names and third-party descriptions must never emit terminal controls.
export function plain(value: string): string {
  return stripVTControlCharacters(value).replace(/[\x00-\x1f\x7f-\x9f]/g, " ");
}

function extensionName(path: string): string {
  const name = basename(path).replace(/\.[cm]?[jt]s$/, "");
  return name === "index" ? basename(dirname(path)) : name;
}

export function snapshot(pi: ExtensionAPI, ctx: ExtensionContext, branch?: string): HomeSnapshot {
  const result: HomeSnapshot = {
    project: plain(basename(ctx.cwd) || ctx.cwd),
    cwd: plain(ctx.cwd),
    model: plain(ctx.model?.name || ctx.model?.id || "No model selected"),
    provider: plain(ctx.model?.provider || "Use /model to select one"),
    branch: branch ? plain(branch) : undefined,
    skills: [], extensions: [], tools: [], activeTools: 0,
    warning: ctx.model ? undefined : "No model selected — use /model",
  };
  try {
    const commands = pi.getCommands();
    const tools = pi.getAllTools();
    const active = new Set(pi.getActiveTools());
    const sources = new Map<string, ResourceItem>();
    const addSource = (source: { path: string; source: string }) => {
      sources.set(source.path, {
        name: plain(extensionName(source.path)),
        description: plain(source.source),
        path: plain(source.path),
      });
    };
    for (const command of commands) {
      if (command.source === "skill") {
        result.skills.push({
          name: plain(command.name.replace(/^skill:/, "")),
          description: plain(command.description || ""),
          path: plain(command.sourceInfo.path),
        });
      } else if (command.source === "extension") {
        addSource(command.sourceInfo);
      }
    }
    for (const tool of tools) {
      // Ordinary built-in tools are not extensions. Command-providing built-ins
      // are already represented above; never infer an extension from an MCP name.
      if (!tool.sourceInfo.path.startsWith("builtin:")) addSource(tool.sourceInfo);
      if (tool.exposure === "hidden") continue;
      result.tools.push({
        name: plain(tool.name),
        description: `${active.has(tool.name) ? "active" : tool.exposure} · ${plain(tool.description)}`,
        path: plain(tool.sourceInfo.path),
      });
      if (active.has(tool.name)) result.activeTools++;
    }
    result.extensions = [...sources.values()];
    for (const items of [result.skills, result.extensions, result.tools]) {
      items.sort((a, b) => a.name.localeCompare(b.name));
    }
  } catch {
    result.warning = "Capability inventory unavailable — try /reload";
  }
  return result;
}
