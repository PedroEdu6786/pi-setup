import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { stripVTControlCharacters } from "node:util";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

// Use the installed Pi dependencies, without adding packages to the user's repo.
const globalRoot = execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim();
const requirePi = createRequire(`${globalRoot}/@earendil-works/pi-coding-agent/package.json`);
const { createJiti } = requirePi("jiti");
const jiti = createJiti(import.meta.url, {
  alias: {
    "@earendil-works/pi-coding-agent": `${globalRoot}/@earendil-works/pi-coding-agent/dist/index.js`,
    "@earendil-works/pi-tui": requirePi.resolve("@earendil-works/pi-tui"),
  },
});
const { HomeHeader, renderHome } = await jiti.import(fileURLToPath(new URL("../home.ts", import.meta.url)));
const { plain, snapshot } = await jiti.import(fileURLToPath(new URL("../resources.ts", import.meta.url)));
const { default: extension } = await jiti.import(fileURLToPath(new URL("../index.ts", import.meta.url)));
const { HomeBrowser } = await jiti.import(fileURLToPath(new URL("../browser.ts", import.meta.url)));
const { visibleWidth } = requirePi("@earendil-works/pi-tui");
const keybindings = {
  matches: (input, action) => input === ({
    "tui.select.cancel": "\x1b", "tui.select.confirm": "\r",
    "tui.select.up": "\x1b[A", "tui.select.down": "\x1b[B",
  })[action],
};
const theme = {
  fg: (token, value) => `\x1b[${token === "accent" ? "36" : "37"}m${value}\x1b[0m`,
  bold: value => `\x1b[1m${value}\x1b[0m`,
};
const data = {
  project: "IntelligenceClubService", cwd: "/Users/dev/Projects/IntelligenceClubService",
  model: "GPT test", provider: "test", branch: "feature/home",
  skills: [], extensions: [], tools: [], activeTools: 0,
};
const clean = lines => stripVTControlCharacters(lines.join("\n"));
const source = path => ({ path, source: "local", scope: "user", origin: "top-level" });

function harness({ mode = "tui", entries = [] } = {}) {
  const handlers = new Map();
  const commands = new Map();
  const flags = new Map();
  let component;
  let renders = 0;
  let mounts = 0;
  const notices = [];
  const pi = {
    on: (event, handler) => handlers.set(event, handler),
    registerCommand: (name, command) => commands.set(name, command),
    registerFlag: (name, flag) => flags.set(name, flag.default),
    getFlag: name => flags.get(name),
    getCommands: () => [], getAllTools: () => [], getActiveTools: () => [],
    exec: async () => ({ code: 0, stdout: "main\n", stderr: "", killed: false }),
  };
  const ctx = {
    mode, cwd: "/tmp/test-project", model: { name: "Test model", provider: "test" },
    sessionManager: { getBranch: () => entries },
    ui: {
      theme,
      setHeader: factory => { mounts++; component?.dispose(); component = factory({ requestRender: () => renders++, terminal: { rows: 40 } }, theme); },
      notify: (...args) => notices.push(args),
      select: async () => undefined,
    },
  };
  extension(pi);
  return {
    pi, ctx, flags, notices, commands,
    get component() { return component; },
    get renders() { return renders; },
    get mounts() { return mounts; },
    emit: (event, payload = {}) => handlers.get(event)?.({ type: event, ...payload }, ctx),
  };
}

for (const width of [0, 1, 10, 32, 40, 60, 80, 100, 160]) {
  test(`layout fits ${width} terminal columns, including Unicode and ANSI`, () => {
    const long = { ...data, project: "工程🚀".repeat(50), cwd: "/é/".repeat(100), model: "模型".repeat(70) };
    for (const compact of [false, true]) {
      const lines = renderHome(long, theme, width, { compact });
      assert.ok(lines.every(line => visibleWidth(line) <= width));
    }
  });
}

test("home has hierarchy, real counts and lower-bound extension label", () => {
  const output = clean(renderHome(data, theme, 110));
  for (const text of ["PI", "WORKSPACE", "CAPABILITIES", "START", "IntelligenceClubService", "≥0", "/resume", "/model", "/home"]) assert.ok(output.includes(text), text);
  assert.ok(output.includes("Ready to prompt"));
});

test("small-height layout stays compact; conversation header is one line", () => {
  assert.ok(renderHome(data, theme, 100, { rows: 18 }).length <= 6);
  const lines = renderHome(data, theme, 100, { compact: true });
  assert.equal(lines.length, 1);
  assert.ok(!clean(lines).includes("CAPABILITIES"));
});

test("missing model or inventory error is a warning, never a ready status", () => {
  const output = clean(renderHome({ ...data, warning: "No model selected — use /model" }, theme, 100));
  assert.ok(output.includes("No model selected"));
  assert.ok(!output.includes("Ready to prompt"));
});

test("resource inventory deduplicates extension sources and excludes hidden tools", () => {
  const h = harness();
  h.pi.getCommands = () => [
    { name: "skill:review", source: "skill", sourceInfo: source("/skills/review/SKILL.md") },
    { name: "one", source: "extension", sourceInfo: source("/ext/index.ts") },
    { name: "two", source: "extension", sourceInfo: source("/ext/index.ts") },
  ];
  h.pi.getAllTools = () => [
    { name: "read", description: "Read files", exposure: "direct", sourceInfo: source("builtin:read") },
    { name: "helper", description: "Help", exposure: "deferred", sourceInfo: source("/ext/index.ts") },
    { name: "secret", description: "Hidden", exposure: "hidden", sourceInfo: source("/ext/index.ts") },
  ];
  h.pi.getActiveTools = () => ["read"];
  const value = snapshot(h.pi, h.ctx);
  assert.deepEqual(value.skills.map(item => item.name), ["review"]);
  assert.deepEqual(value.extensions.map(item => item.name), ["ext"]);
  assert.deepEqual(value.tools.map(item => item.name), ["helper", "read"]);
  assert.equal(value.activeTools, 1);
});

test("inventory failure is explicit", () => {
  const h = harness();
  h.pi.getCommands = () => { throw new Error("unavailable"); };
  assert.match(snapshot(h.pi, h.ctx).warning, /inventory unavailable/);
});

test("untrusted metadata cannot inject ANSI or new terminal lines", () => {
  assert.equal(plain("bad\x1b[2J\nname\x07"), "bad name ");
  assert.equal(plain("\x1b]0;spoof\x07branch"), "branch");
});

test("animation is bounded and leaves a static render", context => {
  context.mock.timers.enable({ apis: ["setInterval"] });
  let renders = 0;
  const header = new HomeHeader(() => data, () => theme, () => renders++, () => 40, "test", false, true);
  const first = header.render(100).join("\n");
  context.mock.timers.tick(70);
  assert.notEqual(first, header.render(100).join("\n"));
  context.mock.timers.tick(1000);
  assert.equal(renders, 12);
  context.mock.timers.tick(5000);
  assert.equal(renders, 12);
  header.dispose();
});

test("collapse and dispose stop all animation callbacks", context => {
  context.mock.timers.enable({ apis: ["setInterval"] });
  for (const action of ["collapse", "dispose"]) {
    let renders = 0;
    const header = new HomeHeader(() => data, () => theme, () => renders++, () => 40, "test", false, true);
    header[action]();
    const count = renders;
    context.mock.timers.tick(1000);
    assert.equal(renders, count);
    if (action === "collapse") assert.equal(header.render(100).length, 1);
    header.dispose();
  }
});

test("theme changes use the current theme, not cached ANSI", () => {
  let activeTheme = theme;
  const header = new HomeHeader(() => data, () => activeTheme, () => {}, () => 40, "test", false, false);
  const before = header.render(100).join("\n");
  activeTheme = { ...theme, fg: (_token, value) => `\x1b[31m${value}\x1b[0m` };
  header.invalidate();
  assert.notEqual(before, header.render(100).join("\n"));
});

for (const mode of ["rpc", "json", "print"]) {
  test(`${mode} starts no UI and does not execute git`, async () => {
    const h = harness({ mode });
    h.pi.exec = () => { assert.fail("git must not run"); };
    await h.emit("session_start", { reason: "startup" });
    assert.equal(h.mounts, 0);
    await h.commands.get("home").handler("", h.ctx);
    assert.equal(h.mounts, 0);
  });
}

test("fresh startup mounts full home; first input collapses without consuming it", async () => {
  const h = harness();
  h.flags.set("home-no-animation", true);
  await h.emit("session_start", { reason: "startup" });
  assert.match(clean(h.component.render(100)), /CAPABILITIES/);
  assert.deepEqual(await h.emit("input", { text: "hello" }), { action: "continue" });
  assert.equal(h.component.render(100).length, 1);
  h.ctx.model = { name: "Changed model", provider: "another" };
  await h.emit("model_select");
  assert.match(clean(h.component.render(100)), /Changed model/);
  await h.emit("session_shutdown");
});

test("resumed conversation, fork and reload do not replay animation", async context => {
  context.mock.timers.enable({ apis: ["setInterval"] });
  for (const reason of ["startup", "resume", "fork", "reload"]) {
    const h = harness({ entries: [{ type: "message" }] });
    await h.emit("session_start", { reason });
    assert.equal(h.component.render(100).length, 1);
    const count = h.renders;
    context.mock.timers.tick(5000);
    assert.equal(h.renders, count);
    await h.emit("session_shutdown");
  }
});

test("animation-disabled startup remains static and /new restores the full home", async context => {
  context.mock.timers.enable({ apis: ["setInterval"] });
  const h = harness();
  h.flags.set("home-no-animation", true);
  await h.emit("session_start", { reason: "startup" });
  const count = h.renders;
  context.mock.timers.tick(5000);
  assert.equal(h.renders, count);
  await h.emit("before_agent_start");
  await h.emit("session_shutdown");
  await h.emit("session_start", { reason: "new" });
  assert.match(clean(h.component.render(100)), /CAPABILITIES/);
  await h.emit("session_shutdown");
});

test("stale asynchronous Git result cannot overwrite the new session", async () => {
  const h = harness();
  h.flags.set("home-no-animation", true);
  let resolveOld;
  h.pi.exec = () => new Promise(resolve => { resolveOld = resolve; });
  await h.emit("session_start", { reason: "startup" });
  h.pi.exec = async () => ({ code: 0, stdout: "new-branch" });
  await h.emit("session_shutdown");
  await h.emit("session_start", { reason: "new" });
  resolveOld({ code: 0, stdout: "stale-branch" });
  await Promise.resolve();
  const output = clean(h.component.render(100));
  assert.match(output, /new-branch/);
  assert.ok(!output.includes("stale-branch"));
  await h.emit("session_shutdown");
});

test("resources registered after session_start appear without a directory rescan", async () => {
  const h = harness();
  h.flags.set("home-no-animation", true);
  await h.emit("session_start", { reason: "startup" });
  assert.match(clean(h.component.render(100)), /0 skills/);
  h.pi.getCommands = () => [{ name: "skill:late", source: "skill", sourceInfo: source("/late/SKILL.md") }];
  assert.match(clean(h.component.render(100)), /1 skills/);
  await h.emit("session_shutdown");
});

test("PI_HOME_ANIMATION=0 suppresses motion without affecting the home", async context => {
  context.mock.timers.enable({ apis: ["setInterval"] });
  const previous = process.env.PI_HOME_ANIMATION;
  process.env.PI_HOME_ANIMATION = "0";
  try {
    const h = harness();
    await h.emit("session_start", { reason: "startup" });
    const count = h.renders;
    context.mock.timers.tick(5000);
    assert.equal(h.renders, count);
    assert.match(clean(h.component.render(100)), /WORKSPACE/);
    await h.emit("session_shutdown");
  } finally {
    if (previous === undefined) delete process.env.PI_HOME_ANIMATION;
    else process.env.PI_HOME_ANIMATION = previous;
  }
});

test("missing Git does not fail startup and shutdown aborts pending Git", async () => {
  const h = harness();
  h.flags.set("home-no-animation", true);
  h.pi.exec = async () => { throw new Error("ENOENT"); };
  await h.emit("session_start", { reason: "startup" });
  assert.match(clean(h.component.render(100)), /WORKSPACE/);
  let signal;
  h.pi.exec = (_command, _args, options) => { signal = options.signal; return new Promise(() => {}); };
  await h.emit("session_start", { reason: "new" });
  await h.emit("session_shutdown");
  assert.equal(signal.aborted, true);
});

test("all /home routes use the centered overlay, not selects or notifications", async () => {
  const h = harness();
  const routes = [];
  h.ctx.ui.select = () => assert.fail("must not use plain dialogs");
  h.ctx.ui.custom = async (factory, options) => {
    assert.equal(options.overlay, true);
    assert.equal(options.overlayOptions.anchor, "center");
    assert.equal(options.overlayOptions.width, 76);
    assert.deepEqual(options.overlayOptions.margin, { left: 2, right: 2 });
    let closed = false;
    const component = factory({ terminal: { rows: 40 }, requestRender() {} }, theme,
      keybindings, () => { closed = true; });
    routes.push(clean(component.render(76)));
    component.handleInput("\x03");
    assert.equal(closed, true);
  };
  for (const route of ["", "skills", "extensions", "tools"]) await h.commands.get("home").handler(route, h.ctx);
  assert.match(routes[0], /Home/);
  for (const output of routes.slice(1)) assert.match(output, /No items available/);
  assert.equal(h.notices.length, 0);
});

function browserHarness(category) {
  let rows = 40;
  let activeTheme = theme;
  let closed = false;
  let renders = 0;
  const items = Array.from({ length: 30 }, (_, i) => ({
    name: `item-${String(i).padStart(2, "0")}`,
    description: `Description ${i}. ` + "Readable explanation with 工程🚀 and é. ".repeat(30) + "END-OF-DESCRIPTION",
    path: `/source/${i}/SKILL.md`,
  }));
  const browser = new HomeBrowser({ ...data, skills: items, extensions: items, tools: items },
    () => activeTheme, () => rows, keybindings, () => renders++, () => { closed = true; }, category);
  return {
    browser, items,
    set rows(value) { rows = value; },
    set theme(value) { activeTheme = value; },
    get closed() { return closed; },
    get renders() { return renders; },
    output: () => clean(browser.render(76)),
    key: input => browser.handleInput(input),
  };
}

test("menu has padding and only a compact overview", () => {
  const h = browserHarness();
  const lines = h.output().split("\n");
  assert.ok(lines.length <= 13);
  assert.match(lines[1], /^│ +│$/);
  assert.match(lines[2], /^│   π  Home/);
  assert.match(h.output(), /Plugins  ≥30/);
  assert.ok(!h.output().includes(data.cwd));
  assert.ok(!h.output().includes("CAPABILITIES"));
});

test("browse, search, summarize, expand, scroll and back preserve selection", () => {
  const h = browserHarness();
  h.key("\r");
  assert.match(h.output(), /Search:/);
  assert.ok(!h.output().includes("Description"));
  assert.equal((h.output().match(/item-\d\d/g) || []).length, 7);
  h.key("2");
  h.key("9");
  assert.match(h.output(), /item-29/);
  assert.ok(!h.output().includes("item-00"));
  h.key("\r");
  const summary = h.output();
  assert.match(summary, /Description 29/);
  assert.ok(!summary.includes("/source/"));
  assert.ok(!summary.includes("END-OF-DESCRIPTION"));
  assert.ok(summary.split("\n").length <= 14);
  h.key("\r");
  for (let i = 0; i < 100; i++) { h.output(); h.key("\x1b[B"); }
  assert.match(h.output(), /END-OF-DESCRIPTION/);
  assert.match(h.output(), /\/source\/29\/SKILL.md/);
  h.key("\x1b");
  assert.match(h.output(), /Search: 29/);
  assert.match(h.output(), /→ item-29/);
  h.key("\x1b");
  assert.match(h.output(), /Home/);
  assert.equal(h.closed, false);
  h.key("\x1b");
  assert.equal(h.closed, true);
  assert.ok(h.renders > 0);
});

test("all browser screens fit resizing, ANSI and Unicode without losing focus", () => {
  for (const screen of ["menu", "list", "summary", "expanded"]) {
    const h = browserHarness(screen === "menu" ? undefined : "tools");
    h.key("\x1b[B");
    h.key("\x1b[B");
    if (screen === "summary" || screen === "expanded") h.key("\r");
    if (screen === "expanded") h.key("\r");
    for (const rows of [1, 4, 6, 7, 8, 10, 12, 18, 24, 40]) {
      h.rows = rows;
      for (const width of [0, 1, 4, 12, 20, 40, 76, 100]) {
        const lines = h.browser.render(width);
        assert.ok(lines.length <= Math.max(1, Math.min(22, Math.floor(rows * 0.9))), `${screen}: ${width}x${rows} height`);
        assert.ok(lines.every(line => visibleWidth(line) <= width), `${screen}: ${width}x${rows} width`);
        if (width >= 20) assert.match(clean(lines), screen === "menu" ? /Tools/ : /item-02/);
      }
    }
  }
});

test("no matches is safe to navigate; search can be cleared", () => {
  const h = browserHarness("skills");
  h.key("not-found");
  assert.match(h.output(), /No matches/);
  h.key("\x1b[B"); h.key("\r");
  assert.match(h.output(), /No matches/);
  h.key("\x15"); // Ctrl+U
  assert.match(h.output(), /item-00/);
});

test("browser invalidation picks up new theme and search propagates focus", () => {
  const h = browserHarness("skills");
  const before = h.browser.render(76).join("\n");
  h.theme = { ...theme, fg: (_token, value) => `\x1b[31m${value}\x1b[0m` };
  h.browser.invalidate();
  assert.notEqual(h.browser.render(76).join("\n"), before);
  h.browser.focused = true;
  assert.ok(h.browser.render(76).join("\n").includes("\x1b_pi:c"));
  h.browser.focused = false;
  assert.ok(!h.browser.render(76).join("\n").includes("\x1b_pi:c"));
});
