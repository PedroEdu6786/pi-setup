import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import test from "node:test";

const require = createRequire(resolve(process.env.PI_PACKAGE_DIR, "package.json"));
const jiti = require("jiti").createJiti(import.meta.url, {
  alias: { typebox: require.resolve("typebox"), "@earendil-works/pi-ai": resolve(process.env.PI_PACKAGE_DIR, "node_modules/@earendil-works/pi-ai/dist/index.js") },
});
const { default: factory, spawnViolation } = await jiti.import("../../factory.ts");

test("Factory accepts the renamed specialists, not retired IDs or main managers", () => {
  for (const agent of ["scout", "tech-designer", "plan-b", "shipwright", "code-check", "architect-check", "sql-check", "sql-runner", "epic-manager"]) {
    assert.equal(spawnViolation({ agent }), undefined, agent);
  }
  for (const agent of ["factory-scout", "factory-planner", "factory-planner-alt", "factory-worker", "factory-reviewer", "factory-architect", "sql-reviewer", "factory-sql-reviewer", "factory-sql-validator", "factory-project-manager", "project-lead", "foreman", "super-manager"]) {
    assert.match(spawnViolation({ agent }), /not allowed/, agent);
  }
});

function harness(trigger = "/skill:factory-manager") {
  const handlers = new Map();
  const requests = [];
  const notifications = [];
  const state = { tokens: 100_000, idle: true, pending: false };
  const ctx = {
    isIdle: () => state.idle,
    hasPendingMessages: () => state.pending,
    getContextUsage: () => ({ tokens: state.tokens }),
    compact: (options) => requests.push(options),
    hasUI: true,
    ui: { notify: (...args) => notifications.push(args) },
  };
  const tools = [];
  let level = "high";
  factory({
    on: (name, handler) => handlers.set(name, handler),
    registerTool: (tool) => tools.push(tool.name),
    getThinkingLevel: () => level,
    setThinkingLevel: (next) => { level = next; },
    appendEntry() {},
  });
  handlers.get("input")({ text: trigger });
  return {
    state, requests, notifications, tools,
    turn: (startLevel, event = { messageType: "user" }) => {
      level = startLevel;
      handlers.get("before_agent_start")(event);
      return level;
    },
    settle: (aborted = false) => handlers.get("agent_settled")?.({ aborted }, ctx),
    start: (entries) => handlers.get("session_start")({}, { sessionManager: { getEntries: () => entries } }),
  };
}

test("Factory manager turns cap reasoning at medium without exposing an escalation tool", () => {
  for (const trigger of ["/skill:factory-manager", "/skill:factory-plan"]) {
    const h = harness(trigger);
    assert.equal(h.turn("high"), "medium");
    assert.equal(h.turn("xhigh", { messageType: "custom", message: { customType: "subagent_result" } }), "medium");
    assert.equal(h.turn("low"), "low");
    assert.ok(!h.tools.includes("factory_effort"));
  }
});

test("a resumed manager turn ignores the old high baseline, and ordinary sessions are untouched", () => {
  const h = harness("ordinary discussion");
  h.start([{ type: "custom", customType: "factory-effort", data: { baseline: "high" } }]);
  assert.equal(h.turn("medium"), "medium");
  h.start([]);
  assert.equal(h.turn("high"), "high");
});

test("only Factory Manager and Planning Manager trigger native compaction at the budget", () => {
  const unrelated = harness("ordinary discussion");
  unrelated.settle();
  assert.equal(unrelated.requests.length, 0);
  for (const trigger of ["/skill:factory-manager", "/skill:factory-plan"]) {
    const h = harness(trigger);
    h.state.tokens = 99_999;
    h.settle();
    assert.equal(h.requests.length, 0);
    h.state.tokens++;
    h.settle();
    assert.equal(h.requests.length, 1);
    assert.match(h.requests[0].customInstructions, /approval/i);
    assert.equal(h.notifications.length, 0);
    h.requests[0].onComplete();
    assert.match(h.notifications[0][0], /compacted/i);
  }
});

test("skips aborted or busy boundaries, and waits for meaningful growth after a failure", () => {
  const h = harness();
  h.settle(true);
  h.state.idle = false;
  h.settle();
  h.state.idle = true;
  h.state.pending = true;
  h.settle();
  assert.equal(h.requests.length, 0);
  h.state.pending = false;
  h.settle();
  h.settle();
  assert.equal(h.requests.length, 1);
  h.requests[0].onError(new Error("provider unavailable"));
  assert.match(h.notifications[0][0], /provider unavailable/);
  h.state.tokens = 120_000;
  h.settle();
  assert.equal(h.requests.length, 2);
  h.requests[1].onComplete();
  h.state.tokens = 30_000;
  h.settle();
  h.state.tokens = 100_000;
  h.settle();
  assert.equal(h.requests.length, 3);
});

test("resuming a Factory session restores the policy; starting a fresh ordinary session clears it", () => {
  const h = harness("ordinary discussion");
  h.start([{ type: "custom", customType: "factory-effort", data: { baseline: "high" } }]);
  h.settle();
  assert.equal(h.requests.length, 1);
  h.requests[0].onComplete();
  h.start([]);
  h.state.tokens = 100_000;
  h.settle();
  assert.equal(h.requests.length, 1);
});
