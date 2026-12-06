# Replay Receipt — Open Agentic Web Challenge entry

A recorded two-fighter 3D bout is a plain data file. This page computes its 64-bit receipt in
the visitor's browser, lets an assistant explain exactly what that receipt proves and does not,
and can edit one position by two millimetres so the receipt is visibly refused.

| | |
| --- | --- |
| Contest | [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/), Cognizant with Cognizant AI Lab, MIT NANDA, Mozilla Otari and AWS |
| Prize | $10,000: $5,000 / $3,000 / $2,000 plus Otari credits and swag; one employee prize |
| Deadline | **2027-01-11 08:00 PT** (16:00 UTC); judging to 2027-01-18; winners about 2027-01-19 |
| Field | 3,747 participants (read 2026-12-06) |
| Live site | <https://maximkone.github.io/replay-receipt/> |
| Public repo | <https://github.com/maximkone/replay-receipt> |
| Devpost entry | <https://devpost.com/software/replay-receipt> — **SUBMITTED 2026-12-06** |
| Demo video | <https://youtu.be/2T-EfndJsN4> (102 s, public, 1280x720) |
| Submission text | `devpost.md` (paste-ready, one artefact per judging criterion) |
| Browser log | `browser-log.md` (every Devpost page, what it asked, what was done) |

## Rules digest (fetched 2026-12-06, rung 2: plain fetch of `/` and `/rules`)

- **Eligibility**: individuals at legal age of majority; not a sponsor/partner employee, not in
  an excluded country. Israel is not excluded. Owner facts: `owner/eligibility.md`.
- **Stage One is pass/fail**: the project must be a conforming open agentic website per
  <https://github.com/cognizant-ai-labs/agentic-web> (MVP profile 0.3).
- **Stage Two, four equally weighted criteria**: Technological Implementation, Design, Potential
  Impact, Quality of the Idea. Tie-break in that order.
- **Required submission**: public site URL; a public `.json` network description; a browser
  runtime; an interface for users or agents; optional LLM/key settings; a text description; a
  demo video **under two minutes**, on **public YouTube**, showing the project running in a
  browser and **the entrant explaining it (not AI generated)**; one or more screenshots.
- If Otari is used: the Otari account email plus one sentence on a problem faced. This entry
  uses no Otari account or credits; BYOK only.
- Existing projects must have been significantly updated during the submission period
  (2026-11-11 to 2027-01-11); this entry was built for this challenge.

## What wins

| criterion | the artefact that answers it |
| --- | --- |
| Technological Implementation | the spec files served live (`agent-manifest.json`, `replay_arena.network.json`, `links.json`, `.well-known/`, `runtime/`), a two-agent graph built by the organizers' `build_network.mjs`, six typed site actions with effect and reversibility, CORS on every public file, 21/21 tests including the scripted-model harness |
| Design | one page, three cards; buttons and agent share one page object so they cannot disagree; a designed refusal state that prints both hashes; keyboard focus handled in the dialog and the consent card |
| Potential Impact | any league or tournament operator publishing "our server says you won"; a dependency-free verifier and a documented canonical form another project can adopt |
| Quality of the Idea | the browser recomputes the proof and the agent explains the limit of the proof: FNV-1a 64 detects an edit, it is not a signature |

## Baseline number (measured 2026-12-06)

- `node --test tests/receipt.test.mjs tests/actions.test.mjs tests/agentified.test.mjs` →
  **21/21 pass, 0 fail** (1.7 s). Frozen receipts: `caesarea-dusk` `58c85c81164315da` (120
  samples, 4,342 canonical bytes), `aquila-yard` `08cf2a7e16d83abf`. A 2 mm edit is refused; a
  1 nm float twitch is accepted; a re-ordered tape hashes the same.
- The scripted-model harness boots the real runtime and proves the front agent is offered
  `website_get_receipt_state`, calls it, and gets `succeeded`; each model call sends 6,749
  characters of system prompt and 3,722 of tool definitions (10,471 of 16,000).
- **On the published site** (CDP, real Chrome, 2026-12-06): the page prints
  `58c85c81164315da` for 120 samples and 4,342 canonical bytes, the agent runtime mounts
  (`#agent-app` chat slot present, status "Assistant needs your AI provider key"), and
  `agent-manifest.json`, `replay_arena.network.json`, `links.json`, `.well-known/nsdeploy.json`
  and `runtime/index.js` all answer 200 with `access-control-allow-origin: *`.
- `build_network.mjs --check` → every published network file is up to date.

## Files

| file | job |
| --- | --- |
| `index.html` | the page: receipt card, canvas, assistant section |
| `receipt.js` | the verifier: canonical tape text, FNV-1a 64, `verifyTape`, `movingTicks`; no DOM |
| `bouts.mjs` | two recordings generated from a seed, with the receipt each printed |
| `app.js` | the page object the buttons and the agent both call |
| `site-actions.js` | six `website_*` actions registered with the runtime |
| `agent-manifest.json` | brand, network list, BYOK router, actions, deployment facts |
| `replay_arena.hocon` | the agent network's source; `replay_arena.network.json` is built from it |
| `links.json` | the peer-link map (empty: this network calls no peer) |
| `.nojekyll` | so the static host serves `.well-known/` |
| `serve.mjs` | a dependency-free static server with CORS, for a local run |
| `.well-known/`, `bridge/`, `agent-mcp.json` | built by `build_network.mjs`; do not hand-edit |
| `runtime/` | the skill's browser runtime, copied unchanged (35 files) |
| `devpost.md` | the submission text, one artefact per criterion |
| `media/` | the screenshots submitted on Devpost |
| `tests/` | `receipt.test.mjs`, `actions.test.mjs`, `agentified.test.mjs` (the skill's harness) |

## Run it

```sh
node serve.mjs --port 8099          # then open http://127.0.0.1:8099/
node --test tests/receipt.test.mjs tests/actions.test.mjs tests/agentified.test.mjs
```

The organizers' own scripts still build and serve the same folder; clone
`https://github.com/cognizant-ai-labs/agentic-web` and use
`skills/agentify-website/scripts/build_network.mjs replay_arena.hocon --manifest agent-manifest.json`
(`--check` to verify the published files).

The page works on its own (verify, edit, restore, replay). The assistant needs a model key the
visitor supplies in AI model settings; the default router is Otari's OpenAI-compatible endpoint
and no key is in this repository.

## Publishing

The site is a static bundle: the repository root is the published root, GitHub Pages serves it,
and `.nojekyll` keeps `.well-known/` published. Pages sends
`access-control-allow-origin: *` on every file, which is what the spec requires of a public
agent artifact another site may fetch.

## Rung per page (fetch-first ladder)

| page | rung | how |
| --- | --- | --- |
| `cognizant-agenticweb.devpost.com/` | 2 | plain fetch, schema.org JSON-LD + HTML |
| `/rules` | 2 | plain fetch of the rules page |
| `github.com/cognizant-ai-labs/agentic-web` | 1 | `git clone --depth 1` (build and serve scripts) |
| the upstream spec `worldwide_agentic_web_mvp_spec.md` (under its `docs/`) | 2 | raw.githubusercontent fetch |
| the published site, the runtime boot, the JSON files | 3 | signed-in fleet Chrome over CDP (one tab) |
| Devpost submit form | 4 | clicks: the form has no API |

## Open

- The video's spoken narration is the entrant's own step: the rules require the entrant to
  explain the project and forbid an AI-generated explanation. The uploaded video
  (<https://youtu.be/2T-EfndJsN4>, 102 s, public) is real browser footage of the published page
  with the walkthrough's words as captions. A re-record with the owner's voice is the one
  remaining improvement, and Devpost allows editing the entry until the deadline.

## The demo video

`target/tmp/oaweb-demo.mp4` (not committed: 3.1 MB) is built from 1,240 real frames of the
published page, captured over CDP in a headless Chrome of its own, at 1280x720 and 30 fps.
Steps: the receipt, Verify, a 2 mm edit, the refusal with both hashes, Restore, Play, the
assistant section, `agent-manifest.json` and `replay_arena.network.json` fetched live with their
status and CORS header on screen.
