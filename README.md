# Replay Receipt — Open Agentic Web Challenge entry

A recorded two-fighter 3D bout is a plain data file. This page computes its 64-bit receipt in
the visitor's browser, lets an assistant explain exactly what that receipt proves and does
not, and can edit one position by two millimetres so the receipt is visibly refused.

Devpost: <https://cognizant-agenticweb.devpost.com/> · rules fetched 2026-12-03 ·
deadline **2027-01-11 08:00 PT** · one of three prizes ($5k / $3k / $2k + Otari credits)
over 2,999 participants.

## What the site is

| file | job |
| --- | --- |
| `index.html` | the page: receipt card, canvas, assistant section |
| `receipt.js` | the verifier: canonical tape text, FNV-1a 64, `verifyTape`, `movingTicks`; no DOM |
| `bouts.mjs` | two recordings generated from a seed, with the receipt each printed |
| `app.js` | the page object the buttons and the agent both call |
| `site-actions.js` | six `website_*` actions registered with the runtime |
| `agent-manifest.json` | brand, network list, BYOK router, actions, deployment facts |
| `replay_arena.hocon` | the agent network's source; `replay_arena.network.json` is built from it |
| `.well-known/`, `bridge/`, `agent-mcp.json` | built by `build_network.mjs`; do not hand-edit |
| `runtime/` | the skill's browser runtime, copied unchanged (35 files) |
| `tests/` | `receipt.test.mjs` (the hash and the tape), `actions.test.mjs` (the six tools and the built files) |

## Run it

The build and serve scripts are the organizers' own, from
`https://github.com/cognizant-ai-labs/agentic-web`. Clone it once outside this entry (the clone
used here was `target/tmp/agentic-web`, deleted after the build so the scratch sweep stays
empty):

```sh
git clone --depth 1 https://github.com/cognizant-ai-labs/agentic-web <agentic-web>
```

```sh
# from this folder; the skill's server sends CORS on the public files
node <agentic-web>/skills/agentify-website/scripts/serve_site.mjs . --host 127.0.0.1 --port 8099
```

Open `http://127.0.0.1:8099/`. The page works on its own (verify, edit, restore, replay). The
assistant section needs an LLM key the visitor supplies; the default router is hosted Otari
(`alibaba/qwen3.8-flash`) and no key is in this repository.

Build and check the published files after editing `replay_arena.hocon` or the manifest:

```sh
node <agentic-web>/skills/agentify-website/scripts/build_network.mjs replay_arena.hocon --manifest agent-manifest.json
node <agentic-web>/skills/agentify-website/scripts/build_network.mjs replay_arena.hocon --manifest agent-manifest.json --check
```

## Proven (2026-12-03)

- `node --test tests/receipt.test.mjs tests/actions.test.mjs tests/agentified.test.mjs` →
  **21/21 pass**. That includes the published FNV-1a 64 vectors, the two frozen receipts
  (`caesarea-dusk` `58c85c81164315da`, `aquila-yard` `08cf2a7e16d83abf`), a 2 mm edit refused,
  a 1 nm float twitch accepted, a re-ordered tape accepted, and every manifest tool registered
  with an effect.
- `tests/agentified.test.mjs` is the skill's own harness, adapted: it boots the real runtime
  with the real page code and a scripted model (no LLM call). It proves the front agent is
  offered `website_get_receipt_state`, calls it, and receives a `succeeded` receipt back; that
  `website_tamper_recording` changes the page state and moves the receipt hash while an
  argument it does not take is refused; that the network validates and keeps the skill's
  grounding sentences; and that each model call sends **6,749 characters of system prompt and
  3,709 of tool definitions** (10,458 of the 16,000 budget).
- `build_network.mjs --check` → all six published files up to date.
- Served on `127.0.0.1:8099`: `/`, `/agent-manifest.json`, `/replay_arena.network.json`,
  `/.well-known/nsdeploy-agent.json` and `/bridge/action-bridge.html` all answer 200, and the
  public files carry `access-control-allow-origin: *`, so another agent site can call this one.

## Not done yet — the owner's or a browser session's steps

- **Hosting**: the rules require a public URL. Nothing here is deployed.
- **The video** (under two minutes, YouTube) and the screenshots: not recorded.
- **A live provider**: the harness drives the real loop with a scripted model, so no LLM was
  called; a browser session with a key should still ask the six sample queries in
  `agent-manifest.json` before submission to see the two dialog-free writes and the CRUSE card.

## Why this is a real product, not a demo of a hash

Any esports platform, tournament operator or league that publishes "our server says you won"
has the same problem: a spectator cannot check the claim. A recorded bout plus a receipt the
spectator can recompute turns that into a file anyone can audit, and an agent that can read,
verify and replay it makes the audit conversational. The page is deliberately honest about the
limit: FNV-1a 64 detects an edited tape, it does not prove who recorded it; a signature over
the same canonical bytes is the next step, and the canonical form is the part that has to be
stable first.
