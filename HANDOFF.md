# Handoff: Space Tactical Simulator 1.1.0

The game is built; the combat screen plan (`docs/COMBAT-UI-PLAN.md`) and the projectile constructor plan (`docs/PROJECTILE-PLAN.md`, step 21) are finished (notes in `NEXT-STEP.md`). AI role tooling is open (`docs/ai/HANDOFF-ROLES.md`). Hangar and craft carrying (`docs/HANGAR-PLAN.md`, D81) is finished. Projectile group settings are in (`docs/GROUP-SETTINGS.md`: choices to check, fixed numbers still not exposed; the 3D look is unchecked). **Wait for the owner to name the next task.**

## Read
- `docs/ai/AI.md`: **the dedicated document for craft behaviour (the AI).** Highest authority on behaviour. Read it before any work on roles or behaviour; for a new role also `docs/ai/NEW-ROLE.md`. Current AI work: `docs/ai/HANDOFF-ROLES.md`.
- `docs/documentation.md`: the game design spec, for everything except behaviour. Where code and spec differ, report it.
- `docs/HANGAR-PLAN.md`: the hangar plan, the choices of each step for the owner to check, and where the code is (section 5).
- `docs/ed/DECISIONS.md`: owner rules, known quirks (B) and open questions (C).
- `docs/TESTING.md`: test rules agreed with the owner.
- `docs/ed/ACTIONS.md`, `ROLE-BUILDER.md`, `BALANCE-NOTES.md`, `ENERGY-BUDGET.md`, `COMBAT-ADVANCED.md` (on hold): as needed.

## Check your work
When to run tests (owner's instruction):
* While working, run only the test groups related to the change. Filter by group name (any part, case ignored): `npm test -- "team up" supply`.
* Run the full `npm test` once, before delivery. Don't rerun it if no code has changed since.
* Run the browser check only when screens, styles or drawing code change, or when the owner asks.
* For documentation-only changes, run nothing.

The commands:

    npm run roles   # after changing sts/roles/
    npm run projectiles   # after changing sts/projectiles/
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

The simulation:
- One tick: expire markers and old shots; per craft energy, converters, power switches, actions, task deadlines and cancel rules, then movement; then shields, projectiles, bloom and weapons; then role changes and thinking; after the tick the hangar cycles (`sim/hangar.js`). Craft aboard (`world.aboard`) run only `sim.aboardSteps`: energy, power switching and orders; their cooldowns and shields run too. With `createWorld(..., { autonomy: false })` craft do not think.
- Never let the order of drawing random numbers depend on object insertion order: use arrays in craft order.
- Add every new event name to `sim.events` in `world.js` (unknown names throw) and, if worth logging, to `sim.logLine` in `observe.js`.
- Code in `js/sim/mind/` has no numeric literals other than 0, 1 and -1 (end a mathematical constant's line with `// math`).

Things that are easy to get wrong:
- A craft in a hangar is in `world.aboard`, not `world.crafts`, and still in `world.byId`. Code that must cover every craft walks both. Only `store()` and `release()` move craft between them.
- A scenario brings its own map (`battle.map`, `world.map`) and custom hulls (`hullDef` on the craft). Neither is in `STS.data`. For a craft in the world, read `c.hullDef`, never `STS.data.hulls[c.hull]`.
- The file reader rebuilds `config` as `{ role }`. A new config key, such as `roleConst`, is lost on load until the loadout and scenario readers keep it.
- The two buttons named "Load ship JSON" take different files: on the Ship loadout tab a `ship` file (model only), on the Scenario tab a `loadout` file.
- Damage rays (orange and bloom blue) and the thrown pieces of a blast are scaled by the effect K (`view.kappa.power`, `ref`, `min`, `max`) every frame. A ray's size at K = 1 is `view.destruction.damageRay`, the same on every hull; a thrown piece's follows its blast.
- `explosionScaling` has no upper limit: `RANGES` max is only the slider end for keys in `OPEN_MAX` (`data/balance.js`).
- The page scale is frozen (`js/core/app.js`): Ctrl / Cmd + wheel or + - 0, and pinch zoom, never reach a screen.
- On small screens (`ui/combat.js`, `layout()`) the console's three views are moved into the inspector, which is the sheet; the media queries there are the only definition of "small", and CSS uses the classes `is-phone` and `is-side`.
- The craft console lies over the bottom of the map. Do not let it resize the 3D canvas: that changes the camera's zoom.
- Weapon groups can hold several weapons (`weaponGroups` on a scenario ship, D4); use `group.devices`, not one weapon per group.
- Group colours are the `[data-stripe]` rules in `main.css`, chosen with `STS.ui.groupStripe(number)`.
- Launch Demo plays `js/data/demo-scenario.js`.
- Weapon panel: one card per weapon or converter, in group order; stats in its tooltip; pointing at a card draws a red line to its target.

## Projectiles
- Data: `js/data/projectile-format.js` (effect types, limits, the check), `projectile-library.js` (standard files and browser storage), standard ones in `sts/projectiles/`.
- Drawing: `js/view/phaseFx.js` plays the phases; `view/effects.js` in battle, `view/projectileStage.js` in the preview.
- Constructor: `js/ui/constructorProjectiles.js` and `constructorPhases.js`. A new setting in the format appears in the editor by itself.
- Looks reference: `docs/reference/scaling_arena_.html` (Scaling Arena), for projectiles.

## Shaders
- The battle compiles its shaders while it loads (`js/view/warmUp.js`, `bf.warmUp()`), and again after a lost context. A new kind of effect needs a place in the warm-up's made-up fight (a new projectile effect type gets one by itself), or it compiles mid-battle.
- Shader error checks are off. Add `?shadercheck` before the `#` in the address to see shader errors while working on one.

## Visual reference
`docs/reference/scaling_arena_.html` governs looks only. It is newer than v12, which the code comments name as the source of earlier ports. It has over 10,000 lines and no file map: search for the part you need. Never edit it.
**Authority:** it beats the spec on visuals only. It has **no authority over simulation**: do not copy its weapon stats, hit rolls, speeds, ranges or timings (it lets damaged ships keep moving and hides a blooming hull at 12 s; our rules do neither).

## Open
- Three checks in "Decision explanations" of `tools/browser-check.py` fail now and then (`NEXT-STEP.md`, step 27).
- Hangars: only the player orders them (debug mode). Step 23's trail reset has not been looked at with the real renderer.
- Supply close-in (D73) does little in mixed battles: the enemy clearance (1.6 x range) usually holds it, and a Delivery without an active mission never does it. Both are waiting for the owner.
- Detachment: Movement fire (D74) is limited to enemies in whose range the craft already is.
- Code-decided places in roles are known issues (`docs/ai/PROCEDURE.md`, D75).
Questions for the owner are in `DECISIONS.md` section C. Also:
- The projectile preview has no quality reduction, and shows no `hole` effect (its target is always intact).
- `sts/js/data/projectile-legacy.js` is used only by the tests and could be removed.
- ipSe, ipC and `STS.rules.energySheet` leave the charge out, and the C1 Large Cannon now has one; `BALANCE-NOTES.md` predates it.
- Deploy does not regenerate the bundled projectiles (A10): `.github/workflows/pages.yml` was never in the archive. `npm test` fails on a stale file.
- A white strip over the top of the map has been seen now and then in headless Chromium; the cause is not known.
- The combat header's buttons are lower than the combat plan's 44 px on touch: 41 px (36 px held sideways).
- Small screens: a highlighted target under the sheet cannot be seen (the line lies behind the sheet, which is above it),
  and the pinned tooltip of a tapped weapon card or part can cover the sheet's tabs and part of the map.
- Placed objects and the damage and push of timed effects have no rules in a battle.
- Frame times on a real GPU or phone are unmeasured. There is no license file.
- Roles saved on the Roles tab are lost on reload. Those in `sts/roles/` load with the game (`npm run roles`).
- The ally cluster breakdown behind the supply need factor is recorded in the trace but not shown.
- A weapon that keeps its target does not aim again after a shot (spec 8.2). It still does after an attack task's deadline: the ending
  task releases the weapon, even if the same target is then chosen again. Balance figures in `BALANCE-NOTES.md` predate this fix.

## How to deliver
The complete project as one archive with the same layout, the list of changed files, how to test, test results as set out under "Check your work", updated docs. Then stop.
