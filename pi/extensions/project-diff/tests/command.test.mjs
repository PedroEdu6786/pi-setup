import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";
import { test } from "node:test";

const globalRoot = execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim();
const requirePi = createRequire(`${globalRoot}/@earendil-works/pi-coding-agent/package.json`);
const { createJiti } = requirePi("jiti");
const jiti = createJiti(import.meta.url, { alias: {
  "@earendil-works/pi-coding-agent": `${globalRoot}/@earendil-works/pi-coding-agent/dist/index.js`,
  "@earendil-works/pi-tui": requirePi.resolve("@earendil-works/pi-tui"),
} });
const { default: extension } = await jiti.import(fileURLToPath(new URL("../index.ts", import.meta.url)));
const theme = { fg: (_token, text) => text, bg: (_token, text) => text, bold: text => text };
const keybindings = { matches: (input, action) => input === "\x1b" && action === "tui.select.cancel" };
function harness() {
  const commands = new Map(); const handlers = new Map(); const notices = [];
  extension({ registerCommand: (name, command) => commands.set(name, command), on: (event, handler) => handlers.set(event, handler) });
  const ctx = { mode: "tui", cwd: "/tmp", ui: { theme, notify: (...args) => notices.push(args) } };
  return { commands, handlers, notices, ctx, run: args => commands.get("diff").handler(args, ctx) };
}

test("command opens a full-terminal view and never edits the repo or invokes a model", async t => {
  const root = await mkdtemp(join(tmpdir(), "diff-command-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  execFileSync("git", ["-C", root, "init", "-q"]);
  await writeFile(join(root, "new.ts"), "const hello = true;\n");
  const status = () => execFileSync("git", ["-C", root, "status", "--porcelain=v1", "-z"]);
  const before = status();
  const h = harness(); h.ctx.cwd = root;
  let mounts = 0;
  h.ctx.ui.custom = async (factory, options) => {
    mounts++;
    assert.deepEqual(options, { overlay: true, overlayOptions: { width: "100%", maxHeight: "100%", anchor: "top-left", margin: 0 } });
    let closed = false;
    const component = factory({ terminal: { rows: 30 }, requestRender() {} }, theme, keybindings, () => { closed = true; });
    await component.refresh();
    const output = stripVTControlCharacters(component.render(100).join("\n"));
    assert.match(output, /new.ts/);
    assert.match(output, /Untracked/);
    assert.match(output, /\+const hello = true;/);
    const currentMounts = mounts;
    await h.run(""); // A second invocation must not stack browsers.
    assert.equal(mounts, currentMounts);
    component.handleInput("\x1b");
    assert.equal(closed, true);
  };
  await h.run(""); await h.run("");
  assert.equal(mounts, 2);
  assert.deepEqual(status(), before);
  assert.equal(h.notices.length, 0);
  h.handlers.get("session_shutdown")();
});

test("non-interactive modes and unsupported arguments never open a browser", async () => {
  const h = harness(); h.ctx.ui.custom = () => assert.fail("unexpected browser");
  for (const mode of ["rpc", "json", "print"]) { h.ctx.mode = mode; await h.run(""); }
  h.ctx.mode = "tui"; await h.run("main");
  assert.equal(h.notices.length, 4);
  assert.match(h.notices.at(-1)[0], /Usage/);
});
