import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SiteActions } from "../site-actions.js";

const manifest = JSON.parse(readFileSync(new URL("../agent-manifest.json", import.meta.url), "utf8"));

/** A registry that keeps what the page registers, the way the runtime facade does. */
function registry() {
  const actions = { registered: [] };
  actions.register = (definition) => actions.registered.push(definition);
  return actions;
}

const registered = registry();
SiteActions.registerActions(registered);

test("every tool the manifest lists is a registered page action", () => {
  const names = registered.registered.map((action) => action.name).sort();
  assert.deepEqual(names, [...manifest.actions.agentTools].sort());
  for (const action of registered.registered) {
    assert.match(action.description, /\./, `${action.name} says when to call it`);
    assert.ok(action.execute, `${action.name} runs`);
    assert.ok(["read", "write"].includes(action.effect), `${action.name} names its effect`);
    assert.equal(action.inputSchema.type, "object");
  }
  // No irreversible action: nothing here needs a confirmation dialog.
  assert.equal(registered.registered.filter((a) => a.effect === "write" && a.reversible !== true).length, 0);
});

test("the receipt reads back with the frozen hash, and verifies against it", () => {
  const state = registered.registered.find((a) => a.name === "get_receipt_state").execute();
  assert.equal(state.bout.id, "caesarea-dusk");
  assert.equal(state.receipt.hash, "58c85c81164315da");
  assert.equal(state.recordings.length, 2);
  assert.ok(state.facts.some((fact) => /not a signature/i.test(fact)));

  const verify = registered.registered.find((a) => a.name === "verify_receipt");
  assert.equal(verify.execute({ expected: "58c85c81164315da" }).ok, true);
  const refusal = verify.execute({ expected: "08cf2a7e16d83abf" });
  assert.equal(refusal.ok, false);
  assert.match(refusal.reason, /edited or is a different bout/);
});

test("an edit is refused and the restore brings the receipt back", () => {
  const action = (name) => registered.registered.find((entry) => entry.name === name);
  const before = action("get_receipt_state").execute().receipt.hash;
  const edited = action("tamper_recording").execute();
  assert.notEqual(edited.hash, before);
  assert.equal(action("verify_receipt").execute({ expected: before }).ok, false);
  const restored = action("restore_recording").execute();
  assert.equal(restored.hash, before);
  assert.equal(action("verify_receipt").execute({ expected: before }).ok, true);
});

test("a recording id that does not exist is refused by name", () => {
  const select = registered.registered.find((a) => a.name === "select_recording");
  const refused = select.execute({ id: "no-such-bout" });
  assert.equal(refused.ok, false);
  assert.match(refused.reason, /no recording called/);
  const picked = select.execute({ id: "aquila-yard" });
  assert.equal(picked.ok, true);
  assert.equal(picked.receipt.hash, "08cf2a7e16d83abf");
  select.execute({ id: "caesarea-dusk" });
});

test("the published network files describe two agents, and the manifest lists the six page tools", () => {
  const network = JSON.parse(readFileSync(new URL("../replay_arena.network.json", import.meta.url), "utf8"));
  const text = JSON.stringify(network);
  assert.match(text, /replay_arena_assistant/);
  // The front agent delegates the "what does the receipt prove" question to an internal
  // agent, so the published network is a two-agent graph.
  assert.equal(network.tools.length, 2);
  assert.equal(manifest.networks[0].front_man, network.tools[0].name);
  // Every name an agent lists is another agent in this same file: no server-side tool list.
  const names = new Set(network.tools.map((tool) => tool.name));
  for (const tool of network.tools) {
    for (const child of tool.tools ?? []) assert.ok(names.has(child), `${child} is a published agent`);
  }
  assert.equal(manifest.actions.agentTools.length, 6);
  const mcp = JSON.parse(readFileSync(new URL("../agent-mcp.json", import.meta.url), "utf8"));
  assert.ok(mcp);
  const wellKnown = JSON.parse(readFileSync(new URL("../.well-known/nsdeploy-agent.json", import.meta.url), "utf8"));
  assert.ok(wellKnown);
});
