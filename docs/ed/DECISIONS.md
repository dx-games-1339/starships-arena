# DECISIONS (v2): the owner's rules and how the demo maps onto this game

Do not reopen a decision inside a step. If one blocks you, record it as carry-over and go on.
**[OWNER]** = stated by the owner. **[DEFAULT]** = chosen by the plan; the owner may change it.

## R. Rules

**R1. Every constant a role uses is configurable in the lobby. [OWNER]** No number that a role reads may be fixed in code: scores (also the -100 vetoes), curve points, thresholds, distances, ranges, lifetimes, timers, sample counts, caps, horizons. Balance can change at any time.
* Every such number lives in data, has a config key, appears in the lobby editor, and is read per craft through `STS.mind.num(craft, key)` or `STS.mind.defOf(craft, kind, id)` (S18, S32).
* Guard tests (S18): `js/sim/mind/*.js` holds no numeric literal other than 0, 1 and -1 (mathematical constants: end the line with `// math`); every number in the decision data reachable by a role appears in that role's schema.
* **[DEFAULT] Boundary:** numbers that are properties of the game (hull, weapon, shield, module statistics; offline and switching durations; shield regeneration; the thinking cycle) are not role constants. They stay in the Game Balance screen. A role logic that needs its own copy of one gets a role constant with that property as its default.

## A. Structure

**D1. Roles are the only decision system. [OWNER]** Every craft has at least one role; default `scout`. No backwards compatibility: the old orders (targeting, firing, fire threshold, movement, commands, AI order logic, lobby orders UI) and their tests are deleted (S02, S03). From S02 until S30 craft in a battle do nothing by themselves; this is expected.

**D2. Energy is always on. [OWNER]** No `energy` world option.

**D3. Hit and destruction model: the game's own. [OWNER]** No hit points. Shields (strength, integrity), static hull integrity, hit location, outcome table, conditions, Reactor Bloom and danger zones stay. "Damage" means weapon `impact`. **Accuracy uses the demo's curve [OWNER]:** 100 % up to preferred range, linear to 0 at maximum range, capped by visibility / preferred visibility. `group.hitChance` is `shotOdds(...).chance / 100`.

**D4. Weapon groups.** Every weapon is its own group, every Energy Converter too: `G1, G2, ...` over weapons in equipment order, then converters. Weapons stay in `craft.weapons`, converters go in `craft.converters`.

**D5. Teams.** The demo's `side` is `team`. Allies = same team. Markers are visible to the owning team only.

**D6. Where the demo used hit points. [OWNER]**

| Demo use | In this game |
|---|---|
| Imminent danger | enemy within safe distance **and** own shield fraction <= low-shield threshold (30 %). Hull damage does not count. A craft without a shield is never in danger. |
| Engage / Fall back "own hull damage" | the same curve on own shield fraction (Engage -50 at <= 30 % to 0 at >= 70 %; Fall back +50 to 0). No shield: **Engage -25, Fall back +25** ("Have no shield"). |
| "Target is damaged" bonuses | removed. "Allies fire at it" stays. |
| Strength (odds of winning) | **[OWNER, replaces the earlier rule]** `sqrt(strengthPoints x energyValue)`, where `strengthPoints` = hull cost + cost of every installed part (switched off or not), calculated from the craft each time it is needed. The same for built-in and loadout-file hulls. No role constant. |
| Kill chance, Danger (Hunt down) | hit chance x weapon impact over **60 s**, see D16. |

**D7. Shields.** **[OWNER]** A switched-off shield is subtracted from the ship's shield value: charge above the remaining capacity is lost at once (one shield: 0), and switching on again gives capacity that must be recharged. Several shields have diminishing returns and form one pool; switching one off leaves the others with the value they have on their own. **[OWNER]** No limit on the number of shields (slots still apply). With n shields switched on, each is worth 1 - 0.2 x (n - 1) of its stats (100, 80, 60, 40, 20%, 0 from six on), whatever its quality; this covers integrity, recharge and penetration strength (the pool uses the strongest, reduced the same way). Upkeep and recharge energy are not reduced. All shields off = no shield (no fraction reading). Fraction = `integrity / max`; no shield = no reading. Regeneration is the game's (30 s delay). An offline craft's shield absorbs nothing and keeps its stored integrity.

**D8. Hulls and slots: the demo's three hulls. [OWNER]** Firefly and Mole are replaced by Firefly, Raptor, Bastion with **exterior** and **interior** slots. **[OWNER]** Weapons use either kind, but all of one weapon's slots are of one kind (never 1 + 1). Shields, reactors and batteries are interior only. **[DEFAULT]** Energy Converters follow the weapon rule (spec: "a weapon or device"). Placement is automatic (`rules.placeSlots`). Hulls generate no energy.

| Hull | Ext / Int | Cost | Integrity | Visibility | Crossing s | Energy max | Move upkeep | Danger zones |
|---|---|---|---|---|---|---|---|---|
| firefly | 2 / 4 | 100 | 100 | 1000 | 300 | 100 | 0 | 100 / 250 |
| raptor | 4 / 5 | 200 | 200 | 1700 | 360 | 130 | 0.15 | 150 / 300 |
| bastion | 7 / 8 | 600 | 300 | 5200 | 400 | 140 | 0.2 | 200 / 350 |

**[DEFAULT]** crossing times (from the demo's speed ratios), Raptor/Bastion hit-location composition (hull 300 / 500, reactor 50 / 80) and jump data (kept, unused).

**D9. Components: the demo's c1 and c2 tiers. [OWNER]** Demo `damage` becomes `impact`, `fireInterval` becomes `cooldown`. All data, editable in the Game Balance screen.

| Weapon (either slot kind) | Slots | Cost | Range pref / max | Aim | Cooldown | Impact | Shot energy | Upkeep | Pref. visibility | Visibility + |
|---|---|---|---|---|---|---|---|---|---|---|
| c1_cannon | 1 | 30 | 200 / 450 | 10 | 20 | 25 | 16 | 0.05 | 2000 | 0.20 |
| c1_medium_cannon | 1 | 60 | 150 / 600 | 10 | 25 | 90 | 24 | 0.05 | 3400 | 0.40 |
| c1_large_cannon | 1 | 50 | 350 / 700 | 20 | 50 | 110 | 90 | 0.05 | 3400 | 0.60 |
| c2_small_cannon | 1 | 60 | 150 / 350 | 3 | 10 | 100 | 70 | 0.1 | 3100 | 0.20 |
| c2_medium_cannon | 1 | 80 | 350 / 750 | 20 | 50 | 560 | 400 | 0.2 | 8700 | 0.40 |
| c2_large_cannon | 1 | 120 | 500 / 900 | 25 | 90 | 1100 | 900 | 0.2 | 10000 | 0.60 |
| energy_converter | 2 | 40 | range 130 | 20 | - | - | 0 | 0 | - | - |

| Interior | Slots | Cost | Energy max | Generation | Upkeep | Regen energy | Shield strength / integrity |
|---|---|---|---|---|---|---|---|
| c1_shield | 2 | 40 | - | - | 0.15 | 0.1 | 40 / 120 |
| c2_shield | 5 | 300 | - | - | 0.1 | 0.1 | 250 / 600 |
| c1_reactor | 1 | 20 | 5 | 0.35 | - | - | - |
| c1_battery | 1 | 20 | 100 | - | - | - | - |
| c2_reactor | 4 | 800 | 0 | 4 | - | - | - |
| c2_battery | 3 | 40 | 1200 | - | - | - | - |
| medium_battery_array | 4 | 100 | 1600 | - | - | - | - |

**[DEFAULT], please check:** the shield **strength** values 40 and 250. The demo has no strength; this game's penetration formula needs one. Also: impact 25 against integrity 100 will rarely disable or destroy. S48 measures this and reports.

**D10. Coordinates.** Map origin bottom-left. The demo's centre becomes `(width/2, height/2)`. `borderDistance(p)` = distance to the nearest edge. Assumed enemy position = a point on the edge opposite the craft's start side: x = `width` if it started in the left half, else 0; y = `hashUnit(seed, craftId) x height`. Demo distances are kept as defaults (they are role constants, R1).

**D11. Time.** Tick 0.1 s, thinking cycle 15 s, per-craft offsets (`craft.think`). Energy once a second.

**D12. Movement and jumps.** Craft move with `orderMove`. **The jump code stays but nothing uses it [OWNER]**: S02 moves it to `sim/jump.js` with its tests; no UI offers it.

**D13. Commands and authority.** Commands are deleted.
* **Authority [OWNER]** (22 December 2026; replaces the earlier 0..2): a value on each craft, set by the player, from **0 to 3**. It replaces fleet rank. It can act as a multiplier on some goal evaluation factors, like caution, aggression and opportunism.
* **Caution, aggression and opportunism [OWNER]** (22 December 2026): they move from the role to the craft, in a second step after the authority change, to keep each change easy to check.
* **Built (A1):** authority is `config.authority` (default 1, `authorityDefault`), 0..3 in steps of 0.05, read in battle as `craft.authority`. It is kept through a role change and saved in loadout and scenario files. Fleet rank is gone; roster order only numbers the craft and places them. `flat` and `perObject` factors take `scaleBy` (as `curveOf`, `valueFrom` and `curveOfEach` did). Scout's marker placement curve still stops at 2.
* **Built (A2):** `config.caution`, `config.aggression` and `config.opportunism`, set, saved and kept like authority, read in battle as `craft.<name>`. They are no longer role constants; saves with a `c:caution`, `c:aggression` or `c:opportunism` override are refused (M6). All four craft values are described in one table, `decisions.craftValues`.
* **Range of the three [DEFAULT]:** 0 to 3 in steps of 0.05, default 1. The demo limits caution and aggression to 0..3 and gives opportunism no limit.

**D21. Evaluation radius. [OWNER]** A marker counts if its border reaches into the radius, even when its centre is outside (built). A craft can also detect some objects outside the radius: it then sets a destination on the radius border, in the object's direction, and moves toward it. Which objects, beyond markers, is open (section C).

**D22. Goals. [OWNER]** No goal is compulsory, including self preserving and power management.

**D23. AI authority. [OWNER]** (22 December 2026) In an AI fleet, the craft with the highest cost (hull plus equipment) gets the highest authority. Advanced fleet building is outside the scope of this work.
* Values are spread by cost: the most expensive craft of the fleet gets 3, the cheapest gets 1, the rest fall in proportion between (`1 + 2 x (cost - lowest) / (highest - lowest)`, rounded to the 0.05 step). If all cost the same, all get 3.

**D24. Settings and debug mode. [OWNER]** (22 December 2026) Task: `DBG-settings-debug-mode.md`.
* The main menu gets a Settings button. For now it holds two options: max FPS, and debug mode (a checkbox, on by default).
* In debug mode the player has some control over craft during a match (for example the Role dropdown, S44).
* The max FPS selector and the "Advanced" checkbox are removed from the match header.

**D25. Under cover. [OWNER]** (23 December 2026) `craft.inCover` follows the demo: true when the craft's centre is inside an asteroid field of the map (flying fields too; gas clouds are not cover). Cover markers have no effect on it. This replaces the line of step S39 that said otherwise.

**D26. Combat: Advanced is on hold. [OWNER]** (23 December 2026) The role is still work in progress and is not added for now. Steps S41 (estimates) and S42 (hunt down) are skipped, not cancelled. The role stays in the data, is not ready and is therefore not offered anywhere. D16, its role constants and the step files are kept for later. **[DEFAULT]** what needed S42 now follows S40 (F4, the debug mode task, S43, S45), S45 draws no `combatAdvanced`, and S49 documents seven roles.

**D14. Offline.** `craft.offlineUntil`. Offline: no movement, firing, transfer, shield absorption, thinking or upkeep; generation continues; task deadlines run.

**D15. Shot log.** `world.shotLog` from `ShotFired` (shooter, target, team, tick), kept 30 s.

**D16. Hunt down estimates. [OWNER: hit chance x impact, 60 s]** For a shooter and a horizon `T` = 60 s: `delivered = Σ weapons shots x p x impact`, `shots = 0 if T < aim, else floor((T - aim) / cooldown) + 1`, all scaled down if the shooter cannot pay for them.
* **Kill chance** = `delivered(me -> target) / (target's current shield integrity + target's hull integrity)`, `p` at my preferred range against the target's visibility. Scored by the curve 0 -> -20, 2 -> +20.
* **Danger** = `incoming = Σ delivered(enemy -> me)` for enemies within (my distance to the target) of the target; `p` at the distance from that enemy to my engagement point (on the line to the target, at my preferred range), against my visibility. Share = `(incoming - lo) / (hi - lo)` clamped to 0..1, `lo = 0.3 x own max shield`, `hi = 3 x (own shield + own hull integrity)`; scored 0 -> 0, 1 -> -80, times caution. Enemies count only until they fall to 20 % energy.
* The formulas' shape is **[DEFAULT]**; every number in them is a role constant.

**D17. Attack range.** An attack order carries `range`; the weapon holds while the target is farther than `min(range, max range)` (`weapon.holdRange`).

**D18. Tests against the demo.** Node only, skipped without the demo file. Compare with demo data **after** `tools/ed-owner-changes.js`.

**D19. Role change. [OWNER]** (22 December 2026)
* In a match, in debug mode, the user sees a Role dropdown on a craft and can switch it to any existing role at any moment. S43 builds the mechanism, S44 the dropdown.
* Debug mode does not exist yet. It is added as a separate task after S42 (`ROLE-BUILDER.md`).
* Later, special tasks will let a craft switch the roles of other craft. Their rules (who, when, to whom, which role, and whether it changes back) are not defined and are not part of S44.

**D20. The decision UI is ported. [OWNER: very important]** The player can see how craft think, as in the demo: goals, tasks and queues (S46), markers and radius (S47), sample points and candidates with scores on the map (S46a), their factors and how each was computed (S46b), past decisions and the next one (S46c). Looking never changes the battle. **[DEFAULT]** any craft of either team can be inspected while watching.

**D27. Role change. [OWNER]** (23 December 2026, replaces the S43 default) A role change does not affect anything in the state of the craft. It only applies to new decisions, made from the craft's next thinking cycle on. Tasks already placed, targets, markers, energy, switched-off parts, movement and memory stay as they are.
* **[DEFAULT]** How it is built: the order is held as `craft.mind.nextRole` and applied right before the craft's next thought (`applyNextRole`, `sim/mind/state.js`), when `RoleChanged` is emitted. The last order wins; ordering the current role withdraws it. A task keeps the role and radius it was decided with until it ends, so its cancel rules and supply marker sizes do not change.
* **[DEFAULT]** (S43, unchanged) An order between craft needs authority at least `orderAuthorityMargin` (0.5) above the target's.

**D28. Settings screen (DBG). [OWNER]** (23 December 2026) Three options: Debug (on by default), Max FPS for the whole game, Display map grid (off by default; grid and distance labels in battle scenes). The match screen has no "Advanced" option and no advanced settings: the statistics line, camera panel (with the saved start pose) and graphics quality selector are removed. Automatic quality lowering stays. **[DEFAULT]** The grid setting covers deployment as well as combat, and sets the start value of the Grid box on the map preview; the Constructor's editors are unchanged.

## E. Actions (amendment, `ACTIONS.md`). [OWNER] unless marked

**D29. Actions govern execution.** Tasks map to one or more actions (or none, when holding). Actions are stored on the craft and run until something removes them. A task removes its actions when it ends or is aborted. Holding or stopping is not an action: it is the absence of a movement action. Switching parts on and off and placing markers **are** actions. Jump is a placeholder.

**D30. Manual command UI.** In debug mode: left click selects a ship; right click on another ship opens a table. Actions are in one row (their number is fixed and known); assignees (weapon groups, converters, later components) are in one column (their number is arbitrary). The player clicks the cell where they cross; cells may show hit chance, distance and similar. Actions do not tell allies from enemies.
* There are five shoot actions: unconditional, at distance Y, at hit chance Y, Y times (shots fired), **until Y hits**; and two transfers.

**D31. The AI is unchanged.** It gets no new restraint because of manual orders. A new role **Idle** does nothing and is used on ships the player commands (roles can be switched in debug mode, D27).

**D32. Cancel.** The UI lets the player cancel a task. **[DEFAULT]** Also a manual action, which has no task and may never end; debug mode only.

**D33. Waiting.** Unmet conditions make an action wait (the weapon keeps aiming); offline or a switched-off part pauses it. A transfer started out of range waits and ends only after the target was in range and left.
* **[DEFAULT]** One action per movement, weapon, converter, power and marker slot; a new one replaces the old. A manual order ends the tasks of that component (otherwise a queued task would undo it); a later AI task replaces the manual action.

**D34. [DEFAULT]** Right click on empty space: move, jump (disabled), place marker. Right click on the selected ship: switch parts. Long press on touch. Parameters are typed in the popup.

**D35. [DEFAULT]** The code's former "actions" are renamed **planners**; data field names and config keys stay.

**D36. Craft stats. [OWNER]** (after S44e) Thinking cycle length, decisions per cycle, intelligence, evaluation radius (formerly the role radius) and default task deadline are stats of the craft, not of the role. Like the other craft values they are set per craft (`config.<name>`, `decisions.craftValues`), saved in loadout and scenario files and unchanged by a role change.
* **[DEFAULT]** Values: `thinkCycle` 15 s (0.1 to 600), `decisionsPerCycle` 1 (1 to 10), `intelligence` 20 (1 to 200), `evaluationRadius` 1000 (100 to 5000), `defaultTaskDeadline` 60 s (1 to 3600). The roles used to give radii of 1000 (Scout, Idle), 1200 (Basic, Detachment), 1500 (Skirmisher), 2200 (Screening), 2500 (Advanced) and 2750 (both supply roles).
* **[DEFAULT]** Several decisions: made one after another at the same tick, each seeing the result of the one before. A later one repeats no task (same task and weapon group) and replaces nothing placed in this cycle. If the winning goal has nothing new, the next eligible goal is tried. The first decision has no such fallback. The cycle ends at the first decision that places nothing.
* Old saves and role files that hold these as role settings are refused (M6). This replaces the thinking cycle of R1 and D11 as a game rule.

## B. Demo quirks: all copied unchanged [OWNER]

9.1 "Switch off idle parts" can never run (-200) · 9.2 nothing switches parts back on (except converters) · 9.3 recharging ships waste cycles · 9.4 Self preserving peaks at 80 · 9.5 converters keep no reserve · 9.6 the `override` flag is unused · 9.7 "being fed" ignores converter state · 9.8 a score of exactly 0 is a coin flip · 9.9 Combat: Advanced placeholder goals never win.
Mark them in code with `// DEMO-QUIRK 9.n`. Their numbers are still editable (R1).

**Final status at 1.1.0 (S49).** All nine are still in the game.

| Quirk | Status | Where |
|---|---|---|
| 9.1 | Kept: the task's best sum is -70 before impulse | `t:powerOff` factor `debugReasons` in `data/decisions.js`; test in `tests/ed-tests.js` |
| 9.2 | Kept for roles (only converters are switched on). Debug mode can switch any part | `mind/role-supply.js`, `sim/actions.js` |
| 9.3 | Kept | shared goals in `data/decisions.js` |
| 9.4 | Kept: 25 + 55 | goal `selfPreserve` |
| 9.5 | Kept | `sim/converter.js` |
| 9.6 | Kept: `override` is in the data and read by nothing | marked in `sim/energy.js` |
| 9.7 | Kept | marked in `mind/inputs-craft.js` |
| 9.8 | Kept: a score must be above 0 after impulse | `mind/think.js` |
| 9.9 | Kept; Combat: Advanced cannot be chosen (D26) | role data |

Only 9.6 and 9.7 carry the `// DEMO-QUIRK` mark in code; the rest live in data or are absences.

## C. Open questions for the owner

1. **Role-switching tasks (later, D19):** who gives the order, when, to whom, which role, and does the craft change back?
   *Done meanwhile:* the order rule and role change exist (`mind/orders.js`). No role gives orders, nothing changes back; only the debug dropdown changes a role.
2. D9: are the shield strength values (40, 250) right?
   *Done meanwhile:* used as given; editable on the Game Balance screen.
3. R1 boundary: is it right that hull and weapon statistics stay in the Game Balance screen and are not repeated in the lobby?
   *Done meanwhile:* yes, built that way. Loadout files carry their own hull numbers.
4. D13: Scout's marker placement curve stops at authority 2. Should it be extended to 3?
   *Done meanwhile:* not extended. Authority 2 to 3 all add the same +30.
5. D21: which objects outside the radius, beyond markers that reach into it, should craft move toward?
   *Done meanwhile:* no detection of other craft outside the radius. A craft can still head for the last contact it remembers or the map centre.
6. (Answered, D28.) D24: the other controls behind "Advanced" are removed.

Raised during the build and also waiting:

7. The 25-minute draw (D37) is not built into the game screen.
8. The balance proposals and possible role defects in `BALANCE-NOTES.md`.
9. The default evaluation radius (1000) is much smaller than the supply and screening roles had before D36.
10. A task that expires releases its weapon, so choosing the same target again aims anew.
11. The game data gives no aim multiplier to any weapon, so the reactor hit chance depends on the hull only.
12. Jumping is not available: the jump action is refused (D12), although hull jump statistics are in the data.

**D37. Match length. [OWNER]** (24 December 2026, at S48) A battle is not supposed to end with one side winning every time. In the final version a match that lasts 25 minutes is a draw, and that result is acceptable. The headless runner caps at 25 minutes and counts it as a draw. **Not built yet:** the game screen has no time limit.

**D29. Who thinks. [OWNER]** Only a disabled, offline (D14) or destroyed craft (also one consumed by its Reactor Bloom) stops thinking. Damaged and jumping craft think. A task the craft cannot carry out stays queued until it can, or until its deadline or a cancel rule ends it. **[DEFAULT]** A craft in a Reactor Bloom countdown still exists, so it thinks unless it was disabled before.

## M. Merge of the ship loadout branch (MG1 to MG7)

**M1. Scenario battles. [DEFAULT]** Merged before the other roles exist. Ships can take any ready role, which until S33 is Scout only, so a scenario may run without a winner.

**M2. Slots of custom ships. [DEFAULT]** Two numbers, exterior and interior, as on the built-in hulls (D8).

**M3. Square asteroid fields. [DEFAULT]** Drawn square; the visibility rule uses the circle inside the square (radius = half the size), as on the branch.

**M4. Reactor Bloom and force wave on a scenario map. [DEFAULT]** Looks only: no damage to craft, as on the branch.

**M5. Rock counts. [DEFAULT]** The branch's counts, about six times the old ones. Frame draw time on a software renderer, whole Asteroid Field, paused: 2713 rocks about 52 ms, 450 rocks about 46 ms, no rocks 43 ms. Not measured on a real GPU.

**M6. Older saves. [OWNER]** No backwards compatibility. Balance files, loadouts and scenarios in an old form may be refused; no converters or workarounds.

