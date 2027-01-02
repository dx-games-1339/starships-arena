# Next: nothing is planned. docs/HANGAR-PLAN.md is finished (step 27). docs/PROJECTILE-PLAN.md is finished (step 21).

docs/COMBAT-UI-PLAN.md is finished.

## Done
Step 1
- `sim.holdReason(c, w, def, odds)`: 'range', 'orderRange', 'chance', 'energy' or null.
- `weapon.aimTotal`: full length of the current aim; meaningful only while `state === 'aiming'`.

Step 2
- `sts/js/sim/combat-view.js`: `sim.combatView.vitals(world, c)` and `.components(world, c)`; shapes are in the file header.
- `energy.use` and `secondsToEmpty` count upkeep only, not shot energy. Owner's decision: in step 6 label the net rate
  and time to empty "without firing"; do not estimate firing drain.
- `components` also returns used and total slots per zone, for the empty outlines of step 7.

Step 3 (1385 tests, 0 failed)
- `.weaponRows(world, c)` and `.orderGroups(world, c)`, converters included; shapes are in the file header.
- For steps 8 to 10: a group has no letter (assign by position). `source` is `{ manual, tasks }`, because one box can hold
  orders from several tasks and manual ones. A group's `effectiveDistance` is null when weapon types differ; read it per member.
- For step 9: besides the plan's phases there is 'ready' (aim done, nothing holds it, not yet fired). A damaged or
  destroyed craft's devices are 'lost' (label from `vitals.hull.condition`).

Files changed by step 3: `sts/js/sim/combat-view.js`, `sts/js/tests/tests.js`, `NEXT-STEP.md`.

Step 4 (1385 tests, 0 failed)
- Layout: `.combat-body` holds `.combat-main` (map over `.dock`) and the 380 px `.obs` panel.
- Panel: craft picker, Follow and chosen marker stay above the Decision and Log tabs.
- Dock: `.dock-body` (`#dock-body`) is where steps 6 to 8 go. `syncDock()` in `combat.js` runs when the craft changes.
  It starts collapsed on phones and landscape phones (bottom sheet: step 16).
- Files changed: `sts/js/ui/combat.js`, `sts/js/ui/explain.js`, `sts/css/main.css`, `NEXT-STEP.md`.
- Not yet run: `tools/browser-check.py` and a look at the real 3D view (three.js was not available).

Step 5 (1385 tests, 0 failed)
- `sts/js/ui/tooltip.js`: `STS.ui.tooltip.attach(button, content)` returns `detach()`; `refresh(button)` redraws an open one
  (for live state); `hide()`. Text only, nothing to press inside. Call `detach()` when a trigger is thrown away for good.
- Checked in Chromium (without three.js): mouse, keyboard and emulated touch at 1280x720, 390x844, 844x390 and 320x480.
- Dock has a "Test tooltip" button in debug mode. Remove it, and `.tip-test`, in step 7.
- Files changed: `sts/js/ui/tooltip.js` (new), `sts/js/ui/combat.js`, `sts/index.html`, `sts/css/main.css`, `NEXT-STEP.md`.
- Not yet run: `tools/browser-check.py`, the real 3D view, a real touch device.

Step 6 (1385 tests, 0 failed)
- `sts/js/ui/craftConsole.js`: `STS.ui.createCraftConsole()` returns `{ el, update(world, c) }`; `.vitals` sits in `#dock-body`
  and is updated in place from `inspect()`. It replaces the panel's State, Shield, Energy and Offline lines.
- Gross generation and upkeep are no longer shown, only the net rate.
- Checked in Chromium with three.js at 1280x720, 390x844, 844x390 and 320x480: values equal the model running, paused and offline.
- For step 16: the dock body shows about 86 px on a landscape phone and 70 px at 320x480, so the vitals scroll there.
- Files changed: `sts/js/ui/craftConsole.js` (new), `sts/js/ui/combat.js`, `sts/index.html`, `sts/css/main.css`, `NEXT-STEP.md`.

Step 7 (1385 tests, 0 failed)
- `sts/js/ui/componentGrid.js`: `STS.ui.createComponentGrid()` returns `{ el, update(world, c) }`; `.build` sits in `#dock-body`
  after `.vitals`. The debug "Test tooltip" button and `.tip-test` are gone.
- Checked in Chromium with three.js at 1440x900, 1280x720, 390x844, 844x390 and 320x480: all 10 and 15 parts of two Bastions
  reached by Tab, each with its tooltip; off, switching and lost states.
- `tools/browser-check.py`: 143 passed, 4 failed, the same 4 as on the step 7 starting archive (two "while it switches every
  cell is busy", two "Escape releases it..."). "a click on the target ship still chooses that craft" failed in one of two runs.
- For step 8: the plan's hover link between a weapon tile and its row is still to do, as there are no rows yet. Tiles carry
  `data-part` (the weapon or converter id, the same as `id` in `weaponRows`). The boxes go between `.vitals` and `.build`.
- For step 16: on a landscape phone the dock body still shows little, so the build scrolls there.
- Files changed: `sts/js/ui/componentGrid.js` (new), `sts/js/ui/combat.js`, `sts/index.html`, `sts/css/main.css`, `NEXT-STEP.md`.

Step 8 (1385 tests, 0 failed)
- `sts/js/ui/weaponPanel.js`: `STS.ui.createWeaponPanel({ debug, cancel })` returns `{ el, update(world, c) }`; `.weapons` sits in
  `#dock-body` between `.vitals` and `.build`. `STS.ui.linkParts(container)` does the tile and row hover link.
- Boxes with an order are lettered by position, "No order" has no letter. Debug Cancel is on each manually ordered row.
- The panel's weapon text lines are gone, so state and hit chance are not printed anywhere until step 9.
- Vitals and build columns were narrowed so that all three fit side by side at 1280x720.
- Checked in Chromium without three.js (renderer and overlays stubbed; real screen, simulation and right-click table) at
  1440x900 and 1280x720: regrouping, merging, Cancel; layout only at 390x844 and 844x390.
- Not yet run: `tools/browser-check.py`, the real 3D view, a real touch device, a converter order in the browser.

Step 9 (1385 tests, 0 failed)
- `weaponPanel.js`: each row has a phase word, countdown, hit chance and bar from `weaponRows`. `update(world, c, alpha)` builds
  the rows; `tick(world, c, alpha)` runs every frame from `frame()` in `combat.js`. No view model change.
- Checked in Chromium without three.js (renderer and overlays stubbed): aiming bars advance on every frame at 0.5x and 5x,
  cooling bars at 5x, nothing changes when paused. Holds for chance, order distance and range, and damaged and offline, seen on screen.
- Not yet run: `tools/browser-check.py`, the real 3D view, a real touch device; in the browser: converter rows, the switching,
  off, jumping, ready and no-energy states, the cooling bar at 0.5x.
- For step 16: at 1280x720 the dock shows about two weapon rows before scrolling, and the stats line wraps.

Step 11 (1385 tests, 0 failed), done before step 10
- `overlays.highlight({ from, to } | null)`; `weaponPanel.js` takes `highlight` and has `clear()` and `dispose()`. Rows and box
  headings are now focusable.
- Checked in Chromium with three.js: hover, keyboard focus, emulated touch, deselect, Restart, dock collapse, reduced motion,
  edge marker. `tools/browser-check.py`: 143 passed, 4 failed (the same 4 as noted for step 7).
- Not yet run: a real touch device, a converter target.
- Files changed: `sts/js/ui/overlays.js`, `sts/js/ui/weaponPanel.js`, `sts/js/ui/combat.js`, `sts/css/main.css`, `NEXT-STEP.md`.

Step 12 (1388 tests, 0 failed), done before step 10
- `sts/js/ui/craftBars.js`: `STS.ui.craftBars.state(world, c)` and `.draw(...)`, called from `overlays.draw`. Setting `statusBars`
  (on; in UI effects only, not on the Settings screen). The bars do not depend on the "Overlays" box.
- With bars on, the 3D label drops shield, energy and offline. The numbers beside the bars are amounts (the old label gave energy
  in percent).
- Checked in Chromium with three.js: all camera views, hover, the toggle, 390x844; low, offline and empty states by overriding `vitals`.
- Not yet run: a real GPU or phone, frame time with 20 craft, shield-down seen on its own.
- Close craft can cover each other's bars and labels. (Obsolete: the bars are removed.)
- Files changed: `sts/js/ui/craftBars.js` (new), `sts/js/ui/overlays.js`, `sts/js/ui/combat.js`, `sts/js/core/settings.js`,
  `sts/index.html`, `sts/tests.html`, `sts/js/tests/tests.js`, `docs/documentation.md`, `NEXT-STEP.md`.

Step 13 (1388 tests, 0 failed), complete
- Owner's scope: remove the dark backing behind the arrow texts; the arrows stay as they are. No fading, no out-of-range limit.
- Marker and evaluation texts and the status bar plates are unchanged.
- `tools/browser-check.py`: 140 passed, 7 failed. Six are the same as before this change (141 passed, 6 failed). Two of those
  (popup follows pan and zoom) are because the check starts its drag on the craft console; they passed with the drag on the map.
  The seventh, "a click on the target ship still chooses that craft", also failed now and then at step 7.
- Files changed: `sts/js/ui/overlays.js`, `docs/COMBAT-UI-PLAN.md`, `docs/documentation.md`, `NEXT-STEP.md`.

Browser check fixes (only `tools/browser-check.py` changed; the game is unchanged)
- "a click on the target ship still chooses that craft": a candidate score label could lie over the ship, and clicking a label
  opens its popup. `screen_point` now leaves such points out. Reproduced 1 in 10 with the CPU throttled; after the fix 11 of 11 passed.
- "the popup follows a pan / zoom": the drag now starts and ends on the map, not on the craft console. Both pass.
- Only the sections holding these checks were run. Not fixed: the two "every cell is busy" and two "Escape releases it" failures.

Full test suite (supersedes the failures noted above): `npm test` 1388 tests, 0 failed; `tools/browser-check.py` 147 passed, 0 failed
- Game bug fixed in `sts/js/ui/explain.js`: closing a popup opened with "Show on map" now returns focus to that button.
- Outdated check updated: during a power switch every part cell is busy; the hull row's debug commands stay enabled.

Step 10, complete (owner's decision)
- No range gauge was built and no code changed. No changes to ranges for now.

Owner's fixes after step 13
- Weapon group G3: pink replaced with emerald green.
- Step 12 is deprecated: the status bars, their setting and `ui/craftBars.js` are removed; craft labels show shield, energy and offline again.
- Craft console energy rate reads "Change: ...".
- The blue Reactor Bloom ray fades out over 3 s from consumption.
- Ice asteroids disintegrate when hit, with no contact effect.

Step 14, complete (1392 tests, 0 failed; `tools/browser-check.py` 155 passed, 0 failed)
- `sts/js/ui/roster.js`: `STS.ui.createRoster(...)` returns `{ el, update(world, pickedId), tint(colourOf) }`. `.fleets` lies over
  the map's left side (not a column: the 3D canvas keeps its size). Hidden at widths up to 700 px or heights up to 520 px.
- `overlays.point(id | null)` rings a craft; the new `beside()` option keeps the ring and the group line clear of the roster.
- The check can stop in "Menus on empty space and on the own ship, touch" when the console covers the craft (random start);
  seen once in two full runs, at phone size, where the roster is hidden. Not fixed.
- Not yet run: a real GPU or touch tablet, a battle with 20 craft.
- For step 16: the drawer for phones; the roster and the craft console leave little map in a short window.
- Files changed: `sts/js/ui/roster.js` (new), `sts/js/ui/combat.js`, `sts/js/ui/overlays.js`, `sts/css/main.css`,
  `sts/index.html`, `tools/browser-check.py`, `README.md`, `HANDOFF.md`, `docs/documentation.md`, `docs/COMBAT-UI-PLAN.md`,
  `NEXT-STEP.md`.

Step 15, complete (1394 tests, 0 failed)
- Decision card: goal, task with weapon group, target; "not chosen (n)" folded and remembered until Restart. History rows are
  one line. Queues are headed `G1 · C1 Cannon` and their words no longer break. The log tab was already there (step 4).
- `STS.mind.decisionLine` now returns the parts of a decision and a short `text`; `STS.mind.groupLabel(craft, id)` is new.
- `tools/browser-check.py` as it is stops in "Menus on empty space and on the own ship, mouse": the craft console covers the
  craft (`screen_point` returns null). The starting archive stops at the same place. With a temporary copy that unchecks
  "Display" in that case: 155 passed, 0 failed. Fix in step 17.
- Files changed: `sts/js/sim/mind/describe.js`, `sts/js/ui/combat.js`, `sts/css/main.css`, `sts/js/tests/ed-tests.js`,
  `docs/documentation.md`, `docs/COMBAT-UI-PLAN.md`, `HANDOFF.md`, `NEXT-STEP.md`.

Step 16, complete (1394 tests, 0 failed; `tools/browser-check.py` 155 passed, 0 failed, run in four parts)
- Small screens (up to 700 px wide or 520 px tall): the inspector is a sheet with Vitals, Weapons, Build, Decision, Log; at the
  right side when held sideways. Roster drawer, shorter header, 44 px targets.
- Checked in Chromium with three.js at 390x844, 844x390, 320x568, 1024x768 (touch) and 1280x720: no sideways scroll, sheet 45%,
  text contrast at least 4.5:1 in the page (not the canvas), rotation, keyboard.
- The 155 includes the temporary "Display" workaround from step 15; the script as committed still stops there. Fix in step 17.
- For step 17: add checks for the sheet, drawer, tooltip and group highlight.
- At 320 px wide the header takes three rows and the sheet shows little at once.
- Not yet run: a real phone or touch tablet, a notched screen.
- Files changed: `sts/js/ui/combat.js`, `sts/js/ui/overlays.js`, `sts/js/ui/roster.js` (comment), `sts/css/main.css`,
  `tools/browser-check.py`, `docs/documentation.md`, `docs/COMBAT-UI-PLAN.md`, `HANDOFF.md`, `NEXT-STEP.md`.

Step 17, complete (1394 tests, 0 failed; `tools/browser-check.py` 222 passed, 0 failed, run in five parts)
- New checks: console, tooltip and group highlight at 1280x720; sheet, tabs, drawer and rotation at 390x844 and 844x390.
- Fixed the stop in "Menus on empty space and on the own ship": the check now puts the console and roster away first (desktop).
- No game code changed.
- Found, not fixed (also in `HANDOFF.md`, Open): on a small screen the highlight line to a target under the sheet cannot be
  seen; the pinned tooltip can cover the sheet's tabs.
- Still not run: a real GPU, phone or touch tablet, a notched screen, a battle with 20 craft in the browser.
- Files changed: `tools/browser-check.py`, `README.md`, `HANDOFF.md`, `docs/COMBAT-UI-PLAN.md`, `NEXT-STEP.md`.

Owner's changes after step 17 (1397 tests, 0 failed; `tools/browser-check.py` 230 passed, 0 failed, run in five parts)
- Fleet list starts folded; only the chosen craft has a label; flat ship circles with an opacity setting; four colours per team
  (team 2 is now green, the old amber moved to third place) and trail colours by role.
- Choices made: "Combat or Scout" was read as every non-supply role (Skirmisher and Idle too). Engine glow follows the trail colour.
  Blue's offset2 and secondary reach 100% saturation, so its offset2 is close to its main colour.
- Files changed: `sts/js/data/catalog.js`, `core/settings.js`, `ui/settings.js`, `ui/combat.js`, `ui/roster.js`,
  `view/shipLook.js`, `view/shipFx.js`, `view/battlefield.js`, `view/fxMath.js`, `tests/tests.js`, `tools/browser-check.py`,
  `README.md`, `docs/documentation.md`, `NEXT-STEP.md`.

Owner's changes: circles and status text (1398 tests, 0 failed; `tools/browser-check.py` 237 passed, 0 failed, run in five parts)
- UI effects has "Ship circles" and "Status text". Circles lie 11 units under the ships. Destroyed and consumed craft lose all
  marks. Status energy and arrow texts are renewed once a second. Fixed: the circle came back on a consumed craft.
- Choices made: "Accumulation phase" is the consumption phase; a hull-hit destruction removes the marks at once. The chosen
  ship's circle stays when circles are off. The chosen ship's label still updates live.
- Files changed: `sts/js/core/settings.js`, `data/catalog.js`, `ui/combat.js`, `ui/overlays.js`, `view/shipLook.js`,
  `view/battlefield.js`, `view/fxMath.js`, `tests/tests.js`, `tools/browser-check.py`, `docs/documentation.md`, `NEXT-STEP.md`.

## Not in this archive
`docs/reference`, `docs/balance`, `.github` and local config. Keep your full project; copy changed files back into it.

Camera readout and weapon codes (26 December 2026; 1411 tests, 0 failed; browser check 237 passed, 0 failed)
- Combat header, top right: camera X, Y, H, yaw, tilt, roll, FOV; a click copies JSON (`bf.cameraPose()`).
- Weapon tiles show `C1-S` style codes (`STS.rules.weaponCode`). `C1 Cannon` is now `C1 Small Cannon`; its id stays `c1_cannon`.
- Next, when the owner sends a copied camera line: apply it at the start of the demo battle. `rig.setPose` exists in `view/camera.js`,
  but it switches to free flight at that view's FOV (45), so the line's `view` and `fov` have to be honoured (a tactical
  line has FOV 40). The demo now starts on the whole-map view.


Role files load with the game (26 December 2026; `npm test` 1411 tests, 0 failed)
- Every role in `sts/roles/` is loaded at start (`npm run roles` writes `sts/js/data/role-files.js`). AI fleets unchanged (D40).
- Checked in Chromium from `file://` without three.js: Vanguard is in the game's role list and on the Constructor's Roles tab.
- Not yet run: the Role dropdown in a demo battle with the 3D view, `tools/browser-check.py`.
- Files changed: `tools/roles.js` (new), `sts/js/data/role-files.js` (new, generated), `sts/js/sim/role-library.js`, `sts/js/main.js`,
  `sts/index.html`, `tools/load.js`, `tools/test.js`, `package.json`, `sts/js/tests/ed-tests.js`, `README.md`, `HANDOFF.md`,
  `docs/documentation.md`, `docs/ai/AI.md`, `docs/ai/NEW-ROLE.md`, `docs/ai/HANDOFF-ROLES.md`, `docs/ed/DECISIONS.md`,
  `docs/ed/ROLE-BUILDER.md`, `NEXT-STEP.md`.

Vanguard advance and weapon figures (26 December 2026; 1413 tests, 0 failed)
- Combat: Vanguard Advance uses `point.enemyZoneDistance` (D42). Basic and Skirmisher still use the last contact.
- Game Balance, Weapons: a pinned header with ipE, ipSe, ipSl, ipC (`STS.rules.weaponFigures`).
- Files changed: `sim/mind/role-vanguard.js`, `sim/mind/catalogue.js`, `sim/rules.js`, `ui/balance.js`, `css/main.css`,
  `tests/ed-tests.js`, `roles/combatVanguard.json`, `data/role-files.js`, docs.

Weapon score and asteroid shadow side (26 December 2026; `npm test` 1414 tests, 0 failed)
- Game Balance, Weapons: the pinned header also shows `score` = ipE × ipSe × ipSl × ipC (`STS.rules.weaponFigures`).
- Asteroids: faces turned away from the sun vanished on the black map (floor off). `view.asteroids.light.ambInt` 0.1 -> 0.6. Sun unchanged.
  The arena reference has the same light values; its rocks show as silhouettes against its floor, which is on by default there.
- A stored custom balance that holds `ambInt` keeps its own value.
- `tools/browser-check.py` crashes in two sections, with and without this change: "Menus on empty space and on the own ship" (mouse) and
  a touch check of map objects in "Decision history". With the first section skipped, the check stops at the second after 87 passes;
  with both history and menu sections skipped, the later sections gave 147 passed, 0 failed.
- Files changed: `sim/rules.js`, `ui/balance.js`, `css/main.css`, `data/catalog.js`, `tests/ed-tests.js`, `docs/documentation.md`, `NEXT-STEP.md`.

Particle travel follows effect K (27 December 2026)
- Travel (speed, distance, lift, spread at birth) of the particles listed in `docs/documentation.md` 9.9 uses effect K; sizes stay on particle K.
  Close up (effect K 0.8) they travel less than before; from 2,000 u (effect K 6) about twice as far where particle K (3) was used before.
- Not changed: explosion fire and sparks (already grow through `destruction.kappaFloor`), thrown wreck pieces (they stay in the wreck), bloom inflow (bound to the ball).
- Files changed: `view/effects.js`, `view/damageFx.js`, `view/asteroids.js`, `view/destructionFx.js`, `view/fxMath.js` (comment), docs.

Smoke limit, K scaling fixes, fleet values (27 December 2026)
- No smoke travel scales with K; exit spark bursts use particle K; setting `maxSmokes`; fleet value of living craft in the Fleets header.

ipC (27 December 2026): now ipSe / cost (was impact / cost); score uses the new ipC. The balance header shows ipC with 3 decimals.
- ipC is ipSe / cost (score follows). Fleet totals show only while Fleets is open.

Asteroid edge light and halos (27 December 2026)
- Rock asteroids seen from the unlit side: edge light with fill, and a halo behind each rock. Settings `asteroidRim`, `asteroidHalo` (both on). Numbers: `view.asteroids.rim`, `fill`, `halo`.
- Not checked in a browser: shader compile, the look on screen and frame times.
- Files changed: `view/asteroids.js`, `data/catalog.js`, `core/settings.js`, `ui/settings.js`, `tests/tests.js`, `README.md`, `docs/documentation.md`, `docs/ed/DECISIONS.md`.

Asteroid look settings and edge fade (27 December 2026)
- Settings: `asteroidRimOpacity`, `asteroidRimFadeDist`, `asteroidRimFadeMinDist`, `asteroidRimFadeMin`, `asteroidHaloOpacity`, `asteroidHaloSize`. Halo opacity and size left `view.asteroids.halo`.
- Not checked in a browser.
- Files changed: `view/asteroids.js`, `data/catalog.js`, `core/settings.js`, `ui/settings.js`, `tests/tests.js`, `README.md`, docs.

Projectile constructor, step 1: format (27 December 2026; `npm test` 1437 tests, 0 failed)
- `sts/js/data/projectile-format.js`: `STS.projectileFormat` (rows, defaults, limits, `effect`, `validate`); the file header describes the format.
- Rows are Scaling Arena's, with three changes so that its own data passes: smoke `grow` from 0.5 (was 1), smoke and particle
  `randDist` up to 1 (was 0.9), and a smoke `colRand` row (read by the Arena, absent from its rows; default 0).
- Choices: `power` and `preTime` are projectile properties; `vRef` is not (weapons have it); the Arena's `ast` profile is ignored;
  at most 16 effects per phase; unknown settings are errors.
- Checked once: the Arena's L, M, H, X, A, C1, C2 and C3 pass. Riptide and Hydra are refused only for effects of steps 18 to 20.
- For step 2: port `migrateLegacy` onto `STS.projectileFormat.effect`. The game's smoke values are `lnSmokeColRand`, `contactColRand`, `exitColRand` (all 0).
- Not run: `tools/browser-check.py`, `tests.html` in a browser (nothing visible changed).
- Files changed: `sts/js/data/projectile-format.js` and `sts/js/tests/projectile-tests.js` (new), `sts/index.html`, `sts/tests.html`,
  `sts/js/tests/tests.js`, `tools/test.js`, `tools/load.js`, `docs/reference/scaling_arena_.html` and `docs/PROJECTILE-PLAN.md` (new), `NEXT-STEP.md`.

Projectile constructor, step 2: the two cannons (27 December 2026; `npm test` 1447 tests, 0 failed; `tests.html` in Chromium 1422 passed)
- `sts/js/data/projectile-legacy.js`: `STS.projectileLegacy.convert(flat, id, name)`, a port of the Arena's `migrateLegacy`.
- `sts/projectiles/small_cannon.json` and `medium_cannon.json`: every setting written out, from `view.weaponFx`. Nothing reads them yet.
- Checked once: on both `weaponFx` entries the port gives the same phase settings as the Arena's own `migrateLegacy` (311 each).
- The files differ from the Arena's C1 and C2 only in game values: smoke `colRand` 0, and Cannon 1's heat colour (#ff0000, Arena #2a6bff).
- For step 3: the files hold no combat or weapon values. The tests that compare them with `view.weaponFx` go in step 11.
- For step 8: launch smoke speed is "× projectile speed". The game now multiplies it by the look's `vRef` (275). C1 and C2 Small Cannon
  have `vRef` 225, so using the weapon's speed would make their launch smoke about 18% slower. Decide there.
- Files changed: `sts/js/data/projectile-legacy.js`, `sts/projectiles/small_cannon.json`, `sts/projectiles/medium_cannon.json` (new),
  `sts/js/tests/projectile-tests.js`, `sts/index.html`, `sts/tests.html`, `tools/load.js`, `NEXT-STEP.md`.

Projectile constructor, step 3: the library (27 December 2026; `npm test` 1458 tests, 0 failed; `tests.html` in Chromium 1432 passed)
- `sts/js/data/projectile-library.js`: `STS.projectiles.list/get/problems/save/remove`; the file header describes storage (key `sts.projectiles`).
- `tools/projectiles.js` writes `sts/js/data/projectile-files.js`; `npm run serve` runs it first; `npm test` fails while it is out of date.
- Checked in Chromium from `file://` (network blocked, so without three.js): both cannons load, a saved projectile is there after a reload,
  a bad stored entry is skipped with a banner. Not run: `tools/browser-check.py`, the 3D view.
- Owner's decision P7: smoke speed is in u/s. The files hold 299.75 (small) and 110 (medium): the old multiples × 275, the shot speed of the
  Arena's Cannon 1 and 2 and the game's `vRef`. The format converts an Arena file's "× projectile speed" with its `v`; the limit is 2000 u/s.
  Particle speeds still allow "× projectile speed"; neither cannon has launch particles.
- For step 8: use a smoke `speed` as it is, with no × `vRef` and no K (smoke travel does not scale with K in the game).
- Owner's decision P8 (charging costs energy, not refunded): recorded in the plan and `DECISIONS.md` D44 for step 12. Assumptions A15 to A17 are open.
- A10 is still open: `.github/workflows/pages.yml` is not in the archive, so deploy does not regenerate the script (`npm test` catches a stale one).
- Files changed: `sts/js/data/projectile-library.js`, `sts/js/data/projectile-files.js` (generated), `tools/projectiles.js` (all new),
  `sts/js/data/projectile-format.js`, `projectile-legacy.js`, `sts/projectiles/small_cannon.json`, `medium_cannon.json`,
  `sts/js/tests/projectile-tests.js`, `sts/js/main.js`, `sts/index.html`, `sts/tests.html`, `tools/load.js`, `tools/test.js`, `package.json`,
  `README.md`, `HANDOFF.md`, `docs/PROJECTILE-PLAN.md`, `docs/ed/DECISIONS.md`, `NEXT-STEP.md`.

Projectile constructor, step 4: one stage (27 December 2026; `npm test` 1462 tests, 0 failed)
- `sts/js/view/projectileStage.js`: `STS.view.projectileShot(opts)` (pure: the events of one scripted shot) and `createProjectileStage(el)`
  (`fire`, `dispose`), which plays them with the battle's ship look and effects engine. 250 u, firefly shooting the second hull side-on.
- `sts/js/ui/constructorProjectiles.js`: the Projectiles tab (projectile, "Fire as", outcome, Fire).
- The looks still come from `view.weaponFx`, by projectile id; a custom projectile is shown as Small Cannon, with a notice.
  A `ShotFired` event may carry `look` (only the stage sends it); `fxMath.weaponLook(type, lookId)`.
- Checked in Chromium from `file://` without three.js: the tab, its pickers and the "not available" message.
- **Not checked: anything drawn.** three.js could not be installed, so none of the four outcomes has been seen. Check them first.
- Not run: `tools/browser-check.py`, `tests.html` in a browser. No bloom or distortion yet (step 6).
- For step 5: the camera is `frameCamera()`; the distance is a variable in the stage, and each view needs its own `createEffects`.
- Files changed: the two files above (new), `sts/js/view/fxMath.js`, `effects.js`, `sts/js/ui/constructor.js`, `sts/css/main.css`,
  `sts/index.html`, `sts/tests.html`, `sts/js/tests/projectile-tests.js`, `README.md`, `NEXT-STEP.md`.

Projectile constructor, step 5: four views (27 December 2026; `npm test` 1464 tests, 0 failed)
- The stage shows 250, 800, 2000 u and the shoulder view (800 u, switchable to 250 or 2000: A6). One renderer, two by two;
  each view has its own scene, camera and effects engine. One Fire plays in all four.
- `createEffects` takes optional `caps` (smaller pools) and `minRange` (a miss or pass-through flies the pair's distance before fading);
  `renderSmoke(renderer, size)` takes the viewport's pixels. The battle passes none of these.
- Checked in Chromium (software WebGL) with three.js 0.128.0: all four outcomes in all four views at 1280x800, the shoulder switch,
  leaving and reopening the tab, no sideways scroll at 390x844. This also covers step 4's unchecked drawing.
- Each view rolls its own dice (aim point, miss ray, puff scatter), so the four are not exact copies of one shot.
- For step 6: phones still show two by two (stack when upright); no bloom or distortion yet.
- Not run: `tools/browser-check.py`, a real GPU or phone (frame time with four views), `tests.html` in a browser, a demo battle.
- Files changed: `sts/js/view/projectileStage.js`, `effects.js`, `sts/js/ui/constructorProjectiles.js`, `sts/css/main.css`,
  `sts/js/tests/projectile-tests.js`, `README.md`, `NEXT-STEP.md`.

Owner's changes after step 5: columns, turning, panel, auto-fire (27 December 2026; `npm test` 1465 tests, 0 failed)
- Four upright columns (250, 800, 2000 u, shoulder); side views stand 70 degrees above the horizon, shooter at the bottom.
  Settings are in a 380 px panel on the right; at 700 px wide or less it goes under the views.
- Each view turns by drag or arrow keys and has its own Reset. Side views move in or out so both ships stay in the column.
  The shoulder view turns about the target, so the shooter can leave it.
- Fire no longer clears the stage. Auto-fire with an interval of 0.2 to 60 s (stage clock: stops while the page is hidden).
- Choices made: the newest shot's outcome sets the target's shield, also for shots still flying. Hit marks build up.
  No zoom was added. Columns stay side by side on phones (replaces the plan's "stacked when upright" in step 6).
- Checked in Chromium (software WebGL) with three.js: 1280x800 and 390x844; overlapping shots, auto-fire at 1 s and 0.2 s,
  interval limits, turning, reset.
- Not run: `tools/browser-check.py`, a real GPU, phone or touch drag (frame time with many shots), a demo battle.
- Files changed: `sts/js/view/projectileStage.js`, `sts/js/ui/constructorProjectiles.js`, `sts/css/main.css`,
  `sts/js/tests/projectile-tests.js`, `README.md`, `NEXT-STEP.md`.

Projectile constructor, step 6: the stage finished (27 December 2026; `npm test` 1466 tests, 0 failed)
- Preview: Pause, Playback speed (1, 0.5, 0.25, 0.1; auto-fire's interval runs on the same clock), Target shield, Bloom. Each view has its own
  bloom and lens chain, built only when used. Fire, Pause and Auto-fire moved to the top of the panel. Smaller column titles on phones.
- Choices made: auto-fire serves as the loop. Bloom is off by default, as in battle. With the shield up, a hull outcome shows the shot getting
  through it. "Shield hit" locks the shield on. Columns stay side by side (owner).
- Distortion: the lens pass is wired into every view, but no shot effect uses it yet (only blasts do in battle), so it has not been seen. Step 20 is its first use.
- Checked in Chromium (software WebGL, three.js 0.128.0) at 1280x800, 390x844 and 844x390: bloom, pause, quarter speed, shield lock, no sideways scroll,
  no console errors; the lens pass with a forced test sphere. Not run: `tools/browser-check.py`, a real GPU or phone (frame time with four bloom chains), a demo battle.
- Files changed: `sts/js/view/projectileStage.js`, `view/battlefield.js` (exports `makeLensPass`), `ui/constructorProjectiles.js`,
  `sts/css/main.css`, `tests/projectile-tests.js`, `README.md`, `docs/PROJECTILE-PLAN.md`, `NEXT-STEP.md`.

Projectile constructor, step 7: launch flashes and particles (27 December 2026; `npm test` 1471 tests, 0 failed; `tests.html` in Chromium 1445 passed)
- `sts/js/view/phaseFx.js`: `STS.view.createPhasePlayer(kit)` plays `halo` and `particles` effects (delay, emission duration, all three motions, glow).
  Other types are left out. Steps 8 to 10 extend it.
- The launch in battle and preview plays `phases.launch` of the library projectile. Launch smoke is still `view.weaponFx` (step 8).
- Checked in Chromium (software WebGL, three.js 0.128.0), seeded, clock driven by hand: both cannons, miss, at 25, 150, 500 and 1300 ms after the shot, all four
  views, before and after: identical to the pixel. Launch particles (neither cannon has any) were seen with a test projectile.
- **Inert from now on:** Game Balance still shows `muzzle`, `lnFlash*` and the `ln*` / `l2*` particle rows of a look, but nothing reads them. A stored balance
  that changed the launch flash has lost that change. Step 11 removes the rows with a notice.
- Choice made: particle K for launch particles, as in the Arena (the effect K travel rule of 9.9 lists other particles).
- A custom projectile in the preview shows its own launch flashes and particles; the rest is Small Cannon.
- `tools/browser-check.py` as committed still stops in "Menus on empty space" (also without this change). With that section and "Decision history" skipped:
  190 passed, 1 failed ("mouse: the popup follows zoom", then passed 3 of 3 reruns).
- Not run: a real GPU or phone.
- Files changed: `sts/js/view/phaseFx.js` (new), `view/effects.js`, `view/projectileStage.js`, `ui/constructorProjectiles.js`, `sts/index.html`, `sts/tests.html`,
  `sts/js/tests/projectile-tests.js`, `README.md`, `docs/documentation.md`, `NEXT-STEP.md`.

Projectile constructor, step 8: launch smoke (27 December 2026; `npm test` 1475 tests, 0 failed)
- `view/phaseFx.js` also plays `smoke` (all at once or over a duration; drag, target and path motion) and `multismoke` (port of the Arena's `multiSmokeFx`).
  The launch is now drawn wholly from `phases.launch`. Each smoke effect takes one slot of `maxSmokes` (both cannons have one, as before).
- Smoke speed is used as stored, in u/s (P7). No smoke speed, distance, scatter, lift or drift is scaled with K; puff size uses particle K.
  Start scatter and multi-emitter distances use `view.smoke.scale`, like the rest of an emitter.
- Checked in Chromium (software WebGL, three.js 0.128.0), seeded, clock driven by hand: both cannons, miss, 40, 160, 500, 1300 and 3000 ms, all four views.
  Smoke is now drawn after the launch halos, so the random scatter differs; with a temporary copy that drew it first, before and after were identical to the pixel.
  A test projectile showed the multi-emitter and smoke over a duration. Demo battle ran 30 s with no console errors.
- **Inert from now on:** Game Balance still shows the `lnSmoke*` rows of a look, but nothing reads them. A stored balance that changed launch smoke has lost
  that change. Step 11 removes the rows with a notice.
- Changed test: "the launch halos of each cannon..." now plays only the halos. "effect types of later steps are left out" now uses ribbon, heat and hole.
- Not run: `tools/browser-check.py`, `tests.html` in a browser, a real GPU or phone.
- Files changed: `sts/js/view/phaseFx.js`, `view/effects.js`, `view/projectileStage.js` (comment), `ui/constructorProjectiles.js`,
  `sts/js/tests/projectile-tests.js`, `README.md`, `docs/documentation.md`, `NEXT-STEP.md`.

Owner's decision D45: all smoke follows K (27 December 2026)
- Launch, contact, exit, hull and asteroid smoke now scale speed, target distance, scatter, lift, drift and start scatter by particle K (2 to 3),
  so smoke travels 2 to 3 times farther than before. Disintegration dust already scaled (effect K) and is unchanged.
- This supersedes step 8's "no K" note and its pixel match with the old launch smoke.
- Changed tests: the smoke speed test and the multi-emitter distance in `projectile-tests.js`.
- Files changed: `view/phaseFx.js`, `view/effects.js`, `view/damageFx.js`, `view/asteroids.js`, `tests/projectile-tests.js`, docs.

Projectile constructor, step 9: travel halos and ribbon trails (27 December 2026; `npm test` 1479 tests, 0 failed)
- `view/phaseFx.js`: new `STS.view.createTravelFx`, one per shot slot; several halos (delay, pulse, shooter tint) and ribbons per shot.
  `view/effects.js` draws the flying halos and trails from `phases.travel`; its own halo sprite and ribbon code is gone.
- Checked in Chromium (software WebGL, three.js 0.128.0), seeded, clock driven by hand, both cannons, miss and entry-and-exit, at 320 to 4500 ms, all four
  views, before and after. Miss: Small Cannon identical to the pixel; Medium Cannon differs by at most 1 colour level (the stored trail colour is rounded).
  Entry and exit: only the hull marks of the warm-up shot sit elsewhere. A test projectile with two halos and two ribbons drew in all four views.
  Demo battle: shots fired at 5x with no console errors.
- **Inert from now on:** Game Balance still shows `haloSize`, `haloOffset`, `haloOpacity`, `halo` and the `rib*` rows of a look, but nothing reads them.
  A stored balance that changed the flying halo or trail has lost that change. Step 11 removes the rows with a notice.
- Not moved, and named by no later step: the core and the shot's light (projectile properties; step 11 must move them before `view.weaponFx` goes),
  and `particles` / `smoke` in the travel phase (allowed by the format, drawn by nothing; needed before step 15 offers them).
- Not run: `tools/browser-check.py`, `tests.html` in a browser, a real GPU or phone.
- Files changed: `sts/js/view/phaseFx.js`, `view/effects.js`, `view/projectileStage.js` (comment), `ui/constructorProjectiles.js`,
  `sts/js/tests/projectile-tests.js`, `README.md`, `docs/documentation.md`, `NEXT-STEP.md`.

Projectile constructor, step 10: contact and exit (27 December 2026; `npm test` 1483 tests, 0 failed)
- Hull hits, pass-through, Reactor Bloom rays and rock hits play `phases.contact` and `phases.exit` through `view/phaseFx.js`.
  Exit smoke is played with the marks (`damageFx.js`, `exitSmoke`) and shares the hole's smoke slot with the lasting hull smoke.
- Checked in Chromium (software WebGL, three.js 0.128.0), seeded, clock driven by hand: both cannons, entry and exit, four views, before and after.
  They look the same apart from puff scatter (random draws come in another order); particle counts are within a few percent.
  An 80 s demo battle and a direct `rockImpact` call ran with no errors. The demo shows a white strip at the top of the map, with and without this change.
- **Inert from now on:** Game Balance still shows `contact*`, `ctFlash*`, `b1*`, `b2*`, `exitFlash` and most `exit*` smoke rows of a look. Some are still read
  (`contactSize` and `contactFlash` for the flash on small and medium rocks); the hull and rock effects no longer use them. Step 11 removes the rows with a notice.
- For step 11: still on `view.weaponFx`: core, shot light, `tint` uses in shields, scorch and heat (`dmgSize`, `heatSize`, `heatTime`, `heat`), holes,
  lasting hull smoke, rock heating, marks and the small/medium rock flash. The rock exit smoke's rate and duration are rock rules in `asteroids.js`.
- Not run: `tools/browser-check.py`, `tests.html` in a browser, a real GPU or phone. No rock hit was looked at on screen.
- Files changed: `sts/js/view/phaseFx.js`, `effects.js`, `damageFx.js`, `asteroids.js`, `projectileStage.js` (comment), `sts/js/ui/constructorProjectiles.js`,
  `sts/js/tests/projectile-tests.js`, `README.md`, `docs/documentation.md`, `NEXT-STEP.md`.

Projectile constructor, step 11: lasting effects and cleanup (27 December 2026; `npm test` 1483 tests, 0 failed)
- `view.weaponFx` is gone. Core, light, scorch, heat, holes and the small/medium rock flash come from the projectile (`fxMath.weaponLook`).
- Game Balance has no look rows. An old file loads; `projectiles.view` is ignored and the screen says so. The stored file is not rewritten until
  the player applies edits, which drops those values. Step 16's import should read them from a kept file.
- A weapon's look list is the projectile library. Any well-formed id is accepted; a missing one is drawn as Small Cannon.
- Choices made: a phase without a `hole` effect still makes standard holes (the plan's "else a standard default"). Lasting hull smoke stays
  a destruction setting. `heat` and `hole` delays are applied.
- Tests: the old looks are now a fixture in `projectile-tests.js`; the file-equals-conversion test and four tests of the look table were removed.
- Checked in Chromium (software WebGL, three.js 0.128.0): preview identical to the pixel before and after (both cannons, entry and exit, three
  times each); a recoloured heat effect shows; a 4-minute demo battle made scorch marks and holes, direct shots marked rocks, no errors;
  old balance upload and the projectile list on the Weapons page.
- `tools/browser-check.py`, run in parts: 141 passed, 0 failed, but the part with "Menus on empty space" and decision history stops at that menu
  check (also on the step 10 code), so the rest of that part was not run.
- Not run: `tests.html` in a browser, a real GPU or phone. Hole and heat delays were not looked at on screen.


Step 11 corrections (owner; `npm test` 1483 tests, 0 failed)
- No backwards compatibility (M6): a balance file or stored balance with `projectiles.view` is refused; the notice is gone. Step 16 does not read old balance files.
  This replaces step 11's notes on loading old files.
- D46: the hull's only own contact effect is the damage ray. Removed: lasting hull smoke (`view.destruction.hullSmoke`), the standard scorch and heat
  for a phase without `heat`, and Medium Cannon's effects on explosion and bloom rays. This replaces step 11's "Choices made".
- Not run: `tools/browser-check.py`, `tests.html`, the 3D view.

Projectile constructor, step 12: charge stage in the simulation (27 December 2026; `npm test` 1503 tests, 0 failed; `tests.html` in Chromium 1479 passed)
- Weapons have `chargeTime` (s) and `chargeRate` (energy/s), 0 on all six. Weapon state `charging`, field `chargeRemaining`; events
  `ChargeStarted` and `ChargeCancelled { reason }`. `sim.cancelCharge(world, c, w, reason)`; `sim.disarm` is now `(world, craft, reason)`.
- Choice made: a lost charge is retried from the next tick if nothing holds the shot.
- Checked once: the demo battle, seeds 1 to 3, 3000 ticks each, gives the same events and snapshots as before (without `chargeRemaining`).
  A demo battle with 3 s / 5 per s on every weapon, set by a balance file, ran 2500 ticks with 22 charges and 20 shots.
- For step 13: the two stats already appear in Game Balance (no labels; slider only 0 to 1). The weapon panel shows a charging weapon as
  idle (`combat-view.js`), AI `allFiring` does not count charging (`mind/inputs-spatial.js`), no combat log line, spec section 8 not updated.
- Not run: `tools/browser-check.py`, `tools/balance.js`, the 3D view.
- Files changed: `sts/js/sim/weapons.js`, `world.js`, `energy.js`, `jump.js`, `sts/js/data/catalog.js`, `sts/js/tests/tests.js`,
  `docs/ed/DECISIONS.md`, `NEXT-STEP.md`.

Owner's changes after step 12 (27 December 2026; `npm test` 1506 tests, 0 failed)
- A charge starts only with shot energy plus `chargeTime` x `chargeRate` (`sim.holdReason` gives 'energy' until then). This replaces step 12's choice and open question.
- Weapon panel (pulled forward from step 13): 'Charging', countdown, purple bar filling left to right. Still for step 13: stat labels and tooltip,
  combat log, AI `allFiring`, spec section 8.
- Bastion shield radius is 1.3 x the Raptor's (99 -> 86 u): `view.shield.bastionOfRaptor`, `fxMath.shieldRadius(OD, Rb, SH, hull)`.
- Seen in Chromium (software WebGL, three.js 0.128.0): the demo with a 20 s charge set by a balance file. Not looked at: the Bastion shields on screen.
- Files changed: `sim/weapons.js`, `sim/combat-view.js`, `ui/weaponPanel.js`, `view/fxMath.js`, `view/effects.js`, `data/catalog.js`, `css/main.css`,
  `tests/tests.js`, `docs/ed/DECISIONS.md`, `NEXT-STEP.md`.

Owner's change: shield size (27 December 2026; no tests run)
- Every shield sphere is 1.8 x the craft's model radius (`view.shield.radius`). The size curve (`rad*`) and `bastionOfRaptor` are gone (retired keys in `data/balance.js`).
- Files changed: `view/fxMath.js`, `view/effects.js`, `data/catalog.js`, `data/balance.js`, `tests/tests.js`, `docs/ed/DECISIONS.md`, `NEXT-STEP.md`.

Projectile constructor, step 13: charge stage in the rest of the game (27 December 2026; `npm test` 1505 tests, 0 failed)
- Weapon stats show charge time and charge energy (part tooltips; weapon card tooltip only when the weapon charges). Game Balance has labels, sliders up to
  60 s and 100/s, and the charge time on the weapon card summary. Combat log: charge started and charge lost. `group.allFiring` counts a charging weapon.
  `ChargeStarted` and `ChargeCancelled` carry `weaponType`. Spec 8.2 and D44 updated.
- Seen in Chromium (three.js 0.128.0, software WebGL), demo with 3 s / 5 per s on every weapon by a balance file: the charging bar, tooltip, log lines, sliders.
- Browser check, in three parts, with a temporary copy that skips "Menus on empty space", "Decision history" and the touch half of "Decision explanations":
  173 passed, 0 failed. Those blocks were not run; the first two are known to stop the script.
- Owner's correction: ipE is impact / (shot energy + charge time x charge rate); score follows (1506 tests, 0 failed; no browser run).
  Files: `sim/rules.js`, `ui/balance.js`, `tests/ed-tests.js`, docs.
- Not changed: ipSe and ipC (per cooldown) and `STS.rules.energySheet` (used by `tools/balance.js`) leave the charge out.
  Decide before a weapon gets a charge.
- Not run: a real GPU or phone.
- Files changed: `sts/js/sim/mind/inputs-spatial.js`, `sim/observe.js`, `sim/weapons.js`, `sim/world.js`, `ui/componentGrid.js`, `ui/weaponPanel.js`,
  `ui/balance.js`, `sts/js/tests/tests.js`, `ed-tests.js`, `docs/documentation.md`, `docs/ed/DECISIONS.md`, `NEXT-STEP.md`.

Projectile constructor, step 14: manage projectiles (27 December 2026; `npm test` 1514 tests, 0 failed; `tests.html` in Chromium 1490 passed)
- Projectiles tab: New, Duplicate, Name, Delete (custom), Reset to standard, and a folded Properties section built from `STS.projectileFormat.PROPERTIES`.
  Changes are saved at once (A11, A12). Delete and Reset ask first.
- Library: `add(name, sourceId)`; `list()` also gives `skipped`; `save` keeps a standard name and does not write over an unreadable entry.
- Choices made: New starts from the Arena's template (its effects cannot be edited before step 15). The id comes from the first name and never changes.
  A repeated name gets a number. `preTime` is editable but marked "not drawn yet".
- Checked in Chromium (software WebGL, three.js 0.128.0): all the controls, a reload, assigning a new projectile to C1 Small Cannon in Game Balance,
  custom shots in a demo battle, delete while assigned, 390x844 without sideways scroll (before the last panel row fix).
- For step 15: particles and smoke in the travel phase are allowed by the format and drawn by nothing (see step 9).
- Not run: `tools/browser-check.py`, a real GPU or phone.
- Files changed: `sts/js/data/projectile-library.js`, `sts/js/ui/constructorProjectiles.js`, `sts/css/main.css`, `sts/js/tests/projectile-tests.js`,
  `README.md`, `docs/documentation.md`, `NEXT-STEP.md`.

Projectile constructor, step 15: phase editor (27 December 2026; `npm test` 1523 tests, 0 failed)
- Projectiles tab, folded Effects section (`ui/constructorPhases.js`): pick a phase; add, remove, up, down, duplicate; a control for every setting
  whose `sc` includes the phase. Each change is saved at once and fires one preview shot (not while paused or on auto-fire).
- `projectileFormat`: `typesFor`, `rowsFor`, `editPhase`.
- Travel `particles` and `smoke` are now drawn (`phaseFx.js`, `travel`): `rate` a second from `delay`, at the nose, until the shot ends.
  Each travel smoke effect takes a smoke slot of the shooter. Neither cannon has one.
- Choices made: pre-launch effects can be edited and are marked "not drawn yet" (step 17). A second `heat` or `hole` in a phase is marked as not used.
- Checked in Chromium (software WebGL, three.js 0.128.0), 1400x900 and 390x844: add, reorder, duplicate, remove, limit clamp, reload, travel particles
  and smoke on screen, no errors, no sideways scroll.
- Not run: `tools/browser-check.py`, `tests.html`, a real GPU or phone, a battle with a travel emitter.
- Files changed: `sts/js/ui/constructorPhases.js` (new), `ui/constructorProjectiles.js`, `view/phaseFx.js`, `view/effects.js`,
  `data/projectile-format.js`, `sts/css/main.css`, `sts/index.html`, `sts/js/tests/projectile-tests.js`, `README.md`, `docs/documentation.md`, `NEXT-STEP.md`.

Projectile constructor, step 16: export and import (27 December 2026; `npm test` 1533 tests, 0 failed)
- Projectiles tab: **Export all** writes `projectiles.json` (same form as browser storage: custom and tuned standard ones). **Import** reads it, or
  a Scaling Arena export with phases. It deletes nothing, asks before overwriting a saved one (Cancel imports nothing) and names bad entries.
- Owner: old Arena files need no support. Flat-settings entries are refused; `projectile-legacy.js` is now used only by the tests (could be removed).
- Choices made: an Arena entry has no id, so it is matched to a saved one by name; a standard one equal to the game's is not stored.
- Checked in Chromium (software WebGL, three.js 0.128.0), 1400x900 and 390x844: export, empty storage, import (stored text identical), the Arena
  data (8 in; Beam, Riptide, Hydra named), cancel and accept of the overwrite question, no errors, no sideways scroll.
- Seen, not changed: the group "Projectiles: phase editor" is in `projectile-tests.js` twice.
- Not run: `tools/browser-check.py`, a real GPU or phone.
- Files changed: `sts/js/data/projectile-library.js`, `sts/js/ui/constructorProjectiles.js`, `sts/css/main.css`, `sts/js/data/projectile-legacy.js`
  (comment), `sts/js/tests/projectile-tests.js`, `README.md`, `docs/documentation.md`, `docs/PROJECTILE-PLAN.md`, `NEXT-STEP.md`.

Projectile constructor, step 17: pre-launch playback (27 December 2026; `npm test` 1532 tests, 0 failed; `tests.html` in Chromium 1508 passed)
- A charging weapon plays `phases.pre` at its muzzle (`view/effects.js`, "charging weapons"); it ends on `ShotFired`, `ChargeCancelled`, restart or loss of the craft.
  `view/phaseFx.js`: `createChargeFx` (halos) and `phaseMath.chargeScale`; particles and smoke reuse the travel emitters.
- Preview: **Charge time, seconds** (0 to 60). It shows the projectile's pre-launch length until a value is typed; emptied, it follows again.
- Choices made: only start delays are stretched to the charge (`chargeTime / preTime`; not when `preTime` is 0). Emitter rates, particle lives and halo pulses stay in real seconds.
- Checked: the engine's charge start, pause, cancel, shot, craft removal and reset with a stand-in for three.js; the preview field in Chromium.
- **Not checked: anything drawn.** three.js could not be installed. Check first: a halo and an emitter in the preview at 2 s, and a battle with a charge time set.
- Not run: `tools/browser-check.py`, a real GPU or phone.

Owner's request: C1 Large Cannon aiming laser (27 December 2026; `npm test` 1535 tests, 0 failed)
- New standard projectile `large_cannon` (a copy of Medium Cannon with a red travel halo, `preTime` 4 and a `laser` pre-launch effect). C1 Large Cannon uses it; charge 4 s at rate 0; speed 500 (300 to 800).
- New effect type `laser` (format, `view/phaseFx.js` `seekPoints` / `laserState` / `createChargeFx`, `view/effects.js`). D47.
- This changes battles: the C1 Large Cannon now shoots 4 s later per shot and its shots fly faster. Balance figures and `tools/balance.js` runs predate it.
- Checked: the laser timeline with a stand-in for three.js. **Not checked: anything drawn.**
- Fix (owner: the laser looked dashed from far): its ribbon is at least 1.5 px to each side (`view/phaseFx.js` `RAY_MIN_PX`). Not yet seen on screen.

Owner's request: aiming laser motion (27 December 2026)
- The laser never stops: each move starts fast and slows to `LASER_END_SPEED` (`view/phaseFx.js`). Seek 3 s -> 2.2 s, width 0.12 -> 0.25 u.
- Choice made: during aim adjustment and the fade it keeps making small moves about the target (`LASER_SWAY`).
- A Large Cannon tuned and saved in the browser keeps its own seek and width until reset.
- **Not checked: anything drawn.**

Owner's request: laser opacity and pulse (28 December 2026)
- Opacity 0.35 -> 0.245; pulse peak 0.85 -> 0.543 (gain 0.50 -> 0.35 with the 30%, then -15% -> 0.298).
- New setting `pulseTime` (0.7 s). The charge is still 4 s: the pulse had spanned the whole 1.8 s aim adjustment.
- Lasers on one target do not add up (`view/phaseFx.js` `createLaserBlend`).

Owner's request: no laser pulse (28 December 2026)
- The pulse is gone, with its widening and muzzle halo. Settings `peak`, `halo` and `pulseTime` are retired: saved copies that hold them are still read.

Projectile constructor, step 18: light rays and expanding rings (28 December 2026; `npm test` 1540 tests, 0 failed)
- New effect types `rays` and `ring`, settings and limits as in the Arena. `view/phaseFx.js` `createShapeFx` (port of `rayFx`, `ringFx`); new setting kind `check`.
- Choices made: at most 160 rays and 60 rings alive per view, times the quality share. A travel ring not yet due when the shot ends is not made.
- Changed tests: the list of effect types; the "not supported yet" example is now `lens`. Added one format test.
- Seen once: "the aiming laser searches inside the miss cone" failed in one run, then passed in three (random; not changed).
- Checked: rays and rings with a stand-in for three.js. **Not checked: anything drawn** (ring shader included), the editor in a browser.
- Not run: `tools/browser-check.py`, `tests.html`, a real GPU or phone.
- Next: step 19 (accumulation ball and inflow particles).

Projectile constructor, step 19: accumulation ball and inflow particles (28 December 2026; `npm test` 1542 tests, 0 failed)
- New effect types `accum` (pre-launch) and `accpart` (pre-launch, travel, contact, exit), settings as in the Arena.
  `view/phaseFx.js`: `inflow` (port of `accumInflow`), balls in `createChargeFx`, timed and travel inflows in `createPhasePlayer`.
- Limits: the format's (`rate` up to 600/s), 120 particles per effect per frame, the engine's particle pools; the rate follows `rmK`.
- Choices made: ramp and "at the end" changes run over the charge (before launch), the flight (travel) or the duration (hit).
- Changed tests: the list of effect types; the two Riptide ones (only `lens` is refused now). Added a format test and an inflow test.
- **Not checked: anything drawn** (three.js was not available), the editor in a browser, `tools/browser-check.py`, `tests.html`, a real GPU or phone.
  Check first: `accum` (ball and core) and `accpart` in the preview with Charge time 2 s, then `accpart` in travel and contact.
- Next: step 20 (lightning arcs and heat-wave lens spheres).

Projectile constructor, step 20: lightning arcs and lens spheres (28 December 2026; `npm test` 1544 tests, 0 failed)
- New effect types `lightning` (pre-launch, travel) and `lens` (pre-launch), settings and limits as in the Arena. All Arena projectiles with phases,
  Riptide and Hydra included, now validate with every effect. `projectileFormat.NOT_YET` is removed.
- `view/phaseFx.js`: `createBolts` (arcs, shared by charges and shots of one engine) and `createLensStore`; `destructionFx.js` puts the spheres in the lens pass after the blasts'.
- Choices made: at most 84 arcs and 24 spheres per view, times the quality share. Reduced motion: new arc shapes at least 0.34 s apart with no dark pause
  (the Arena flickers far faster), lens strength halved. Spawn interval and burst timing stay in real seconds; only start delays stretch to the charge.
- Changed tests: the effect type list; "not supported yet" format test replaced by a phase and limit test; the two Riptide tests (lenses are read now).
  Added an arc limit test and a lens sphere test.
- Checked in Chromium (software WebGL, three.js 0.128.0): Arena import; arcs before launch and on the shot; lens distortion against the same view without it;
  a demo battle with 3 s charges and reduced motion on a 390x844 screen, then Restart; no errors, no sideways scroll on the tab.
- Not checked: a side by side comparison with the Arena's look, a real GPU or phone (frame time with many arcs: each is two draw calls), `tools/browser-check.py`, `tests.html`.

Projectile constructor, step 21: close (28 December 2026; `npm test` 1542 tests, 0 failed; `tests.html` in Chromium 1518 passed;
`tools/browser-check.py` 245 passed, 0 failed, in one run)
- Fixed: the quality governor never lowered the quality when every frame took over 250 ms, as it took each for a stall. Eight such frames in a
  row now drop one level (`view.perf.stallFrames`). With the worst-case projectile the battle stayed at High at about 1 s a frame; now it goes down.
- Fixed: the desktop combat header shrank by 2 px when the inspector filled, which resized the map.
- Browser check: it no longer stops in "Menus on empty space" (the craft was outside the opening picture). New section: export and import, and a
  projectile with 16 effects a phase at every limit, in preview and battle, at 390x844. Heavy battle there: median 133 ms a frame, quality Low
  (50 ms at Minimum in an earlier run); software rendering.
- Changed tests: "stalls longer than spikeMs are not counted" now feeds isolated long frames; two governor tests added; the second, identical
  "Projectiles: phase editor" group (4 tests) removed. Browser check: the phone's battle controls are held to 41 px (the lowered header), not 44.
- Seen on screen (Chromium, software WebGL, three.js 0.128.0): laser, rays, rings, accumulation ball and inflow, arcs, delayed heat spot,
  delayed hole (hole forced on for that look, as the preview never shows one).
- Open (also in `HANDOFF.md`): the preview has no quality reduction and shows no `hole` effect; with the worst-case projectile it ran at about
  1 frame a second. A white strip over the map's top was seen once.
- Not run: a real GPU or phone, a side-by-side comparison with the Arena.
- Files changed: `sts/js/view/perf.js`, `sts/js/data/catalog.js`, `sts/css/main.css`, `sts/js/tests/tests.js`, `projectile-tests.js`,
  `tools/browser-check.py`, `README.md`, `HANDOFF.md`, `docs/documentation.md`, `docs/PROJECTILE-PLAN.md`, `NEXT-STEP.md`.

Owner's fixes to the Projectile Constructor (28 December 2026; `npm test` 1544 tests, 0 failed; projectile sections of
`tools/browser-check.py` 21 passed, 0 failed; the other sections were not run)
- Panel tabs Projectile, Effect (placeholder, no logic), Fire; a dropdown per view (seven distances, shoulder, free); weapon stats
  with K override and Max K; all phases in one list, one setting per line; explanations are tooltips; compact sizes; no gaps.
- Custom weapon stats are preview only (`localStorage` `sts.previewWeapons`), not exported, not read by the game.
- `view/effects.js` takes `weaponOf(type)` for stats of a weapon that is not in the game.

Riptide and Hydra projectiles ported from Scaling Arena (28 December 2026; `npm test` 1545 tests, 0 failed)
- New standard projectiles `sts/projectiles/riptide.json` and `hydra.json`, converted with the game's own Arena import. Only change: Riptide's
  launch smoke speed, "0.05 x projectile speed", is stored as 42.75 u/s (P7). Combat values, miss rays and the asteroid profile are not taken (P1, A4).
- No weapon and no balance value changed. For the Arena's timing a weapon needs a charge time of 11 s.
- Checked in Chromium (software WebGL, three.js 0.128.0): both in the preview; both fired in the demo battle with every weapon set to 11 s charge; no page errors.
- Not checked: side by side with the Arena, a real GPU or phone, the full `tools/browser-check.py`.
- Files changed: the two new files, `data/projectile-files.js` (generated), `tests/projectile-tests.js`, `docs/documentation.md`, `NEXT-STEP.md`.

Shield sphere while offline (28 December 2026; `npm test` 1546 tests, 0 failed)
- Fixed: the battlefield drew the shield sphere of an offline craft, whose shield takes no hits (spec 8.11). The sphere now hides while
  offline and returns afterwards. The rule is `sim.combatView.shieldLook`. Battle results are unchanged (look only).
- Added one test. Not run: `tools/browser-check.py` (no three.js), anything drawn.
- Files changed: `sts/js/sim/combat-view.js`, `sts/js/ui/combat.js`, `sts/js/tests/tests.js`, `NEXT-STEP.md`.

Fire tab defaults and K scaling
- Outcome starts as Entry and exit with Target shield on.
- New fields: K and K_max, for effects and for particles. Preview only (`STS.view.fxMath.shotKappa`, `stage.setK`).
- Not checked: the real 3D view (three.js was not available), and `tools/browser-check.py`.
- Files changed: `sts/js/ui/constructorProjectiles.js`, `sts/js/ui/constructorPhases.js`, `sts/js/view/fxMath.js`,
  `sts/js/view/effects.js`, `sts/js/view/projectileStage.js`, `sts/js/tests/projectile-tests.js`, `docs/documentation.md`, `NEXT-STEP.md`.

Keep distance, re-checked every 3 s, under way too (1589 tests, 0 failed)
- New move-slot action `keepDistance` (`docs/ed/ACTIONS.md`), a Hull row in the debug command table, and a task payload of the same
  name. No role or catalogue task uses it.
- Files changed: `sts/js/sim/actions.js`, `sts/js/sim/describe-actions.js`, `sts/js/sim/mind/tasks.js`, `sts/js/data/catalog.js`,
  `sts/js/ui/targetMenu.js`, `sts/js/tests/ed-tests.js`, `sts/js/tests/tests.js`, `docs/ed/ACTIONS.md`, `NEXT-STEP.md`.
- Not yet run: `tools/browser-check.py` and the real 3D view (three.js was not available).

Team marker: numbered teams carried by their assignees, 1200 s (1599 tests, 0 failed)
- Marker type `team`, actions `placeTeamMarker` and `assignMarker` (any marker), rows in the debug command table, dashed lines
  between members (`docs/ed/ACTIONS.md`). No role uses it yet: roles that take teams into account are a later task.
- Owner's rule: assignees can now add assignees (this changes the DEFAULT under "Distant markers and marker editing").
- Not yet run: `tools/browser-check.py` and the real 3D view (three.js was not available).

Team up retuned (29 December 2026; `npm test` 1609 tests, 0 failed)
- "Generator available" +35 (was +90). New factor "Already in a team" -50 (input `craft.inTeam`), so a Delivery in a Team starts no new one.
- Team up can now lose to Supply: Restock, Marking and Mission, so teaming may come later than before.
- Tests changed: ED S61 "+90 while a free generator exists" (now +35), ED S61 "closest generator gets a Team marker" (no second Team),
  ED S38 "end to end" (restock now comes before Team up). Added: ED S61 "already in a team".
- Not run: `tools/browser-check.py` (owner asked for `npm test` only).

Test group filter (29 December 2026)
- `npm test -- <part of a group name> ...` runs only those groups. Without arguments nothing changes.
- Files changed: `tools/test.js`, `sts/js/tests/tests.js`, `HANDOFF.md`, `docs/TESTING.md`, `NEXT-STEP.md`.

Team up: only Teams with a live generator count (29 December 2026; `npm test` 1610 tests, 0 failed)
- Input `craft.inTeam` is now `craft.inGeneratorTeam`: a Delivery whose generator is destroyed can team up again.
- Which generators are free is unchanged. Added one ED S61 test.

Pinned tooltip closed at once (29 December 2026; `npm test` 1610 tests, 0 failed)
- A click or tap on a part tile or weapon group pinned its tooltip, then the combat screen gave focus back to the map and the
  tooltip closed. The focus now stays on a trigger whose tooltip is pinned (`STS.ui.tooltip.pinnedOn`).
- `tools/browser-check.py`: only the console, tooltip and highlight section of Desktop 1280 x 720 was run (25 passed, 0 failed).
- Files changed: `sts/js/ui/combat.js`, `sts/js/ui/tooltip.js`, `NEXT-STEP.md`.

Craft console: card wrapping and tooltip in the way (29 December 2026; `npm test` 1610 tests, 0 failed)
- The dock's scrollbar, coming and going, changed the panel's width by 15 px, so a fifth weapon card jumped between rows.
  Its place is now reserved (`scrollbar-gutter: stable`).
- A weapon card's unpinned tooltip lay over the next card and stayed under the pointer. The pointer now goes through it
  (`passThrough` in `ui/tooltip.js`); a pinned one is as before.
- `tools/browser-check.py`: changed the weapon group "stays under the pointer" check, added a scrollbar check. Only the console,
  tooltip and highlight section of Desktop 1280 x 720 was run (26 passed, 0 failed).
- Files changed: `sts/css/main.css`, `sts/js/ui/tooltip.js`, `sts/js/ui/weaponPanel.js`, `tools/browser-check.py`, `NEXT-STEP.md`.

Skirmisher: Hold long range uses Keep distance (29 December 2026; `npm test` 1612 tests, 0 failed)
- New planner `keepDistanceFromNearestEnemy` (D59) replaces the sampled move: nearest enemy in the evaluation radius,
  0.92 ("Standoff fraction") x longest mounted weapon range. The sampled point factors of the task are gone.
- Tests: ED S34 "point scoring prefers the standoff ring" removed; three tests of the new task added.
- Files changed: `sts/js/data/decisions.js`, `sts/js/sim/mind/role-skirmisher.js`, `sts/js/sim/mind/catalogue.js`,
  `sts/js/tests/ed-tests.js`, `docs/ai/AI.md`, `docs/ed/ACTIONS.md`, `docs/ed/DECISIONS.md`, `NEXT-STEP.md`.

Supply: Generator looks at enemies within 1.3 x their weapon range (29 December 2026; `npm test` 1627 tests, 0 failed)
- Was 2 x, in Supply: Marking (the curve now ends at 1.3) and in Relocate (`point.enemyReachShare` "ranges"; the 500u margin stays). D63.
- Files changed: `sts/js/data/decisions.js`, `sts/js/tests/ed-tests.js`, `docs/ai/AI.md`, `docs/ed/DECISIONS.md`, `NEXT-STEP.md`.

Skirmisher ranges and task queue actions (29 December 2026; `npm test` 1629 tests, 0 failed; no browser check, owner's instruction)
- Fire range is 0.92 x, kept distance 0.87 x the longest weapon range; new role setting `fireRangeFraction`. D64.
- The task queue shows the ordered actions (`sim.orderText`, recorded on the task through `actions.hooks.ordered`).
- Files changed: `sts/js/data/decisions.js`, `sts/js/sim/actions.js`, `sts/js/sim/describe-actions.js`,
  `sts/js/sim/mind/{role-skirmisher,tasks,describe}.js`, `sts/js/ui/combat.js`, `sts/js/tests/ed-tests.js`, `docs/ai/AI.md`, `docs/ed/DECISIONS.md`, `NEXT-STEP.md`.

Supply: Generator: Assess Position reworked (29 December 2026; `npm test` 1630 tests, 0 failed; no browser check, owner's instruction)
- D65. One Ordering goal, movement tasks `pullAway` and `closeInHop`. New marker type `closingIn`; six new role settings (`closeIn...`).
- `[Projectile pre-launch] the aiming laser` failed once during the work and passed on reruns.
- Files changed: `sts/js/data/decisions.js`, `sts/js/sim/mind/{role-supply,plans-move,catalogue}.js`, `sts/js/tests/ed-tests.js`,
  `docs/ai/AI.md`, `docs/ed/DECISIONS.md`, `NEXT-STEP.md`.

Supply: Generator: sensing limits and UI texts (29 December 2026; no browser check, owner's instruction)
- Far supply markers are a direction only; Pull away counts only enemies in the radius; new setting `closeInStartShare`, `closeInStopShare` now 0.55.
- Goals and tasks have an optional `description` ({p:..}, {a:..}, {startAt}, {stopAt} filled per craft); Assess Position shows a live "Closing in now" line.
- Files changed: `sts/js/data/decisions.js`, `sts/js/sim/mind/{role-supply,describe,validate,catalogue}.js`, `sts/js/ui/combat.js`,
  `sts/js/tests/ed-tests.js`, `docs/ai/AI.md`, `docs/ed/DECISIONS.md`, `NEXT-STEP.md`.
- `npm test`: 1633 tests, 0 failed.

Assess Position shown like other goals (29 December 2026; `npm test` 1632 tests, 0 failed)
- Removed the explanatory texts of Assess Position, Pull away and Hop closer, and the "Closing in now" line. Behaviour is unchanged.
- Removed with them: the `description` field of goals and tasks, `mind.fillText`, `mind.goalStatus`, `mind.textValues` and the one test of these texts.
- Files changed: `sts/js/data/decisions.js`, `sts/js/ui/combat.js`, `sts/js/sim/mind/{describe,role-supply,validate}.js`, `sts/js/tests/ed-tests.js`,
  `docs/ai/AI.md`, `docs/ed/DECISIONS.md`, `NEXT-STEP.md`.

One supply zone search; Artillery Caution (29 December 2026; no browser check, owner's instruction)
- D70: one search within 900u (`around.radius` in `energyDeliveryMark`); `wideRadius` and the second search are removed.
- Fixed: Combat: Artillery recognised no enemy artillery unless Caution was set; it now reads the effective Caution.
- Measured over 200 seeds, 20 points: with no enemy the zone is within 130u (converter range) of the ally in need 70 times (was 155).
  Open: the owner has not decided whether to use more points for this task.
- Saved fleets or role files that override `a:placeSupplyZone/wideRadius` are refused as an unknown setting.
- Files changed: `sts/js/sim/mind/{role-supply,role-artillery}.js`, `sts/js/data/decisions.js`, `sts/js/tests/ed-tests.js`,
  `docs/ai/AI.md`, `docs/ed/DECISIONS.md`, `NEXT-STEP.md`.

Procedure for AI role work (29 December 2026; documentation and tools only, `npm test` not run, owner's instruction)
- D71 (what a goal is, `AI.md` 5.0), D72 (approval gate and reporting, `AI.md` 2.6). New `docs/ai/PROCEDURE.md` and `SENSING.md`.
- New `tools/sensing.js` (also a check inside `tools/test.js`, not yet run there) and `tools/role-audit.js`. Game code unchanged.
- Open: Combat: Detachment does not follow 5.0 (attack task inside its movement goal); other roles not reviewed.
- Files changed: `CLAUDE.md`, `docs/ai/{AI,NEW-ROLE,PROCEDURE,SENSING}.md`, `docs/ed/DECISIONS.md`, `tools/{sensing,role-audit,test}.js`,
  `package.json`, `NEXT-STEP.md`.

Owner's request (30 December 2026): balance file "My balance" as built-in values (C2 Large Cannon only, D76); Launch Demo plays "Demo Candidate3".
Owner's request (30 December 2026): Artillery fires from 85% of weapon range; "Minimum energy to fire" per craft, 1% on the demo's Artillery (D77).
Owner's request (30 December 2026): Artillery role rebalance (D78); no balance change.

Hangar step 8: take in cycle (30 December 2026; `npm test` 1735 tests, 0 failed; no browser check, no screen changes)
- See `docs/HANGAR-PLAN.md`, "Step 8", for the choices to check. No order sets a hangar to take in yet (step 14).
- Files changed: `sts/js/sim/hangar.js`, `sts/js/tests/ed-tests.js`, `docs/HANGAR-PLAN.md`, `NEXT-STEP.md`.

Hangar step 9: deploy cycle (30 December 2026; `npm test` 1748 tests, 0 failed; no browser check, no screen changes)
- See `docs/HANGAR-PLAN.md`, "Step 9", for the choices to check. No order sets a hangar to deploy yet (step 14).
- Fixed from step 8: a take in target at exactly the maximum distance could count as out of range through rounding.
- Files changed: `sts/js/sim/hangar.js`, `sts/js/tests/ed-tests.js`, `docs/HANGAR-PLAN.md`, `NEXT-STEP.md`.

Hangar step 10: list editing (30 December 2026; `npm test` 1756 tests, 0 failed; no browser check, no screen changes)
- See `docs/HANGAR-PLAN.md`, "Step 10", for the choices to check. Nothing in the game calls the three functions yet (steps 14 and 21).
- Files changed: `sts/js/sim/hangar.js`, `sts/js/tests/ed-tests.js`, `docs/HANGAR-PLAN.md`, `NEXT-STEP.md`.

Hangar step 11: carrier destroyed, damaged, disabled, offline, switched off (30 December 2026; `npm test` 1768 tests, 0 failed; no browser check, no screen code changed)
- See `docs/HANGAR-PLAN.md`, "Step 11", for the choices to check.
- Changed test: `[Hangar list editing] a hangar without an order, on a wreck or aboard is not edited` (a destroyed carrier's list is now empty).
- Files changed: `sts/js/sim/{hangar,world,energy,combat-view,describe-actions,observe}.js`, `sts/js/sim/mind/plans-marker.js`,
  `sts/js/tests/ed-tests.js`, `docs/HANGAR-PLAN.md`, `NEXT-STEP.md`.

Hangar step 12: bloom aboard (30 December 2026; `npm test` 1779 tests, 0 failed; no browser check, no screen changes)
- See `docs/HANGAR-PLAN.md`, "Step 12", for the choices to check.
- Files changed: `sts/js/sim/{damage,hangar,observe}.js`, `sts/js/tests/ed-tests.js`, `docs/HANGAR-PLAN.md`, `NEXT-STEP.md`.

Hangar step 13: victory and runner counts (30 December 2026; `npm test` 1788 tests, 0 failed; no browser check, no screen changes)
- See `docs/HANGAR-PLAN.md`, "Step 13", for the choices to check. This ends the plan's simulation steps; step 14 is the orders.
- Files changed: `sts/js/sim/{observe,runner}.js`, `sts/js/tests/ed-tests.js`, `docs/HANGAR-PLAN.md`, `NEXT-STEP.md`.

Hangar step 14: take in and deploy orders (30 December 2026; `npm test` 1803 tests, 0 failed; no browser check, no screen changes)
- See `docs/HANGAR-PLAN.md`, "Step 14", for the choices to check. No screen gives these orders yet (steps 15 and 16).
- Files changed: `sts/js/sim/{actions,hangar}.js`, `sts/js/tests/ed-tests.js`, `docs/HANGAR-PLAN.md`, `NEXT-STEP.md`.

Hangar step 15: command table rows and task list text (30 December 2026; `npm test` 1815 tests, 0 failed; no browser check, no screen code changed)
- See `docs/HANGAR-PLAN.md`, "Step 15", for the choices to check. Take in can now be ordered in debug mode; Deploy here is step 16.
- Files changed: `sts/js/sim/{actions,describe-actions,hangar}.js`, `sts/js/tests/ed-tests.js`, `docs/HANGAR-PLAN.md`, `NEXT-STEP.md`.

Hangar step 16: Deploy here (30 December 2026; `npm test` 1827 tests, 0 failed)
- See `docs/HANGAR-PLAN.md`, "Step 16", for the choices to check.
- Browser: a temporary script gave a demo craft a hangar with cargo and used Deploy here and Place marker at 1280 x 720, 390 x 780 and
  780 x 360 (right click in all three; long press not tried). `tools/browser-check.py` was not run.
- Files changed: `sts/js/sim/describe-actions.js`, `sts/js/ui/{combat,targetMenu}.js`, `sts/css/main.css`, `sts/js/tests/ed-tests.js`,
  `docs/HANGAR-PLAN.md`, `NEXT-STEP.md`.

Hangar step 17: console view model (30 December 2026; `npm test` 1838 tests, 0 failed; no browser check)
- See `docs/HANGAR-PLAN.md`, "Step 17", for the choices to check. Step 18 draws the cards.
- The build grid now shows a hangar's two tiles (before, it showed none); not looked at in a browser.
- Files changed: `sts/js/sim/{combat-view,hangar}.js`, `sts/js/tests/ed-tests.js`, `docs/HANGAR-PLAN.md`, `NEXT-STEP.md`.

Hangar step 18: hangar card, tiles, Constructor and lobby (30 December 2026; `npm test` 1838 tests, 0 failed)
- See `docs/HANGAR-PLAN.md`, "Step 18", for the choices to check.
- `tools/browser-check.py`, run in five parts: 263 passed, 1 failed. "all five phases are in one list" (projectile constructor) fails the
  same way without this step's changes.
- Seen in Chromium with a temporary script (hangars added to the demo): card, tiles and tooltips at 1280 x 720, 390 x 780 and 780 x 360;
  Constructor and lobby at 1280 x 800 and 390 x 780.
- Files changed: `sts/js/ui/{weaponPanel,componentGrid,lobby}.js`, `sts/css/main.css`, `docs/HANGAR-PLAN.md`, `NEXT-STEP.md`.

Hangar step 19: interactive tooltip (30 December 2026; `npm test` 1838 tests, 0 failed)
- See `docs/HANGAR-PLAN.md`, "Step 19", for the choices to check.
- `tools/browser-check.py`, run in five parts: 263 passed, 1 failed ("all five phases are in one list", as before step 18). It has no checks
  for the interactive tooltip; step 27 or earlier should add them.
- The new mode was tried in Chromium with temporary scripts: mouse and keyboard at 1280 x 720, touch at 390 x 780 and 780 x 360.
- Files changed: `sts/js/ui/{tooltip,weaponPanel,componentGrid}.js`, `sts/css/main.css`, `docs/HANGAR-PLAN.md`, `NEXT-STEP.md`.

Hangar step 25 and wrecks (30 December 2026; `npm test` 1841 tests, 0 failed; `tools/browser-check.py` 263 passed, 1 failed, run in five parts)
- See `docs/HANGAR-PLAN.md`, "Step 25", for the choices to check. Wrecks: `DECISIONS.md` D80.
- The one failure is "all five phases are in one list" (projectile constructor), as before.
- Seen with temporary scripts at 1280 x 720: clicking and right-clicking a wreck; a bloom stored, released and consumed aboard; a charge
  following the carrier. Not tried: touch on a wreck, nested carriers in the browser, a real GPU.
- Seen on the step 24 code too: with a craft chosen, software Chromium can draw the upper part of the map white.
- Next: step 26 (documentation).

Hangar step 26, documentation, and the phase list check (30 December 2026; `npm test` 1841 tests, 0 failed; `tools/browser-check.py` 261 passed, 3 failed, one run)
- Rules written: `documentation.md` 5.1, 5.4, 8.11, 8.13 (new), 3.6; `ed/ACTIONS.md` (Hangar orders); `ed/DECISIONS.md` D81; `HANDOFF.md`.
- The browser check for the projectile phase list now compares the exact list of sections (the five phases, then asteroid impact). It passes.
- Failed: "Escape shuts the drawer, focus on its button" (at 390 x 844 and 844 x 390) and "danger zones are a disc and a ring at both radii of every craft". No game code changed in this step. They are not among the failures of the step 25 run (in five parts); the cause is not known.
- Files changed: `tools/browser-check.py`, `docs/documentation.md`, `docs/ed/ACTIONS.md`, `docs/ed/DECISIONS.md`, `docs/HANGAR-PLAN.md`,
  `HANDOFF.md`, `NEXT-STEP.md`.
- Next: step 27 (full check and package), including the three failures and the missing checks for the interactive tooltip.

Hangar step 27 (30 December 2026; `npm test` 1841 tests, 0 failed; `tools/browser-check.py` 291 passed, 0 failed, one full run)
- The three failures of step 26 were faults in the check, not in the game. Drawer: after a tap the game gives focus back to the map a moment
  later, and the check focused a row before that; it now waits. Danger zones: a craft destroyed in that fight has none, correctly; the
  check now restarts and pauses the battle first.
- New checks for the hangar popup: order list, cargo and tiles (mouse, keyboard, touch).
- Still fails now and then, by itself, in "Decision explanations" (the battle there differs from run to run; causes not looked for):
  "a map object can be pointed at" (mouse), "the popup follows zoom" (mouse), "Escape releases it, focus goes back" (touch).
  The first used to stop the whole script; it now only skips the rest of its part.
- The full browser check now takes more than 10 minutes' worth of one call here: run it in the background.
- Files changed: `tools/browser-check.py`, `docs/HANGAR-PLAN.md`, `HANDOFF.md`, `NEXT-STEP.md`.

Artillery energy sources, dynamic-opacity lines, craft popup (31 December 2026; `npm test` 1848 tests, 0 failed; `tools/browser-check.py` 291 passed, 0 failed, run in five parts)
- D82: new measurements `craft.energySourceInArea`, `point.energySourceDistance`, planner `keepDistanceFromEnergySource`, task Go recharge at a source.
- Dashed lines (map, console, debug menu, explanation curve, menu picture) now pulse (`fxMath.linePulse`, `css/main.css`).
- Craft popup lists assigned markers and role labels; it is now an interactive tooltip (`ui/craftConsole.js`). Not on small screens, which have no popup.
- The new popup and line checks were run from a temporary script and are not in `tools/browser-check.py`.


Line pulse 1.3 s -> 2.6 s (31 December 2026; `npm test` only, no browser check, owner's instruction).

C3 Artillery: dissipating trail and fly-past property (31 December 2026; `npm test` 1850 tests, 0 failed; C3 preview looked at, no full browser check)
- Then: ribbon setting `zigTime` (time to full zig-zag, slow start); C3: zigzag 8, kink 5, spread 4, breakup 0.4, zigTime 20.
- New ribbon settings `zigzag`, `kink`, `spread`, `breakup` (`view/phaseFx.js`), and projectile properties `passMin`, `passMax` (percent of maximum range).
- Standard projectile files hold the new settings. A C3 Artillery saved in the browser keeps the old look until Reset to standard.

## Neon 5 (energy bolt)

- New travel effect `neonbolt` (`js/view/boltFx.js`, rows in `data/projectile-format.js`, played by `createTravelFx` in `view/phaseFx.js`) and the standard projectile `sts/projectiles/neon_5.json`.
- Its trail and sparks stay for `trailFade` (10 s) after they are laid. The shot's slot stays taken that long; with all 64 slots taken the engine reuses one and that trail is cut.
- Contact and exit effects are those of Neon projectile 4, recoloured.

## Neon 5 (energy bolt)
- New travel effect `neonbolt`: `sts/js/view/boltFx.js`, settings in `data/projectile-format.js`, played by `view/phaseFx.js`.
- Projectile: `sts/projectiles/neon_5.json`. Contact and exit phases come from Neon projectile 4, recoloured.
- Head and tail follow the three.js demo; the tail is 20 long (demo 9). The trail and its sparks last `trailFade` (10 s).
- Game Bloom is weaker than the demo's, so wider halos and arc glow stand in for it.
- A shot keeps its slot while its trail lasts. Above 64 shot slots the oldest trails are cut.
- Not run: `tools/browser-check.py` (owner asked to skip it). Performance with many shots is not measured.
- Motion fix: waves about 3x larger and faster, arcs blend between shapes, the lasting trail drifts and stays hidden under the live tail.
  New `neonbolt` settings (Projectile travel): domeInner, domeOuter, tailWave, warmWave, arcWave, arcSmooth, waveSpeed, waveLength,
  sparkSpread, trailWave, trailDrift, trailStart. Not checked on screen.
- Sparks fix: all sparks stay where they are left and fade over trailFade; the set that rode with the head is gone. New settings: sparkSize, sparkDrift. Not checked on screen.

## Neon 5: moving and left-behind parts separated
- Carried: core, halos, bow domes, a hot neck (`neck`, 3.5 u) and three small arcs.
- Left on the path: one set of strands (main tail, violet glow, two warm streaks, haze) that cools, thins and breaks up with age,
  arcs (`arcEvery`, `arcLife`) and sparks. `minPx` keeps a far trail visible.
- Retired settings: length, trailStart, warmWave.
- Not run: `tools/browser-check.py` (owner asked to skip it). Look and frame rate not checked on screen.

## Neon bolt split, steps 1 and 2 (docs/NEON-BOLT-SPLIT-PLAN.md)
- `view/flightPath.js`: one path and one set of strand samples per shot, shared by the effects that follow the flight.
- New travel effects `wake` (`view/wakeFx.js`), `bowwave` (`view/bowWaveFx.js`) and `arcs` (`view/arcsFx.js`); shared
  ribbon code in `view/fxRibbon.js`. `neonbolt` is now built from them, plus its own core, halos, neck and sparks.
- Tests: 4 flight path tests added; the list of effect types updated.
- Not run: `tools/browser-check.py` (owner asked to skip it). Shaders not compiled in a real browser.

## Neon bolt split, steps 3 and 4
- New travel effects `plasmacore`, `neck` and `wakesparks`; `halo` gained `jitter` and `shape`; `wake` gained `start`.
- `neonbolt` and `view/boltFx.js` are removed. Neon 5 is 19 travel effects plus its smoke lighting.
- A saved or imported `neonbolt` is turned into those effects when read (`data/projectile-format.js`, `expandNeon`).
- The limit of effects per phase went from 16 to 48.
- At impact the four halos now vanish at once; before they faded over 0.25 s.
- Tests: 3 conversion tests added; the effect type list updated; the two cannon files list the new halo settings.
- Not run: `tools/browser-check.py` (owner asked to skip it).

## Neon bolt split, step 5 (stopped at the plan's limit)
- `particles` in flight has `per` ('time', the default, or 'distance') and `perUnit` (particles per unit flown ÷ effect K),
  spread along the way covered each frame (`view/phaseFx.js`). The standard projectile files list both settings.
- `wakesparks` stays and Neon 5 is unchanged. The additive particle pool holds 6000 (3000 in the preview) and drops new
  particles when full; flashes, halos and hit sparks use it too.
- Measured in Chromium, misses only, shots 0.1 s apart, Neon 5 sparks moved to `particles`, peak particles (camera 150 / 500 / 1200 up):
  750 u: 1 shot 1019 / 570 / 325, 3 shots 3243 / 1642 / 1021, 6 shots full / 3388 / 1947.
  1900 u: 1 shot 1495 / 1194 / 860, 3 shots 3803 / 3424 / 2357, 6 shots full / full / 4896.
- Open: whether to lower the spark density or raise the pool (plan, open question 3).
- Tests: 4 per-distance emission tests added. `npm test` 1891, 0 failed; `tools/browser-check.py` 291 passed, 0 failed.

## Neon 6 (green energy bolt, upper-left of the sketch)
- Projectile `sts/projectiles/neon_6.json`. Contact and exit are Neon 5's, partly recoloured green.
- New travel effect `forks` (`view/forksFx.js`): branching lightning, on the head or left on the path (10 s, 256 kept).
- `wake` has `breakup` (default 1, as before; 0 keeps a smooth strand). `wakesparks` has `around` and `ignite` (default 0, as before).
- Looked at in the Projectiles preview (software renderer, misses only). `tools/browser-check.py`, battle and frame rate not checked.
