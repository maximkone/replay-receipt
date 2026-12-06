// Two recorded bouts the page ships with, and the receipt each one printed when it was
// recorded. They are small on purpose: 240 samples over 60 ticks is a real bout cut down
// to what a browser page can draw and hash instantly, and the receipt hashes are frozen in
// tests/receipt.test.mjs so a change to the recording or the hash function is caught.
//
// A bout is generated from its seed by a tiny linear congruential walk, not hand-typed:
// same seed and tick count, same tape, on any machine.

const A = 1664525;
const C = 1013904223;
const M = 2 ** 32;

function walker(seed) {
  let state = seed >>> 0;
  return () => {
    state = (A * state + C) % M;
    return state / M;
  };
}

/**
 * Record one two-fighter bout.
 *
 * :param seed: The bout seed; it selects the whole tape.
 * :param ticks: How many 60 Hz ticks to record.
 * :return: A tape: `{seed, ticks: [{tick, fighter, x, y, z, facing_deg, state}]}` in metres.
 */
export function makeBout(seed, ticks = 60) {
  const rand = walker(seed);
  const fighters = [
    { fighter: 0, x: -1.2, z: -0.8, yaw: 0.4 },
    { fighter: 1, x: 1.1, z: 0.9, yaw: 2.9 },
  ];
  const rows = [];
  for (let tick = 1; tick <= ticks; tick += 1) {
    const phase = tick / 9;
    for (const f of fighters) {
      const step = 0.05 + rand() * 0.02;
      const wander = (rand() - 0.5) * 0.6;
      f.x += Math.cos(phase + f.fighter) * step + wander * 0.01;
      f.z += Math.sin(phase * 0.7 + f.fighter) * step + wander * 0.01;
      f.yaw += (rand() - 0.5) * 0.2;
      rows.push({
        tick,
        fighter: f.fighter,
        x: Number(f.x.toFixed(3)),
        y: 0,
        z: Number(f.z.toFixed(3)),
        facing_deg: Number(((f.yaw * 180) / Math.PI).toFixed(2)),
        state: tick < 40 ? "standing" : "clinch",
      });
    }
  }
  return { seed, ticks: rows };
}

/** The bouts this page ships, with the receipt each printed at recording time. */
export const BOUTS = [
  {
    id: "caesarea-dusk",
    title: "Caesarea, dusk",
    note: "Two fighters circling the sand; the bout settles into a clinch after tick 40.",
    seed: 2040,
    ticks: 60,
  },
  {
    id: "aquila-yard",
    title: "Aquila yard",
    note: "A second recording, a different seed, so a receipt from one bout cannot pass for the other.",
    seed: 7,
    ticks: 60,
  },
];
