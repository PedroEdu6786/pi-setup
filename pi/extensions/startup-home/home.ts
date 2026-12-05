import type { Theme } from "@earendil-works/pi-coding-agent";
import { truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";
import type { HomeSnapshot } from "./resources.ts";

const LOGO = ["▄▄▄▄▄▄▄▄▄", "  ██  ██ ", "  ██  ██ "];
const FRAME_MS = 70;
const FRAME_COUNT = 12;

export function renderHome(
  data: HomeSnapshot,
  theme: Theme,
  width: number,
  options: { compact?: boolean; frame?: number; version?: string; rows?: number } = {},
): string[] {
  const available = Math.max(0, Math.floor(width));
  if (!available) return [];
  const inset = available >= 40 ? "  " : "";
  const inner = Math.max(1, Math.min(92, available - inset.length * 2));
  const fit = (line: string) => truncateToWidth(line, inner);
  const muted = (text: string) => theme.fg("muted", text);
  const accent = (text: string) => theme.fg("accent", text);
  const title = (text: string) => accent(theme.bold(text));
  const pair = (left: string, right: string) => {
    const gap = inner - visibleWidth(left) - visibleWidth(right);
    return gap > 1 ? left + " ".repeat(gap) + right : left;
  };
  const finish = (lines: string[]) => lines.map(line => truncateToWidth(inset + fit(line), available));

  if (options.compact) {
    return finish([pair(`${accent("π")} ${theme.bold(data.project)}`, muted(`${data.model} · /home`))]);
  }
  // Small-height terminals keep the editor visible instead of scrolling past a splash.
  if ((options.rows ?? 40) < 24 || inner < 38) {
    return finish([
      `${title("π  PI")}  ${muted("Your coding workspace")}`,
      theme.bold(data.project),
      muted(data.model),
      `Skills ${data.skills.length} · Extensions ≥${data.extensions.length} · Tools ${data.tools.length}`,
      data.warning ? theme.fg("warning", data.warning) : muted("Type a task · /home for details"),
      "",
    ]);
  }

  const logo = LOGO.map(row => [...row].map((cell, column) => {
    const highlight = options.frame !== undefined && Math.abs(column - options.frame) <= 1;
    return theme.fg(highlight ? "text" : "accent", cell);
  }).join(""));
  const status = data.warning ? theme.fg("warning", "! Attention") : muted("Ready to prompt");
  const workspace = [
    title("WORKSPACE"),
    theme.bold(data.project),
    muted(data.cwd),
    `${muted("Model     ")}${data.model}`,
    `${muted("Provider  ")}${data.provider}`,
    ...(data.branch ? [`${muted("Branch    ")}${data.branch}`] : []),
  ];
  const capabilities = [
    title("CAPABILITIES"),
    `${theme.bold(String(data.skills.length))} ${muted("skills")}`,
    `${theme.bold(`≥${data.extensions.length}`)} ${muted("extension sources")}`,
    `${theme.bold(String(data.tools.length))} ${muted(`tools · ${data.activeTools} active`)}`,
    muted("/home  Browse capabilities"),
  ];
  let body: string[];
  if (inner >= 80) {
    const leftWidth = Math.floor(inner * 0.62);
    body = Array.from({ length: Math.max(workspace.length, capabilities.length) }, (_, index) => {
      const left = truncateToWidth(workspace[index] || "", leftWidth);
      return left + " ".repeat(leftWidth - visibleWidth(left) + 3) + (capabilities[index] || "");
    });
  } else {
    body = [
      ...workspace, "", title("CAPABILITIES"),
      `Skills ${data.skills.length} · Extensions ≥${data.extensions.length} · Tools ${data.tools.length}`,
    ];
  }
  return finish([
    "",
    pair(`${logo[0]}   ${title("PI")} ${muted("/ HOME")}`, status),
    `${logo[1]}   ${muted("Your coding workspace")}`,
    `${logo[2]}   ${theme.fg("dim", options.version ? `v${options.version}` : "")}`,
    "", ...body, "",
    ...(data.warning ? [theme.fg("warning", data.warning), ""] : []),
    `${title("START")}  ${muted("Type a task to begin")}`,
    `${accent("/resume")} ${muted("Continue")}   ${accent("/model")} ${muted("Model")}   ${accent("/home")} ${muted("Details")}`,
    "",
  ]);
}

/** One bounded sweep. No terminal writes, polling, I/O or focus changes. */
export class HomeHeader {
  private timer?: ReturnType<typeof setInterval>;
  private frame?: number;
  private compact: boolean;
  private disposed = false;

  constructor(
    private readonly getSnapshot: () => HomeSnapshot,
    private readonly getTheme: () => Theme,
    private readonly requestRender: () => void,
    private readonly getRows: () => number,
    private readonly version: string,
    compact: boolean,
    animate: boolean,
  ) {
    this.compact = compact;
    if (animate && !compact) {
      this.frame = 0;
      this.timer = setInterval(() => {
        this.frame = (this.frame ?? 0) + 1;
        if (this.frame >= FRAME_COUNT) this.stopMotion();
        this.requestRender();
      }, FRAME_MS);
      this.timer.unref?.();
    }
  }

  render(width: number): string[] {
    return renderHome(this.getSnapshot(), this.getTheme(), width, {
      compact: this.compact, frame: this.frame, version: this.version, rows: this.getRows(),
    });
  }

  invalidate(): void { /* Colors and runtime metadata are read fresh on each render. */ }

  stopMotion(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
    this.frame = undefined;
  }

  collapse(): void {
    if (this.disposed) return;
    this.stopMotion();
    this.compact = true;
    this.requestRender();
  }

  refresh(): void {
    if (!this.disposed) this.requestRender();
  }

  dispose(): void {
    this.disposed = true;
    this.stopMotion();
  }
}
