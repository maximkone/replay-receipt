// The bout receipt verifier: one tape in, one 64-bit hash out, computed in the visitor's
// browser. This is the page's whole claim: a recorded 3D bout is a plain data file, and
// anyone holding it can recompute the same receipt without trusting the site that made it.
//
// The hash is FNV-1a 64, the same function the engine stamps its receipt files with, so a
// hash printed by `arena --scene-report` and a hash printed by this page are comparable.
// Nothing here is a cryptographic signature: it detects an edited tape, it does not prove
// who recorded it. The page says so in those words.

const FNV_OFFSET = 0xcbf29ce484222325n;
const FNV_PRIME = 0x100000001b3n;
const MASK64 = 0xffffffffffffffffn;

/** Quantise a metre value to integer millimetres, so a float's last bit cannot change the hash. */
export function mm(value) {
  if (!Number.isFinite(value)) throw new TypeError(`a position must be finite, got ${value}`);
  return Math.round(value * 1000);
}

/** FNV-1a 64 over a string's UTF-8 bytes, as 16 lowercase hex digits. */
export function fnv1a64(text) {
  let hash = FNV_OFFSET;
  const bytes = new TextEncoder().encode(String(text));
  for (const byte of bytes) {
    hash ^= BigInt(byte);
    hash = (hash * FNV_PRIME) & MASK64;
  }
  return hash.toString(16).padStart(16, "0");
}

/**
 * The canonical text a tape hashes to. One line per tick, fixed field order, no floats:
 *   <tick>|<seed>|<fighter>|<x_mm>|<y_mm>|<z_mm>|<facing_mdeg>|<state>
 * Ticks are sorted by tick then fighter, so two writers that recorded the same bout in a
 * different order still produce the same receipt.
 */
export function canonicalTape(tape) {
  if (!tape || !Array.isArray(tape.ticks)) throw new TypeError("a tape needs a ticks array");
  const seed = Number(tape.seed);
  if (!Number.isInteger(seed)) throw new TypeError(`a tape needs an integer seed, got ${tape.seed}`);
  const rows = tape.ticks.map((row) => {
    const tick = Number(row.tick);
    const fighter = Number(row.fighter);
    if (!Number.isInteger(tick) || tick < 0) throw new TypeError(`bad tick ${row.tick}`);
    if (!Number.isInteger(fighter) || fighter < 0) throw new TypeError(`bad fighter ${row.fighter}`);
    const facing = Math.round(Number(row.facing_deg ?? 0) * 1000);
    const state = row.state ?? "standing";
    if (!/^[a-z_]+$/.test(String(state))) throw new TypeError(`bad state ${state}`);
    return { tick, fighter, line: `${tick}|${seed}|${fighter}|${mm(row.x)}|${mm(row.y)}|${mm(row.z)}|${facing}|${state}` };
  });
  rows.sort((a, b) => a.tick - b.tick || a.fighter - b.fighter);
  return rows.map((row) => row.line).join("\n");
}

/** The tape's receipt: its tick count, its duration and its 64-bit hash. */
export function receiptOf(tape) {
  const text = canonicalTape(tape);
  const ticks = tape.ticks.length ? Math.max(...tape.ticks.map((r) => Number(r.tick))) : 0;
  return {
    seed: Number(tape.seed),
    samples: tape.ticks.length,
    ticks,
    seconds: Number((ticks / 60).toFixed(2)),
    hash: fnv1a64(text),
    bytes: new TextEncoder().encode(text).length,
  };
}

/**
 * Compare a tape against a receipt hash someone else printed.
 * Return ok false with both hashes; never "close enough".
 */
export function verifyTape(tape, expectedHash) {
  const expected = String(expectedHash ?? "").trim().toLowerCase();
  if (!/^[0-9a-f]{16}$/.test(expected)) {
    return { ok: false, reason: "a receipt hash is 16 hex digits", computed: receiptOf(tape).hash, expected };
  }
  const receipt = receiptOf(tape);
  if (receipt.hash !== expected) {
    return {
      ok: false,
      reason: "the tape does not match this receipt, so it was edited or is a different bout",
      computed: receipt.hash,
      expected,
    };
  }
  return { ok: true, computed: receipt.hash, expected, receipt };
}

/** Which ticks move at least one fighter, so a page can show where the bout actually acts. */
export function movingTicks(tape) {
  const byTick = new Map();
  for (const row of tape.ticks) {
    const list = byTick.get(row.tick) ?? [];
    list.push(row);
    byTick.set(row.tick, list);
  }
  const ticks = [...byTick.keys()].sort((a, b) => a - b);
  const moving = [];
  for (let i = 1; i < ticks.length; i += 1) {
    const prev = new Map(byTick.get(ticks[i - 1]).map((r) => [r.fighter, r]));
    for (const row of byTick.get(ticks[i])) {
      const before = prev.get(row.fighter);
      if (!before) continue;
      if (mm(before.x) !== mm(row.x) || mm(before.y) !== mm(row.y) || mm(before.z) !== mm(row.z)) {
        moving.push(ticks[i]);
        break;
      }
    }
  }
  return moving;
}
