import type { ExtensionContext, KeybindingsManager, Theme } from "@earendil-works/pi-coding-agent";
import { Input, SelectList, matchesKey, truncateToWidth, wrapTextWithAnsi } from "@earendil-works/pi-tui";
import type { HomeSnapshot, ResourceItem } from "./resources.ts";

export type Category = "skills" | "extensions" | "tools";
const LABELS: Record<Category, string> = { skills: "Skills", extensions: "Plugins", tools: "Tools" };
const MAX_ROWS = 22;
const MAX_ITEMS = 7;

/** One overlay owns menu, list and detail navigation; nothing leaks into chat. */
export class HomeBrowser {
  focused = false;
  private category?: Category;
  private detail?: ResourceItem;
  private expanded = false;
  private offset = 0;
  private maxOffset = 0;
  private list?: SelectList;
  private listKey = "";
  private menuIndex = 0;
  private readonly search: Input;

  constructor(
    private readonly data: HomeSnapshot,
    private readonly theme: () => Theme,
    private readonly rows: () => number,
    private readonly keybindings: KeybindingsManager,
    private readonly redraw: () => void,
    private readonly done: () => void,
    category?: Category,
  ) {
    this.category = category;
    this.search = new Input({
      prompt: "Search: ", placeholder: "type to filter",
      placeholderStyle: text => this.theme().fg("dim", text),
    });
  }

  private choices() {
    if (!this.category) {
      return (["skills", "extensions", "tools"] as Category[]).map(value => ({
        value,
        label: `${LABELS[value]}  ${value === "extensions" ? "≥" : ""}${this.data[value].length}`,
      }));
    }
    const query = this.search.getValue().trim().toLowerCase();
    return this.data[this.category]
      .map((item, index) => ({ value: String(index), label: item.name }))
      .filter(item => item.label.toLowerCase().includes(query));
  }

  private selection(capacity: number): SelectList {
    const key = `${this.category}:${this.search.getValue()}:${capacity}`;
    if (key === this.listKey && this.list) return this.list;
    const selected = this.list?.getSelectedItem()?.value;
    const choices = this.choices();
    const list = new SelectList(choices, capacity, {
      selectedPrefix: text => this.theme().fg("accent", text),
      selectedText: text => this.theme().fg("accent", this.theme().bold(text)),
      description: text => this.theme().fg("muted", text),
      scrollInfo: text => this.theme().fg("dim", text),
      noMatch: () => this.theme().fg("muted", this.data.warning || (this.search.getValue() ? "No matches" : "No items available")),
    });
    list.setSelectedIndex(selected ? Math.max(0, choices.findIndex(item => item.value === selected)) : this.category ? 0 : this.menuIndex);
    list.onSelect = item => {
      if (this.category) {
        this.detail = this.data[this.category][Number(item.value)];
        this.expanded = false;
        this.offset = 0;
      } else {
        this.menuIndex = choices.findIndex(choice => choice.value === item.value);
        this.category = item.value as Category;
        this.resetList();
      }
    };
    this.list = list;
    this.listKey = key;
    return list;
  }

  private resetList(): void {
    this.list = undefined;
    this.listKey = "";
    this.search.setValue("");
  }

  private back(): void {
    if (this.detail) {
      this.detail = undefined;
    } else if (this.category) {
      this.category = undefined;
      this.resetList();
    } else {
      this.done();
    }
  }

  handleInput(input: string): void {
    if (matchesKey(input, "ctrl+c")) {
      this.done();
      return;
    }
    if (this.keybindings.matches(input, "tui.select.cancel")) {
      this.back();
    } else if (this.detail) {
      if (this.keybindings.matches(input, "tui.select.confirm")) {
        this.expanded = !this.expanded;
        this.offset = 0;
      } else if (this.keybindings.matches(input, "tui.select.down")) {
        this.offset = Math.min(this.maxOffset, this.offset + 1);
      } else if (this.keybindings.matches(input, "tui.select.up")) {
        this.offset = Math.max(0, this.offset - 1);
      }
    } else if ((["tui.select.up", "tui.select.down", "tui.select.confirm"] as const).some(action =>
      this.keybindings.matches(input, action))) {
      this.selection(1).handleInput(input);
    } else if (this.category) {
      const previous = this.search.getValue();
      this.search.handleInput(input);
      if (previous !== this.search.getValue()) {
        this.list = undefined;
        this.listKey = "";
      }
    }
    this.redraw();
  }

  invalidate(): void {
    this.list?.invalidate();
    this.search.invalidate();
  }

  private detailLines(width: number, budget: number): string[] {
    const item = this.detail!;
    const wrapped = wrapTextWithAnsi(item.description || "No description available.", width);
    if (!this.expanded) {
      const count = Math.max(1, Math.min(4, budget));
      const summary = wrapped.slice(0, count);
      if (wrapped.length > count) summary[count - 1] = truncateToWidth(`${summary[count - 1]} …`, width);
      this.maxOffset = 0;
      return summary;
    }
    const lines = [...wrapped, "", this.theme().fg("muted", "Source"), ...wrapTextWithAnsi(item.path, width)];
    this.maxOffset = Math.max(0, lines.length - budget);
    this.offset = Math.min(this.offset, this.maxOffset);
    return lines.slice(this.offset, this.offset + budget);
  }

  render(width: number): string[] {
    if (width < 1) return [];
    const height = Math.max(1, Math.min(MAX_ROWS, Math.floor(this.rows() * 0.9)));
    const theme = this.theme();
    const framed = width >= 12 && height >= 7;
    const padding = framed ? (width >= 40 ? 3 : 1) : 0;
    const inner = Math.max(1, width - (framed ? 2 + padding * 2 : 0));
    const room = height - (framed ? 2 : 0);
    const airy = room >= 11;
    const title = this.detail?.name || (this.category ? LABELS[this.category] : "π  Home");
    const subtitle = this.detail ? LABELS[this.category!]
      : this.category === "extensions" ? "Known command/tool sources · event-only plugins not listed"
      : this.category ? `${this.data[this.category].length} available${this.category === "tools" ? ` · ${this.data.activeTools} active` : ""}`
      : this.data.project;
    const help = this.detail
      ? this.expanded ? "Enter summary · ↑↓ scroll · Esc back" : "Enter more · Esc back"
      : `↑↓ choose · Enter open · Esc ${this.category ? "back" : "close"}`;
    let body: string[];
    if (room < 5) {
      // Keep the current selection visible even in a one-row terminal.
      const selected = this.detail?.name || this.selection(1).getSelectedItem()?.label || "No matches";
      body = [theme.fg("accent", `› ${selected}`), theme.fg("dim", help)].slice(0, room);
    } else {
      const heading = [theme.fg("accent", theme.bold(title))];
      if (room >= 8) heading.push(theme.fg(this.data.warning ? "warning" : "muted", this.data.warning || subtitle));
      if (airy) heading.push("");
      if (this.category && !this.detail && room >= 8 && inner >= 16) {
        this.search.focused = this.focused;
        heading.push(...this.search.render(inner));
      }
      const budget = room - heading.length - 1 - (airy ? 3 : 0);
      let content: string[];
      if (this.detail) {
        content = this.detailLines(inner, budget);
      } else {
        // SelectList adds one scroll-counter row when not all items fit.
        const capacity = Math.max(1, Math.min(this.category ? MAX_ITEMS : 3, budget - 1));
        content = this.selection(capacity).render(Math.max(4, inner));
      }
      body = [
        ...(airy ? [""] : []), ...heading, ...content,
        ...(airy ? [""] : []), theme.fg("dim", help), ...(airy ? [""] : []),
      ];
    }
    if (!framed) return body.map(line => truncateToWidth(line, width));
    const border = (text: string) => theme.fg("borderAccent", text);
    const pad = " ".repeat(padding);
    return [
      border(`╭${"─".repeat(width - 2)}╮`),
      ...body.map(line => `${border("│")}${pad}${truncateToWidth(line, inner, "…", true)}${pad}${border("│")}`),
      border(`╰${"─".repeat(width - 2)}╯`),
    ];
  }
}

export async function openHome(data: HomeSnapshot, ctx: ExtensionContext, category?: Category): Promise<void> {
  await ctx.ui.custom<void>((tui, _theme, keybindings, done) => new HomeBrowser(
    data, () => ctx.ui.theme, () => tui.terminal.rows, keybindings, () => tui.requestRender(), () => done(), category,
  ), {
    overlay: true,
    overlayOptions: { width: 76, maxHeight: "90%", anchor: "center", margin: { left: 2, right: 2 } },
  });
}
