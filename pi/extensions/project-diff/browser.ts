import { basename, dirname } from "node:path";
import { stripVTControlCharacters } from "node:util";
import type { KeybindingsManager, Theme } from "@earendil-works/pi-coding-agent";
import { matchesKey, sliceByColumn, truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";
import type { ChangedFile, DiffInventory, DiffSection } from "./git.ts";

interface DiffSource {
  loadInventory(cwd: string, signal?: AbortSignal): Promise<DiffInventory>;
  loadFileDiff(root: string, file: ChangedFile, signal?: AbortSignal): Promise<DiffSection[]>;
}
interface DiffRow {
  text: string;
  kind: "section" | "hunk" | "added" | "removed" | "context" | "meta";
  old?: number;
  next?: number;
}

// Raw paths are retained for Git. Only display strings are sanitized.
export function display(text: string): string {
  return stripVTControlCharacters(text).replace(/\t/g, "    ")
    .replace(/[\x00-\x1f\x7f-\x9f]/g, " ");
}

export function diffRows(sections: DiffSection[]): DiffRow[] {
  const rows: DiffRow[] = [];
  for (const section of sections) {
    rows.push({ text: display(section.title), kind: "section" });
    let old: number | undefined;
    let next: number | undefined;
    for (const raw of section.lines) {
      const text = display(raw);
      const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(raw);
      if (hunk) {
        old = Number(hunk[1]); next = Number(hunk[2]);
        rows.push({ text, kind: "hunk" });
      } else if (raw.startsWith("@@")) {
        old = next = undefined; // Combined merge diffs have more than two columns.
        rows.push({ text, kind: "hunk" });
      } else if (raw.startsWith("diff ")) {
        old = next = undefined;
        rows.push({ text, kind: "meta" });
      } else if (old !== undefined && next !== undefined && raw.startsWith("+")) {
        rows.push({ text, kind: "added", next: next++ });
      } else if (old !== undefined && next !== undefined && raw.startsWith("-")) {
        rows.push({ text, kind: "removed", old: old++ });
      } else if (old !== undefined && next !== undefined && raw.startsWith(" ")) {
        rows.push({ text, kind: "context", old: old++, next: next++ });
      } else {
        rows.push({ text, kind: "meta" });
      }
    }
    rows.push({ text: "", kind: "meta" });
  }
  return rows;
}

/** A full-terminal, read-only browser. I/O happens on navigation, never in render. */
export class DiffBrowser {
  private files: ChangedFile[] = [];
  private root = "";
  private selected = 0;
  private focus: "files" | "diff" = "files";
  private rows: DiffRow[] = [];
  private top = 0;
  private horizontal = 0;
  private viewport = 1;
  private diffWidth = 1;
  private longest = 0;
  private numberWidth = 5;
  private hunks: number[] = [];
  private hunkIndex = -1;
  private message = "Loading changes…";
  private loadingInventory = false;
  private disposed = false;
  private inventoryRequest?: AbortController;
  private fileRequest?: AbortController;

  constructor(
    private readonly cwd: string,
    private readonly source: DiffSource,
    private readonly theme: () => Theme,
    private readonly terminalRows: () => number,
    private readonly keybindings: KeybindingsManager,
    private readonly redraw: () => void,
    private readonly done: () => void,
  ) {}

  async refresh(): Promise<void> {
    if (this.disposed) return;
    this.inventoryRequest?.abort();
    this.fileRequest?.abort();
    const request = new AbortController();
    this.inventoryRequest = request;
    const path = this.files[this.selected]?.path;
    this.loadingInventory = true;
    this.message = "Loading changes…";
    this.rows = [];
    this.hunks = [];
    this.hunkIndex = -1;
    this.redraw();
    try {
      const inventory = await this.source.loadInventory(this.cwd, request.signal);
      if (this.disposed || request.signal.aborted) return;
      this.root = inventory.root;
      this.files = [...inventory.files].sort((a, b) =>
        dirname(a.path).localeCompare(dirname(b.path)) || a.path.localeCompare(b.path));
      this.selected = Math.max(0, this.files.findIndex(file => file.path === path));
      this.loadingInventory = false;
      await this.loadSelected();
    } catch (error) {
      if (this.disposed || request.signal.aborted) return;
      this.files = [];
      this.selected = 0;
      this.message = display(error instanceof Error ? error.message : String(error));
      this.loadingInventory = false;
      this.redraw();
    }
  }

  private async loadSelected(): Promise<void> {
    this.fileRequest?.abort();
    const request = new AbortController();
    this.fileRequest = request;
    this.rows = [];
    this.hunks = [];
    this.hunkIndex = -1;
    this.numberWidth = 5;
    this.top = this.horizontal = this.longest = 0;
    const file = this.files[this.selected];
    this.message = file ? "Loading diff…" : "Working tree clean — no uncommitted changes.";
    this.redraw();
    if (!file) return;
    try {
      const sections = await this.source.loadFileDiff(this.root, file, request.signal);
      if (this.disposed || request.signal.aborted) return;
      this.rows = diffRows(sections);
      this.longest = this.rows.reduce((max, row) => Math.max(max, visibleWidth(row.text)), 0);
      this.numberWidth = this.rows.reduce((max, row) => Math.max(max, String(row.old ?? "").length, String(row.next ?? "").length), 5);
      this.hunks = this.rows.flatMap((row, index) => row.kind === "hunk" ? [index] : []);
      this.message = this.rows.length ? "" : "No textual diff. Press r to refresh.";
    } catch (error) {
      if (this.disposed || request.signal.aborted) return;
      this.message = display(error instanceof Error ? error.message : String(error));
    }
    this.redraw();
  }

  private select(index: number): void {
    if (this.loadingInventory || !this.files.length) return;
    const next = Math.max(0, Math.min(this.files.length - 1, index));
    if (this.selected === next) return;
    this.selected = next;
    void this.loadSelected();
  }

  private scroll(delta: number, keepHunk = false): void {
    if (!keepHunk) this.hunkIndex = -1;
    this.top = Math.max(0, Math.min(Math.max(0, this.rows.length - this.viewport), this.top + delta));
  }

  private jump(direction: number): void {
    // A hunk near EOF cannot sit at the viewport's top. Track its identity
    // separately so n/p still visit every hunk in the final screenful.
    const index = this.hunkIndex >= 0 ? this.hunkIndex + direction
      : direction > 0 ? this.hunks.findIndex(row => row > this.top)
      : this.hunks.reduce((found, row, index) => row < this.top ? index : found, -1);
    if (index >= 0 && index < this.hunks.length) {
      this.hunkIndex = index;
      this.focus = "diff";
      this.scroll(this.hunks[index] - this.top, true);
    }
  }

  handleInput(input: string): void {
    if (this.keybindings.matches(input, "tui.select.cancel") || matchesKey(input, "q") || matchesKey(input, "ctrl+c")) {
      this.dispose();
      this.done();
      return;
    }
    if (matchesKey(input, "r")) void this.refresh();
    else if (matchesKey(input, "tab") || matchesKey(input, "shift+tab")) this.focus = this.focus === "files" ? "diff" : "files";
    else if (this.keybindings.matches(input, "tui.select.confirm")) this.focus = "diff";
    else if (matchesKey(input, "]")) this.select(this.selected + 1);
    else if (matchesKey(input, "[")) this.select(this.selected - 1);
    else if (matchesKey(input, "n")) this.jump(1);
    else if (matchesKey(input, "p")) this.jump(-1);
    else if (matchesKey(input, "home")) {
      if (this.focus === "files") this.select(0); else this.scroll(-this.rows.length);
    } else if (matchesKey(input, "end")) {
      if (this.focus === "files") this.select(this.files.length - 1); else this.scroll(this.rows.length);
    } else if (matchesKey(input, "left") || matchesKey(input, "right")) {
      if (this.focus === "diff") {
        const delta = matchesKey(input, "right") ? 8 : -8;
        this.horizontal = Math.max(0, Math.min(Math.max(0, this.longest - this.diffWidth), this.horizontal + delta));
      }
    } else {
      const up = this.keybindings.matches(input, "tui.select.up") || matchesKey(input, "k");
      const down = this.keybindings.matches(input, "tui.select.down") || matchesKey(input, "j");
      const pageUp = matchesKey(input, "pageUp");
      const pageDown = matchesKey(input, "pageDown");
      const delta = up ? -1 : down ? 1 : pageUp ? -this.viewport : pageDown ? this.viewport : 0;
      if (delta) {
        if (this.focus === "files") this.select(this.selected + delta); else this.scroll(delta);
      }
    }
    this.redraw();
  }

  private fileLines(width: number, height: number): string[] {
    const theme = this.theme();
    const lines: string[] = [];
    let folder = "";
    let selectedRow = 0;
    for (const [index, file] of this.files.entries()) {
      const directory = dirname(file.path);
      if (directory !== folder) {
        folder = directory;
        lines.push(theme.fg("muted", ` ${display(folder === "." ? "./" : folder + "/")}`));
      }
      const active = index === this.selected;
      if (active) selectedRow = lines.length;
      const status = file.untracked ? "??" : `${file.indexStatus}${file.worktreeStatus}`.replace(/ /g, "·");
      const label = truncateToWidth(`${active ? "›" : " "} ${status} ${display(basename(file.path))}`, width, "…", true);
      lines.push(active ? theme.bg("selectedBg", theme.fg("accent", theme.bold(label))) : label);
    }
    const start = Math.max(0, Math.min(selectedRow - Math.floor(height / 2), lines.length - height));
    return lines.slice(start, start + height);
  }

  private diffLines(width: number, height: number): string[] {
    const theme = this.theme();
    const gutter = width >= Math.max(30, this.numberWidth * 2 + 11) ? this.numberWidth * 2 + 3 : 0;
    this.diffWidth = Math.max(1, width - gutter);
    this.horizontal = Math.min(this.horizontal, Math.max(0, this.longest - this.diffWidth));
    this.scroll(0, true);
    if (this.message) return [theme.fg("muted", this.message)];
    return this.rows.slice(this.top, this.top + height).map((row, index) => {
      if (row.kind === "section") return theme.fg("accent", theme.bold(`── ${row.text} ──`));
      const numbers = gutter ? theme.fg("dim", `${String(row.old ?? "").padStart(this.numberWidth)} ${String(row.next ?? "").padStart(this.numberWidth)} │`) : "";
      const token = row.kind === "added" ? "toolDiffAdded" : row.kind === "removed" ? "toolDiffRemoved"
        : row.kind === "hunk" ? "accent" : row.kind === "meta" ? "muted" : "text";
      const content = sliceByColumn(row.text, this.horizontal, this.diffWidth, true);
      const line = numbers + theme.fg(token, content);
      return this.hunks[this.hunkIndex] === this.top + index ? theme.bg("selectedBg", line) : line;
    });
  }

  render(width: number): string[] {
    if (width < 1) return [];
    const height = Math.max(1, this.terminalRows());
    const theme = this.theme();
    const fit = (text: string, size = width) => truncateToWidth(text, size, "…", true);
    const file = this.files[this.selected];
    const path = file ? display(file.path) : this.message;
    if (height < 5) return [theme.fg("accent", fit(`/diff · ${path}`)), fit("Esc close · resize for diff")].slice(0, height);
    this.viewport = height - 4;
    const split = width >= 72;
    const leftWidth = split ? Math.min(40, Math.max(24, Math.floor(width * 0.28))) : width;
    const rightWidth = split ? width - leftWidth - 1 : width;
    const fileTitle = `${this.focus === "files" ? "●" : "○"} FILES ${this.files.length ? this.selected + 1 : 0}/${this.files.length}  index/worktree`;
    const diffTitle = `${this.focus === "diff" ? "●" : "○"} ${path}`;
    const fileLines = this.fileLines(leftWidth, this.viewport);
    const diffLines = this.diffLines(rightWidth, this.viewport);
    const divider = theme.fg("border", "│");
    const body = Array.from({ length: this.viewport }, (_, index) => split
      ? fit(fileLines[index] || "", leftWidth) + divider + fit(diffLines[index] || "", rightWidth)
      : fit((this.focus === "files" && this.files.length ? fileLines : diffLines)[index] || ""));
    const title = split ? fit(fileTitle, leftWidth) + divider + fit(diffTitle, rightWidth)
      : fit(this.focus === "files" ? fileTitle : diffTitle);
    const position = this.rows.length ? ` · lines ${this.top + 1}–${Math.min(this.rows.length, this.top + this.viewport)}/${this.rows.length}${this.hunkIndex >= 0 ? ` · hunk ${this.hunkIndex + 1}/${this.hunks.length}` : ""}` : "";
    const help = width >= 100
      ? "Tab pane · ↑↓ move · PgUp/Dn page · ←→ pan · [ ] file · n/p hunk · r refresh · Esc close"
      : "Tab pane · ↑↓ move · [ ] file · n/p hunk · Esc close";
    return [
      theme.fg("accent", fit(` DIFF · ${display(basename(this.root || this.cwd))} · Uncommitted · Read-only${position}`)),
      theme.fg("muted", title), ...body,
      theme.fg("dim", fit(help)),
      theme.fg("muted", fit(file?.originalPath ? ` Renamed from ${display(file.originalPath)}` : ` ${path}`)),
    ];
  }

  invalidate(): void { /* Theme and dimensions are read fresh each render. */ }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.inventoryRequest?.abort();
    this.fileRequest?.abort();
  }
}
