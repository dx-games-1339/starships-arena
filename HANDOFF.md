# Handoff: Space Tactical Simulator 1.1.0

The 16-step plan (`docs/PLAN.md`) and the energy and decision plan (`docs/ed/`) are finished; S49 was the last step. S41 and S42 were skipped by the owner. **Do not restart or re-plan. Wait for the owner to name the next task.**

## Read
- `docs/documentation.md`: the spec, revision 13. Source of truth for rules. Where code and spec differ, report it.
- `docs/ed/DECISIONS.md`: owner rules, quirk status (B) and open questions (C).
- `docs/ed/PLAN.md`, "Test rules": agreed with the owner.
- `docs/ed/PROGRESS.md`: one row per step, with carry-over notes.
- `docs/ed/BALANCE-NOTES.md`, `ACTIONS.md`, `ROLE-BUILDER.md`: as needed.
- `docs/HANDOFF-history.md`: the earlier handoff, with step-era notes. Partly out of date.

## Check your work
    npm test
    node tools/balance.js random --matches 20
    python3 tools/browser-check.py --three <node_modules/three>    # npm install three@0.128.0

## Code
- One global namespace `STS`. Every file starts with `const STS = root.STS = root.STS || {}` (inside an IIFE) and adds to it. Scripts load in order from `sts/index.html`; **new files must be added there, and to `tests.html` if tests need them, and to the Node guard at the top of `js/tests/tests.js`**. The load order is in `sts/index.html`. When editing it, never drop the `main.js` tag.
- Folders: `js/core` (namespace, router), `js/data` (frozen data), `js/sim` (pure simulation, no DOM, no three.js), `js/view` (three.js and view data), `js/ui` (screens), `js/tests`.
- Simulation functions are pure and take rolls as arguments (reproducible). **No `Math.random`, no `Date`, no DOM in `js/sim`** (a test stubs both to throw during a run). All randomness comes from `world.random()`. Data changes go in `js/data/catalog.js` or `js/data/maps.js`, never inside rules.
- Screens: `STS.registerScreen(name, { title, className, mount(el, params), unmount?() })`. Hash routes: `#/menu`, `#/match`, `#/lobby`, `#/deploy`, `#/combat`, `#/battlefield[/<mapId>]`, `#/coming/<key>`. Build DOM with `STS.ui.h(tag, attrs, ...children)`; innerHTML only for static trusted markup. Use `STS.navigate('/path')`.
- Styles live in `css/main.css` (variables `--bg --panel --line --line-hi --ink --dim --hot --blue`; buttons `.btn`, `.btn-primary`, `.btn-link`, `.btn-sm`; `.sr-only`). Keep the dark, amber look. Keyboard focus must stay visible; respect `prefers-reduced-motion`; responsive down to phones. Buttons that cannot act use `aria-disabled` plus a visible reason (see `act()` in `js/ui/lobby.js` and `js/ui/deploy.js`).
- `sts/js/data/decisions.js` is edited by hand.
- New tunable data must stay inside the Game Balance sections or be added to `SECTIONS` (`data/balance.js`).
- A new script goes in `sts/index.html`, in `tools/load.js` if the simulation needs it, and in `tests.html` if tests need it.
- A new animation loop uses `STS.createFrameGate()` with `STS.settings.get('maxFps')`; a new debug panel checks `get('debug')`.

Things that are easy to get wrong:
- A scenario brings its own map (`battle.map`, `world.map`) and custom hulls (`hullDef` on the craft). Neither is in `STS.data`. For a craft in the world, read `c.hullDef`, never `STS.data.hulls[c.hull]`.
- The file reader rebuilds `config` as `{ role }`. A new config key, such as `roleConst`, is lost on load until the loadout and scenario readers keep it.
- The two buttons named "Load ship JSON" take different files: on the Ship loadout tab a `ship` file (model only), on the Scenario tab a `loadout` file.

## Visual reference
`docs/reference/scaling_arena_v12.html` governs looks only. Read its first 92 lines (a file map), then only the range you need. Never edit it.
**Authority:** it beats the GDD and the older `docs/demo/index.html` on visuals only. It has **no authority over simulation**: do not copy its weapon stats, hit rolls, speeds, ranges or timings (the reference lets damaged ships keep moving and hides a blooming hull at 12 s; our rules do neither, see `docs/PLAN.md` "Decisions made in step 8b").

## Open
The list for the owner is `DECISIONS.md` section C. Also: placed objects and the damage and push of timed effects have no rules in a battle; frame times on a real GPU or phone are unmeasured; there is no license file.

## How to deliver
The complete project as one archive with the same layout, the list of changed files, how to test, a test run and browser check, updated docs. Then stop.
