# S01 — Bootstrap: plan, reference and tools inside the game, test helpers
**Phase 0 Setup · Needs:** nothing · **Size:** about 120 lines + 8 tests

## Goal
Make the game repository self-contained for the rest of the work: the plan, the demo, the spec and the tools live in it, and new tests have a home.

## Read
`HANDOFF.md` sections "Code conventions" (once), the end of `sts/js/tests/tests.js` (last 30 lines and the three Node tests at lines ~2432 to 2438 that list scripts), `tools/test.js`, `tools/load.js`. Nothing else.

## Do
1. Unzip the game archive from the uploads folder to a working directory (`/home/claude/game`). If a plan archive is attached, unzip it next to it.
2. Copy into the game: plan files `README.md PLAN.md DECISIONS.md ROLE-NEEDS.md steps/` to `docs/ed/`; `reference/*` to `docs/reference/` (the demo, the spec, `DEMO-INDEX.md`, `demo-data.json`; the game already has `docs/reference/scaling_arena_v12.html`, keep it); every file of `tools/` to `tools/`.
3. Create `sts/js/tests/ed-tests.js` (IIFE, `STS` namespace, loaded after `tests.js`). Structure: a `groups` array of `h => {...}` functions and a marker comment line `// ---- ED GROUPS END (append new steps above this line) ----`; at the end it sets `STS.tests.extra = (STS.tests.extra || []).concat(groups.map(fn => h => fn(Object.assign({ ED }, h))))`. `h` is what `run()` passes: `{ g, t, near, eq, record }`.
4. Helper object `ED` (exposed as `STS.tests.ed`):
   * `battle(specs, mapId)` and `world(specs, opts)`: like the `B10` / `W10` helpers of `tests.js` (they are private to `run()`), spec = `{ id, team, x, y, hull?, eq?, role?, cfg? }`, default config = the classic idle config until S10 removes it, `config.role = spec.role`, `opts = { seed, map, autonomy }` passed on to `createWorld`.
   * `run(world, seconds)`: steps `seconds / 0.1` ticks, drains the events and returns them; `ofType(events, type)`.
   * `oracle()`: Node only; returns `require('../../../tools/demo-oracle.js').load('<repo>/docs/reference/decisions-demo.html')` or `null` when `require` or the file is missing. Cache it.
5. In `tests.js` `run()`: right before `return results.slice();` add `for (const f of (STS.tests.extra || [])) f({ g, t, near, eq, record });`. Add `js/tests/ed-tests.js` to: the exception list of the "every script of the game is loaded by index.html" test, the `need` list of the "tests.html loads every module" test, `tests.html` (after `tests.js`), `tools/test.js` (require it after `tests.js`), and the node command in `HANDOFF.md`.
6. Add a Node test (in `ed-tests.js`): every `js/sim/*.js` and `js/data/*.js` file that `index.html` loads is also named in `tools/load.js` (so the headless tools never miss a new file). The test WILL find a gap: `js/sim/demo.js` (missing since step 11) and `js/sim/blueprint.js` (Constructor, added after step 16) are loaded by `index.html` but not by `tools/load.js`. Add both to `load.js` (they are pure and load fine headless; blueprint before demo is irrelevant). Do not weaken the test.
7. Tests for this step (group `ED S01 bootstrap`): `ED.world` builds a world with 2 craft; `ED.run` advances the tick count; the extra registry runs; (Node) the oracle loads and `O.ROLES` has 8 roles; (Node) `docs/ed/steps` holds 52 files; (Node) `docs/reference/decisions-demo.html` exists.
8. Add one paragraph to `HANDOFF.md` right under the title: "Energy and decision systems: a 52-step plan is in `docs/ed/README.md`; progress is in `docs/ed/PROGRESS.md`."

## Done when
`npm test` shows 655 + new tests, 0 failed.

## Close
`node tools/ed-closeout.js S01 "plan, reference and tools in the repo; ED test helpers" "ED helpers: STS.tests.ed {battle, world, run, ofType, oracle}; add new test groups above the ED GROUPS END marker; new sim files go in index.html, tests.html, tools/load.js and the Node guard"`
