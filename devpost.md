# Devpost submission text — Replay Receipt

Paste-ready. One artefact per judging criterion, then the fields. Numbers are the ones
measured on 2026-12-06 and are reproducible with the commands in the entry README.

## Name

Replay Receipt

## Tagline (elevator pitch)

A recorded 3D bout is a plain file of positions. This page recomputes its 64-bit receipt in
your browser, and an agent explains exactly what that receipt proves — and what it does not.

## Live site

<https://maximkone.github.io/replay-receipt/>

## Repository

<https://github.com/maximkone/replay-receipt>

## About the project

### The problem

Every esports platform, tournament operator and league publishes a claim: "our server says
you won". A spectator has no way to check it. The bout is a video, the result is a row in
someone's database, and the only proof on offer is that the publisher says so.

A deterministic replay changes that: the bout is already a plain data file, one line per
sample, and the engine that recorded it prints a 64-bit receipt over those bytes. Anyone
holding the file can recompute the receipt. The missing piece is a page that does it, and an
agent that can explain the answer in words.

### What it does

The page ships two recorded two-fighter bouts. For the one on screen it prints the seed, the
tick count, the sample count, the canonical byte count and the FNV-1a 64 receipt. **Verify**
recomputes the receipt from the bytes in the visitor's browser. **Edit one position by 2 mm**
moves a single sample 2 millimetres and the receipt is refused, with both numbers printed:
what was recorded, and what this tape hashes to now. **Restore** puts the recording back, and
**Play** draws the bout one frame per recorded tick.

The assistant is an agent network running in the same page. It reads the page state through
the same six registered site actions the buttons call, so the two can never disagree: ask
"what does the receipt actually prove?" and the front agent delegates to an auditor agent;
ask it to break the recording and it calls the same tamper action the button calls. Ask who
won and it says plainly that this page records positions only, and offers the receipt or the
replay instead.

### Technological implementation (criterion 1)

* **Conforms to the Open Agentic Web MVP profile 0.3.** The site publishes `agent-manifest.json`
  (network name, front agent, resolved network location, router metadata, peer policy, action
  module, theme), the resolved network `replay_arena.network.json`, `links.json` (the
  peer-link map), the reference browser runtime, and the discovery files under `.well-known/`.
  Every public file is served with `access-control-allow-origin: *` from GitHub Pages, so
  another agentic site can fetch this one's network and load it in its own browser.
* **A two-agent network.** The front agent (`replay_arena_assistant`) delegates the "what does
  this receipt prove" question to `receipt_auditor`, which answers only from the page's own
  values and is instructed to state the limit of the proof. Both are data-only HOCON, built
  into the resolved JSON by the organizers' own `build_network.mjs`.
* **Six registered site actions, typed.** `get_receipt_state`, `verify_receipt`,
  `select_recording`, `tamper_recording`, `restore_recording`, `replay_recording` — each with a
  JSON Schema, an effect class and, for the writes, `reversible: true` so the runtime knows no
  confirmation dialog is needed. The agent and the page share one object (`App.page`), so a
  tool call and a button press are the same code path.
* **Pluggable inference.** BYOK only: the visitor brings a router URL, model and key in the
  runtime's settings, and no key ships with the site. Nothing is spent on the visitor's behalf.
* **One canonical form, two implementations.** `receipt.js` is dependency-free browser code;
  the engine that recorded the bouts prints the same FNV-1a 64 over the same canonical text.
  The page and the engine agree on the frozen receipt `58c85c81164315da` for 120 samples and
  4,342 canonical bytes.
* **Tests: 21/21 pass** (`node --test tests/*.test.mjs`). They include the published FNV-1a 64
  vectors, both frozen receipts, a 2 mm edit refused, a 1 nm float twitch accepted, a
  re-ordered tape accepted (order is not part of the receipt), and the skill's own harness,
  which boots the real runtime with a scripted model, proves the front agent is offered
  `website_get_receipt_state`, calls it and receives `succeeded`, and that each model call
  sends 6,749 characters of system prompt and 3,722 of tool definitions (10,471 of the 16,000
  character budget).

### Design (criterion 2)

One page, three cards, no dead ends. The receipt card is the whole product in five lines; the
recording card draws the bout; the assistant card is where the agent lives, with its settings
folded away. The refused state is the demo, so it is designed, not an error: the page prints
"Refused", the recorded receipt and the computed one, side by side. Focus handling is built
for keyboard users (the confirmation dialog starts on its heading, and a consent card takes
focus and gives it back to the chat). The page is deliberately honest on screen about the
limit of the proof, because a receipt that oversells itself is worse than no receipt.

### Potential impact (criterion 3)

Any league, tournament operator, speedrun board or simulation studio that publishes a
deterministic recording has the same problem, and the same fix: publish the tape and a receipt
anyone can recompute, then let an agent answer questions about it. The verifier is ~120 lines
with no dependencies and the canonical form is documented in the repository, so another
project can adopt the format without adopting this page. The engine behind the bouts
(engine2040) already prints the same function on its own receipt files, which is why the two
numbers are comparable.

### Quality of the idea (criterion 4)

The non-obvious move is the split of labour: the browser recomputes the proof, and the agent
explains the boundary of the proof. Receipts are usually presented as "trust this"; here the
assistant is instructed to say what FNV-1a 64 detects and what it cannot prove — it is not a
signature, it does not say who recorded the bout. That honesty is the product: an audit you
can have a conversation with, that refuses to overclaim.

## Built with

HTML, CSS, JavaScript modules, Canvas 2D, the nsDeploy reference browser runtime, Neuro SAN
HOCON, JSON Schema, Node's test runner, GitHub Pages, Rust (engine2040, the engine that
recorded the bouts and prints the same receipt).

## Try it out

* Site: <https://maximkone.github.io/replay-receipt/>
* Source: <https://github.com/maximkone/replay-receipt>
* Video: <https://youtu.be/2T-EfndJsN4>
* The assistant needs your own model key (AI model settings on the page). The receipt, the
  edit, the restore and the replay work without one.

## Otari

No Otari account or credits were used. The router field defaults to Otari's OpenAI-compatible
endpoint, and any OpenAI-compatible router works with the visitor's own key.

## Notes for judges

* `GET /agent-manifest.json` — the network, its front agent, the six actions, the peer policy.
* `GET /replay_arena.network.json` — the resolved two-agent graph.
* `GET /links.json` — the peer-link map (empty: this network calls no peer).
* `GET /.well-known/nsdeploy.json` — discovery metadata.
* `GET /runtime/index.js` — the browser runtime.
* The receipt is frozen by test: `58c85c81164315da` for `caesarea-dusk`, `08cf2a7e16d83abf`
  for `aquila-yard`.
