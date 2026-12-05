import assert from "node:assert/strict";
import test from "node:test";
import extension, { contextHealth } from "../index.ts";

const usage = (percent) => ({ tokens: percent * 1000, contextWindow: 100_000, percent });

for (const [percent, color, action] of [
  [0, "success", "healthy"],
  [59.99, "success", "healthy"],
  [60, "warning", "consider /compact"],
  [74.99, "warning", "consider /compact"],
  [75, "warning", "recommend /compact"],
  [89.99, "warning", "recommend /compact"],
  [90, "error", "/compact now"],
  [105, "error", "/compact now"],
]) {
  test(`context ${percent}% yields ${action}`, () => {
    const status = contextHealth(usage(percent));
    assert.equal(status.color, color);
    assert.ok(status.text.includes(action));
    assert.ok(!status.text.includes("/reload"));
  });
}

test("unknown post-compaction usage and invalid estimates do not produce stale warnings", () => {
  for (const value of [undefined, usage(null), usage(NaN), usage(Infinity), usage(-1)]) {
    assert.deepEqual(contextHealth(value), { text: "Context: measuring", color: "dim" });
  }
});

function harness(mode = "tui") {
  const handlers = new Map();
  const commands = new Map();
  const statuses = new Map();
  const notifications = [];
  let current = usage(20);
  const ctx = {
    mode,
    hasUI: mode === "tui" || mode === "rpc",
    getContextUsage: () => current,
    ui: {
      theme: { fg: (color, text) => `${color}:${text}` },
      setStatus: (key, value) => statuses.set(key, value),
      notify: (text) => notifications.push(text),
    },
  };
  // Deliberately no compact, reload, setFooter or sendUserMessage API:
  // advising must never execute actions or replace the existing bar.
  extension({
    on: (name, handler) => handlers.set(name, handler),
    registerCommand: (name, command) => commands.set(name, command),
  });
  return { handlers, commands, statuses, notifications, ctx, setUsage: (value) => { current = value; } };
}

test("lifecycle refreshes the existing status surface and clears it on shutdown", async () => {
  const h = harness();
  for (const name of ["session_start", "message_end", "turn_end", "agent_settled", "session_tree", "model_select"]) {
    h.setUsage(usage(80));
    await h.handlers.get(name)({}, h.ctx);
    assert.match(h.statuses.get("context-health"), /recommend \/compact/);
  }
  h.setUsage(usage(null));
  await h.handlers.get("session_compact")({}, h.ctx);
  assert.equal(h.statuses.get("context-health"), "dim:Context: measuring");
  h.setUsage(usage(15));
  await h.handlers.get("turn_end")({}, h.ctx);
  assert.match(h.statuses.get("context-health"), /healthy/);
  await h.handlers.get("session_shutdown")({}, h.ctx);
  assert.equal(h.statuses.get("context-health"), undefined);
  assert.equal(h.notifications.length, 0);
});

for (const mode of ["rpc", "json", "print"]) {
  test(`${mode} mode does not touch the terminal status bar`, async () => {
    const h = harness(mode);
    for (const handler of h.handlers.values()) await handler({}, h.ctx);
    assert.equal(h.statuses.size, 0);
  });
}

test("help distinguishes context reduction from resource reload", async () => {
  const h = harness();
  await h.commands.get("context-health").handler("", h.ctx);
  assert.equal(h.notifications.length, 1);
  assert.match(h.notifications[0], /\/reload reloads extensions\/settings; it does not free conversation context/);
  assert.match(h.notifications[0], /nothing is compacted or reset automatically/);
});
