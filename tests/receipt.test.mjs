import { test } from "node:test";
import assert from "node:assert/strict";
import { canonicalTape, fnv1a64, movingTicks, receiptOf, verifyTape } from "../receipt.js";
import { BOUTS, makeBout } from "../bouts.mjs";

// FNV-1a 64's published vectors: the empty string and "a".
test("the hash function is FNV-1a 64, not a lookalike", () => {
  assert.equal(fnv1a64(""), "cbf29ce484222325");
  assert.equal(fnv1a64("a"), "af63dc4c8601ec8c");
});

test("the same seed records the same tape and the same receipt", () => {
  const a = makeBout(2040, 60);
  const b = makeBout(2040, 60);
  assert.equal(canonicalTape(a), canonicalTape(b));
  assert.deepEqual(receiptOf(a), receiptOf(b));
  assert.notEqual(receiptOf(a).hash, receiptOf(makeBout(7, 60)).hash);
});

test("the shipped bouts' receipts are frozen", () => {
  // A change here is a change to the recording, the canonical form or the hash function.
  // Update the number only with the reason written in the commit that changed it.
  const frozen = {
    "caesarea-dusk": "58c85c81164315da",
    "aquila-yard": "08cf2a7e16d83abf",
  };
  for (const bout of BOUTS) {
    const receipt = receiptOf(makeBout(bout.seed, bout.ticks));
    assert.equal(receipt.samples, bout.ticks * 2);
    assert.equal(receipt.ticks, bout.ticks);
    assert.equal(receipt.hash, frozen[bout.id], `${bout.id} receipt`);
  }
});

test("a receipt verifies its own tape and refuses any edited one", () => {
  const tape = makeBout(2040, 60);
  const expected = receiptOf(tape).hash;
  assert.equal(verifyTape(tape, expected).ok, true);

  const edited = makeBout(2040, 60);
  edited.ticks[17].x += 0.002; // two millimetres: past the mm grid
  const refused = verifyTape(edited, expected);
  assert.equal(refused.ok, false);
  assert.equal(refused.computed, receiptOf(edited).hash);
  assert.match(refused.reason, /edited or is a different bout/);

  // A float's last bit is not an edit: both quantise to the same millimetres.
  const twitch = makeBout(2040, 60);
  twitch.ticks[17].x += 1e-9;
  assert.equal(verifyTape(twitch, expected).ok, true);
});

test("a hash that is not 16 hex digits is refused by name, not compared", () => {
  const tape = makeBout(2040, 60);
  for (const bad of ["", "not-a-hash", "ABCDEF0123456789ZZ", undefined]) {
    const answer = verifyTape(tape, bad);
    assert.equal(answer.ok, false);
    assert.match(answer.reason, /16 hex digits/);
  }
});

test("a re-ordered recording hashes the same: order is not part of the receipt", () => {
  const tape = makeBout(2040, 10);
  const shuffled = { seed: tape.seed, ticks: [...tape.ticks].reverse() };
  assert.equal(canonicalTape(shuffled), canonicalTape(tape));
});

test("moving ticks name where the bout acts, not every tick", () => {
  const moving = movingTicks(makeBout(2040, 60));
  assert.ok(moving.length > 10, "the fixture bout moves");
  assert.ok(moving.length <= 60);
  assert.deepEqual(moving, movingTicks(makeBout(2040, 60)));
});
