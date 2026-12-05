import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { stripVTControlCharacters } from "node:util";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const globalRoot = execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim();
const requirePi = createRequire(`${globalRoot}/@earendil-works/pi-coding-agent/package.json`);
const { createJiti } = requirePi("jiti");
const jiti = createJiti(import.meta.url, { alias: {
  "@earendil-works/pi-coding-agent": `${globalRoot}/@earendil-works/pi-coding-agent/dist/index.js`,
  "@earendil-works/pi-tui": requirePi.resolve("@earendil-works/pi-tui"),
} });
const { DiffBrowser, diffRows, display } = await jiti.import(fileURLToPath(new URL("../browser.ts", import.meta.url)));
const { visibleWidth } = requirePi("@earendil-works/pi-tui");
const theme = {
  fg: (token, text) => `\x1b[${token === "toolDiffAdded" ? "32" : token === "toolDiffRemoved" ? "31" : "36"}m${text}\x1b[0m`,
  bg: (_token, text) => `\x1b[44m${text}\x1b[0m`,
  bold: text => `\x1b[1m${text}\x1b[0m`,
};
const keybindings = { matches: (input, action) => input === ({
  "tui.select.cancel": "\x1b", "tui.select.confirm": "\r",
  "tui.select.up": "\x1b[A", "tui.select.down": "\x1b[B",
})[action] };
const file = path => ({ path, indexStatus: "M", worktreeStatus: "M", untracked: false });
const files = [file("src/a.ts"), file("src/b.ts"), { ...file("tests/new.ts"), untracked: true }];
const sections = [{ title: "Staged", lines: [
  "diff --git a/src/a.ts b/src/a.ts", "--- a/src/a.ts", "+++ b/src/a.ts", "@@ -1,2 +1,2 @@",
  "-old value", "+new value", " context", ...Array.from({ length: 50 }, (_, i) => ` line-${i}`),
  "@@ -80 +80 @@", "-old end", "+new end", ...Array.from({ length: 30 }, (_, i) => ` end-${i}`),
] }, { title: "Unstaged", lines: ["@@ -1 +1 @@", "-new value", "+working value"] }];
const clean = lines => stripVTControlCharacters(lines.join("\n"));
const flush = () => new Promise(resolve => setImmediate(resolve));

function harness(sourceOverrides = {}) {
  let height = 30;
  let activeTheme = theme;
  let closed = false;
  let renders = 0;
  const calls = [];
  const source = {
    loadInventory: async () => ({ root: "/repo", files }),
    loadFileDiff: async (_root, item, signal) => { calls.push({ path: item.path, signal }); return sections; },
    ...sourceOverrides,
  };
  const browser = new DiffBrowser("/repo/src", source, () => activeTheme, () => height,
    keybindings, () => renders++, () => { closed = true; });
  return {
    browser, calls, source,
    set height(value) { height = value; },
    set theme(value) { activeTheme = value; },
    get closed() { return closed; },
    get renders() { return renders; },
    output: (width = 120) => clean(browser.render(width)),
    key: key => browser.handleInput(key),
  };
}

test("unified lines carry correct old/new numbers and distinguish headers from content", () => {
  const rows = diffRows([{ title: "Staged", lines: [
    "--- a/f", "+++ b/f", "@@ -4,2 +7,3 @@", "-old", "+new", "+++literal", " same", "\\ No newline at end of file",
  ] }]);
  assert.equal(rows[2].kind, "meta");
  assert.deepEqual(rows[4], { text: "-old", kind: "removed", old: 4 });
  assert.deepEqual(rows[5], { text: "+new", kind: "added", next: 7 });
  assert.deepEqual(rows[6], { text: "+++literal", kind: "added", next: 8 });
  assert.deepEqual(rows[7], { text: " same", kind: "context", old: 5, next: 9 });
  assert.equal(rows[8].kind, "meta");
});

test("display sanitizes controls without changing the raw Git paths", () => {
  assert.equal(display("bad\x1b[2J\n\t工程"), "bad     工程");
});

test("full-screen browser groups files and auto-previews selected file", async () => {
  const h = harness();
  await h.browser.refresh();
  const output = h.output();
  for (const text of ["src/", "tests/", "a.ts", "?? new.ts", "Staged", "-old value", "+new value", "Read-only"]) assert.ok(output.includes(text), text);
  assert.equal(h.browser.render(120).length, 30);
  assert.ok(h.browser.render(120).every(line => visibleWidth(line) === 120));
  h.key("\x1b[B"); await flush();
  assert.equal(h.calls.at(-1).path, "src/b.ts");
  assert.match(h.output(), /src\/b.ts/);
  h.key("]"); await flush();
  assert.equal(h.calls.at(-1).path, "tests/new.ts");
  h.key("["); await flush();
  assert.equal(h.calls.at(-1).path, "src/b.ts");
});

test("Tab/Enter focus diff; arrows/pages/end/home scroll rather than changing files", async () => {
  const h = harness();
  await h.browser.refresh(); h.output();
  h.key("\r"); h.key("\x1b[B");
  assert.match(h.output(), /lines 2–/);
  h.key("\x1b[6~");
  assert.match(h.output(), /lines 28–/);
  h.key("\x1b[F");
  assert.match(h.output(), /working value/);
  h.key("\x1b[H");
  assert.match(h.output(), /lines 1–/);
  assert.equal(h.calls.length, 1);
  h.key("\t"); h.key("\x1b[B"); await flush();
  assert.equal(h.calls.at(-1).path, "src/b.ts");
});

test("n/p jumps between changed sections", async () => {
  const h = harness();
  await h.browser.refresh(); h.output();
  h.key("n");
  assert.match(h.output(), /lines 5–/);
  h.key("n");
  assert.match(h.output(), /@@ -80 \+80 @@/);
  h.key("p");
  assert.match(h.output(), /lines 5–/);
});

test("long Unicode lines pan horizontally and all screens fit terminal resizing", async () => {
  const h = harness({ loadFileDiff: async () => [{ title: "Untracked", lines: ["@@ -0,0 +1 @@", "+" + "工程🚀é ".repeat(60) + "THE-END"] }] });
  await h.browser.refresh();
  for (const height of [1, 2, 4, 5, 8, 20, 40]) {
    h.height = height;
    for (const width of [0, 1, 4, 20, 60, 72, 120, 220]) {
      for (const toggle of [false, true]) {
        if (toggle) h.key("\t");
        const lines = h.browser.render(width);
        assert.ok(lines.length <= height, `${width}x${height} height`);
        assert.ok(lines.every(line => visibleWidth(line) <= width), `${width}x${height} width`);
      }
    }
  }
  h.height = 30; h.key("\r"); h.output();
  for (let i = 0; i < 100; i++) h.key("\x1b[C");
  assert.match(h.output(), /THE-END/);
});

test("narrow terminals show one pane at a time without losing navigation", async () => {
  const h = harness();
  await h.browser.refresh();
  assert.match(h.output(60), /a.ts/);
  assert.ok(!h.output(60).includes("old value"));
  h.key("\r");
  assert.match(h.output(60), /old value/);
  h.key("\t");
  assert.match(h.output(60), /FILES/);
  h.key("\x1b");
  assert.equal(h.closed, true);
});

test("refresh preserves selected path; deleted selections and clean trees remain usable", async () => {
  const h = harness();
  await h.browser.refresh();
  h.key("]"); await flush();
  await h.browser.refresh();
  assert.equal(h.calls.at(-1).path, "src/b.ts");
  h.source.loadInventory = async () => ({ root: "/repo", files: [] });
  await h.browser.refresh();
  assert.match(h.output(), /Working tree clean/);
  h.key("\x1b[B"); h.key("n"); h.key("\r");
  assert.match(h.output(), /Working tree clean/);
});

test("errors are visible and refresh can recover", async () => {
  const h = harness({ loadInventory: async () => { throw new Error("Not a Git repository"); } });
  await h.browser.refresh();
  assert.match(h.output(), /Not a Git repository/);
  h.source.loadInventory = async () => ({ root: "/repo", files });
  h.source.loadFileDiff = async () => { throw new Error("File disappeared"); };
  await h.browser.refresh();
  assert.match(h.output(), /File disappeared/);
});

test("stale file reads cannot replace the current selection; close aborts outstanding reads", async () => {
  const pending = [];
  const h = harness({ loadFileDiff: (_root, item, signal) => new Promise(resolve => pending.push({ path: item.path, signal, resolve })) });
  const initial = h.browser.refresh(); await flush();
  h.key("]"); await flush();
  assert.equal(pending[0].signal.aborted, true);
  pending[1].resolve([{ title: "CURRENT", lines: [] }]); await flush();
  pending[0].resolve([{ title: "STALE", lines: [] }]); await initial;
  assert.match(h.output(), /CURRENT/);
  assert.ok(!h.output().includes("STALE"));
  h.key("]"); await flush();
  h.key("\x1b");
  assert.equal(pending[2].signal.aborted, true);
  const renders = h.renders;
  pending[2].resolve(sections); await flush();
  assert.equal(h.renders, renders);
});

test("stale inventories cannot replace a refresh and disposal aborts inventory", async () => {
  const pending = [];
  const h = harness({ loadInventory: (_cwd, signal) => new Promise(resolve => pending.push({ signal, resolve })) });
  const first = h.browser.refresh(); const second = h.browser.refresh();
  assert.equal(pending[0].signal.aborted, true);
  pending[1].resolve({ root: "/repo", files }); await second;
  pending[0].resolve({ root: "/stale", files: [] }); await first;
  assert.match(h.output(), /src\/a.ts/);
  const third = h.browser.refresh();
  h.browser.dispose();
  assert.equal(pending[2].signal.aborted, true);
  pending[2].resolve({ root: "/stale", files: [] }); await third;
});

test("hunk navigation visits every hunk even when the last viewport cannot scroll further", async () => {
  const h = harness({ loadFileDiff: async () => [{ title: "Staged", lines: [
    "@@ -1 +1 @@", "+first", ...Array.from({ length: 43 }, () => " context"),
    "@@ -50 +50 @@", "+second", " context", "@@ -60 +60 @@", "+third",
  ] }] });
  await h.browser.refresh(); h.output();
  h.key("n"); assert.match(h.output(), /hunk 1\/3/);
  h.key("n"); assert.match(h.output(), /hunk 2\/3/);
  const secondPosition = h.output().match(/lines \d+–\d+/)[0];
  h.key("n"); assert.match(h.output(), /hunk 3\/3/);
  assert.equal(h.output().match(/lines \d+–\d+/)[0], secondPosition);
  h.key("p"); assert.match(h.output(), /hunk 2\/3/);
  h.key("p"); assert.match(h.output(), /hunk 1\/3/);
  h.key("\x1b[B"); assert.ok(!h.output().includes("hunk 1/3"));
});

test("six-digit source line numbers leave the entire diff text reachable by panning", async () => {
  const h = harness({ loadFileDiff: async () => [{ title: "Staged", lines: [
    "@@ -100000 +100000 @@", "-" + "x".repeat(180) + "END", "+" + "y".repeat(180) + "END",
  ] }] });
  await h.browser.refresh(); h.output(); h.key("\r");
  for (let i = 0; i < 100; i++) h.key("\x1b[C");
  assert.equal((h.output().match(/END/g) || []).length, 2);
  assert.match(h.output(), /100000/);
});

test("theme changes apply without cached styling", async () => {
  const h = harness();
  await h.browser.refresh();
  const before = h.browser.render(100).join("\n");
  h.theme = { ...theme, fg: (_token, text) => `\x1b[35m${text}\x1b[0m` };
  h.browser.invalidate();
  assert.notEqual(h.browser.render(100).join("\n"), before);
});
