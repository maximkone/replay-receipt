// The page's own state and buttons. The assistant calls the same methods through
// site-actions.js, so a button and a tool can never disagree about what the page shows.
//
// Everything works without the assistant: the receipt, the tamper demo and the replay are
// plain page behaviour. The agent layer only explains and drives these same calls.
import { BOUTS, makeBout } from "./bouts.mjs";
import { movingTicks, receiptOf, verifyTape } from "./receipt.js";

const $ = (id) => document.querySelector(id.startsWith("#") ? id : `#${id}`);

/** The page object. One instance, shared by the buttons and the agent actions. */
export class App {
  static state = {
    boutId: BOUTS[0].id,
    expected: null,
    verified: null,
    tamperedMm: 0,
    replaying: false,
  };

  static page = {
    catalogIds: () => BOUTS.map((bout) => bout.id),
    getState: () => App.snapshot(),
    selectBout: (id) => App.selectBout(id),
    verify: (expected) => App.verify(expected),
    tamper: () => App.tamper(),
    restore: () => App.restore(),
    replay: () => App.replay(),
  };

  static bout() {
    return BOUTS.find((bout) => bout.id === App.state.boutId) ?? BOUTS[0];
  }

  static tape() {
    const bout = App.bout();
    const tape = makeBout(bout.seed, bout.ticks);
    if (App.state.tamperedMm) {
      // One sample, moved on the page and nowhere else: the receipt must refuse it.
      tape.ticks[17].x = Number((tape.ticks[17].x + App.state.tamperedMm / 1000).toFixed(6));
    }
    return tape;
  }

  static snapshot() {
    const bout = App.bout();
    const receipt = receiptOf(App.tape());
    return {
      bout: { id: bout.id, title: bout.title, note: bout.note, seed: bout.seed, ticks: bout.ticks },
      recordings: BOUTS.map(({ id, title, seed, ticks }) => ({ id, title, seed, ticks })),
      receipt,
      expected: App.state.expected ?? receipt.hash,
      tamperedMm: App.state.tamperedMm,
      verification: App.state.verified,
      facts: [
        "The receipt is FNV-1a 64 over a canonical text of one line per sample: tick, seed, fighter, millimetre positions, millidegree facing, state.",
        "It detects an edited tape. It is not a signature and does not prove who recorded the bout.",
        "This page has no winner, no score and no health. It records where the two fighters were.",
      ],
    };
  }

  static selectBout(id) {
    const bout = BOUTS.find((candidate) => candidate.id === id);
    if (!bout) return { ok: false, reason: `no recording called ${id}`, field: "id" };
    App.state.boutId = bout.id;
    App.state.expected = null;
    App.state.verified = null;
    App.state.tamperedMm = 0;
    App.render();
    return { ok: true, bout: App.snapshot().bout, receipt: receiptOf(App.tape()) };
  }

  static verify(expected) {
    const receipt = receiptOf(App.tape());
    const want = expected ?? App.state.expected ?? receipt.hash;
    const answer = verifyTape(App.tape(), want);
    App.state.expected = want;
    App.state.verified = answer;
    App.render();
    return answer;
  }

  static tamper() {
    App.state.tamperedMm = 2;
    App.state.verified = null;
    App.render();
    return { ok: true, tamperedMm: 2, hash: receiptOf(App.tape()).hash, expected: App.state.expected };
  }

  static restore() {
    App.state.tamperedMm = 0;
    App.state.verified = null;
    App.render();
    return { ok: true, tamperedMm: 0, hash: receiptOf(App.tape()).hash };
  }

  static replay() {
    if (App.state.replaying) return { ok: true, replaying: true, note: "already playing" };
    App.state.replaying = true;
    const tape = App.tape();
    const moving = movingTicks(tape);
    App.play(tape).finally(() => {
      App.state.replaying = false;
    });
    return { ok: true, replaying: true, ticks: App.bout().ticks, movingTicks: moving.length };
  }

  /** Draw every tick, then resolve. One frame per recorded tick, 60 fps. */
  static play(tape) {
    if (typeof document === "undefined") return Promise.resolve(); // node: nothing to draw
    const canvas = $("#bout-canvas");
    const ctx = canvas && typeof canvas.getContext === "function" ? canvas.getContext("2d") : null;
    if (!ctx) return Promise.resolve();
    const ticks = [...new Set(tape.ticks.map((row) => row.tick))].sort((a, b) => a - b);
    const byTick = new Map(ticks.map((tick) => [tick, tape.ticks.filter((row) => row.tick === tick)]));
    return new Promise((resolve) => {
      let i = 0;
      const step = () => {
        App.draw(ctx, canvas, tape, byTick.get(ticks[i]));
        i += 1;
        if (i < ticks.length) setTimeout(step, 16);
        else resolve();
      };
      step();
    });
  }

  static draw(ctx, canvas, tape, upto) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#1b1a17";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const all = tape.ticks;
    const xs = all.map((row) => row.x);
    const zs = all.map((row) => row.z);
    const minX = Math.min(...xs) - 0.4;
    const maxX = Math.max(...xs) + 0.4;
    const minZ = Math.min(...zs) - 0.4;
    const maxZ = Math.max(...zs) + 0.4;
    const pad = 24;
    const px = (x) => pad + ((x - minX) / (maxX - minX)) * (canvas.width - pad * 2);
    const py = (z) => pad + ((z - minZ) / (maxZ - minZ)) * (canvas.height - pad * 2);

    const limit = upto ? upto[0].tick : Infinity;
    for (const fighter of [0, 1]) {
      const path = all.filter((row) => row.fighter === fighter && row.tick <= limit);
      if (!path.length) continue;
      ctx.strokeStyle = fighter === 0 ? "#e8b04b" : "#6fb6d8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      path.forEach((row, index) => {
        const x = px(row.x);
        const y = py(row.z);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      const head = path[path.length - 1];
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath();
      ctx.arc(px(head.x), py(head.z), 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#8a8579";
    ctx.font = "14px ui-monospace, monospace";
    ctx.fillText(`tick ${Number.isFinite(limit) ? limit : App.bout().ticks}`, 16, 22);
  }

  static render() {
    if (typeof document === "undefined") return; // node: state only, nothing to paint
    const state = App.snapshot();
    const select = $("#bout-select");
    const optionCount = select && select.options ? select.options.length : 0;
    if (select && optionCount === 0) {
      for (const bout of state.recordings) {
        const option = document.createElement("option");
        option.value = bout.id;
        option.textContent = `${bout.title} (seed ${bout.seed})`;
        select.append(option);
      }
      select.addEventListener("change", () => App.selectBout(select.value));
    }
    if (select) select.value = state.bout.id;
    const set = (id, text) => {
      const node = $(id);
      if (node) node.textContent = text;
    };
    set("fact-seed", String(state.receipt.seed));
    set("fact-ticks", String(state.receipt.ticks));
    set("fact-samples", String(state.receipt.samples));
    set("fact-bytes", String(state.receipt.bytes));
    set("fact-hash", state.receipt.hash);
    set("bout-note", state.bout.note);

    const result = $("#verify-result");
    if (result) {
      if (!state.verification) {
        result.className = "result";
        result.textContent = "Press Verify to recompute the hash here.";
      } else if (state.verification.ok) {
        result.className = "result ok";
        result.textContent = `Verified: the recording reproduces ${state.verification.expected}.`;
      } else {
        result.className = "result bad";
        result.textContent = `Refused: ${state.verification.reason}. The recorded receipt is ${state.verification.expected}; this tape hashes to ${state.verification.computed}.`;
      }
    }

    const canvas = $("#bout-canvas");
    const ctx = canvas && typeof canvas.getContext === "function" ? canvas.getContext("2d") : null;
    if (ctx) {
      const rows = App.tape().ticks;
      App.draw(ctx, canvas, App.tape(), rows.filter((row) => row.tick === App.bout().ticks));
    }
  }
}

globalThis.App = App;
if (typeof document !== "undefined") {
  App.state.expected = receiptOf(App.tape()).hash;
  const buttons = {
    verify: () => App.verify(),
    tamper: () => App.tamper(),
    restore: () => App.restore(),
    replay: () => App.replay(),
  };
  const bind = () => {
    for (const [id, action] of Object.entries(buttons)) {
      $(id)?.addEventListener("click", action);
    }
    App.render();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
}
