# Owner decisions

The owner's rules. **[OWNER]** = stated by the owner. **[DEFAULT]** = chosen during the build; the owner may change it. On craft behaviour, `docs/ai/AI.md` has higher authority than this file.

## R. Rules

**R1. Every constant a role uses is configurable in the lobby. [OWNER]** No number that a role reads may be fixed in code: scores (also the -100 vetoes), curve points, thresholds, distances, ranges, lifetimes, timers, sample counts, caps, horizons. Balance can change at any time.
* Every such number lives in data, has a config key, appears in the lobby editor, and is read per craft through `STS.mind.num(craft, key)` or `STS.mind.defOf(craft, kind, id)`.
* Guard tests: `js/sim/mind/*.js` holds no numeric literal other than 0, 1 and -1 (mathematical constants: end the line with `// math`); every number in the decision data reachable by a role appears in that role's schema.
* **[DEFAULT] Boundary:** numbers that are properties of the game (hull, weapon, shield, module statistics; offline and switching durations; shield regeneration; the thinking cycle) are not role constants. They stay in the Game Balance screen. A role logic that needs its own copy of one gets a role constant with that property as its default.

## A. Structure

**D1. Roles are the only decision system. [OWNER]** Every craft has a role; the default is `scout`.

**D2. Energy is always on. [OWNER]** No `energy` world option.

**D3. Hit and destruction model: the game's own. [OWNER]** No hit points. Shields (strength, integrity), static hull integrity, hit location, outcome table, conditions, Reactor Bloom and danger zones stay. "Damage" means weapon `impact`. **Accuracy curve [OWNER]:** 100 % up to preferred range, linear to 0 at maximum range, capped by visibility / preferred visibility. `group.hitChance` is `shotOdds(...).chance / 100`. **Hits during a Reactor Bloom [OWNER]:** a blooming craft changes state as any other: it can be Damaged or Disabled (the countdown is not affected) or Destroyed (no bloom any more). An ordinary explosion's small zone Damages it too.

**D4. Weapon groups.** By default every weapon is its own group: `G1, G2, ...` over weapons in equipment order. The Constructor's Scenario settings can put weapons of a ship in the same group, under any group number (`weaponGroups` on the scenario ship: one number per equipment item, 0 for what is not a weapon); such a group gets one task, one target and one row in the command table. Every Energy Converter is its own group, numbered after the weapon groups. Weapons stay in `craft.weapons`, converters go in `craft.converters`.

**D5. Teams.** A side is a `team`. Allies = same team. Markers are visible to the owning team only.

**D6. Shields stand in for hit points. [OWNER]**

| Rule | In this game |
|---|---|
| Imminent danger | enemy within safe distance **and** own shield fraction <= low-shield threshold (30 %). Hull damage does not count. A craft without a shield is never in danger. |
| Engage / Fall back "own hull damage" | the same curve on own shield fraction (Engage -50 at <= 30 % to 0 at >= 70 %; Fall back +50 to 0). No shield: **Engage -25, Fall back +25** ("Have no shield"). |
| "Target is damaged" bonuses | removed. "Allies fire at it" stays. |
| Strength (odds of winning) | **[OWNER, replaces the earlier rule]** `sqrt(strengthPoints x energyValue)`, where `strengthPoints` = hull cost + cost of every installed part (switched off or not), calculated from the craft each time it is needed. The same for built-in and loadout-file hulls. No role constant. |
| Kill chance, Danger (Hunt down) | hit chance x weapon impact over **60 s**, see D16. |

**D7. Shields.** **[OWNER]** A switched-off shield is subtracted from the ship's shield value: charge above the remaining capacity is lost at once (one shield: 0), and switching on again gives capacity that must be recharged. Several shields have diminishing returns and form one pool; switching one off leaves the others with the value they have on their own. **[OWNER]** No limit on the number of shields (slots still apply). With n shields switched on, each is worth 1 - 0.2 x (n - 1) of its stats (100, 80, 60, 40, 20%, 0 from six on), whatever its quality; this covers integrity, recharge and penetration strength (the pool uses the strongest, reduced the same way). Upkeep and recharge energy are not reduced. All shields off = no shield (no fraction reading). Fraction = `integrity / max`; no shield = no reading. Regeneration is the game's (30 s delay). An offline craft's shield absorbs nothing and keeps its stored integrity.

**D8. Hulls and slots: three hulls. [OWNER]** The hulls are Firefly, Raptor and Bastion, with **exterior** and **interior** slots. **[OWNER]** Weapons use either kind, but all of one weapon's slots are of one kind (never 1 + 1). Shields, reactors and batteries are interior only. **[DEFAULT]** Energy Converters follow the weapon rule ("a weapon or device"). Placement is automatic (`rules.placeSlots`). Hulls generate no energy.

| Hull | Ext / Int | Cost | Integrity | Visibility | Speed u/s | Energy max | Move upkeep | Danger zones |
|---|---|---|---|---|---|---|---|---|
| firefly | 2 / 4 | 100 | 100 | 1000 | 16.7 | 100 | 0 | 100 / 250 |
| raptor | 4 / 5 | 200 | 200 | 1700 | 13.9 | 130 | 0.15 | 150 / 300 |
| bastion | 7 / 8 | 600 | 300 | 5200 | 12.5 | 140 | 0.2 | 200 / 350 |

**[OWNER]** flat hull speeds (25 December 2026; set to the former Open Space speeds). **[DEFAULT]** Raptor/Bastion hit-location composition (hull 300 / 500, reactor 50 / 80) and jump data (kept, unused).

**Visibility from fire (27 December 2026). [OWNER]** Flat points per shot that add up (table below), fading in steps after 90 / 45 / 20 / 20 quiet seconds (`documentation.md` 8.8.2). Later visibility-increasing actions go through `STS.sim.addVisibility` and restart the quiet time.

**D9. Components: c1 and c2 tiers. [OWNER]** All data, editable in the Game Balance screen.

| Weapon (either slot kind) | Slots | Cost | Range pref / max | Aim | Cooldown | Impact | Shot energy | Upkeep | Pref. visibility | Visibility + |
|---|---|---|---|---|---|---|---|---|---|---|
| c1_cannon | 1 | 30 | 200 / 450 | 10 | 20 | 25 | 16 | 0.05 | 2000 | +100 |
| c1_medium_cannon | 1 | 60 | 150 / 600 | 10 | 25 | 90 | 24 | 0.05 | 3400 | +200 |
| c1_large_cannon | 1 | 50 | 350 / 700 | 20 | 50 | 110 | 90 | 0.05 | 3400 | +350 |
| c2_small_cannon | 1 | 60 | 150 / 350 | 3 | 10 | 100 | 70 | 0.1 | 3100 | +200 |
| c2_medium_cannon | 1 | 80 | 350 / 750 | 20 | 50 | 560 | 400 | 0.2 | 8700 | +500 |
| c2_large_cannon | 1 | 120 | 500 / 900 | 25 | 90 | 1100 | 900 | 0.2 | 10000 | +1000 |
| energy_converter | 2 | 40 | range 130 | 20 | - | - | 0 | 0 | - | - |

| Interior | Slots | Cost | Energy max | Generation | Upkeep | Regen energy | Shield capacity |
|---|---|---|---|---|---|---|---|
| c1_shield | 2 | 40 | - | - | 0.15 | 0.1 | 120 |
| c2_shield | 5 | 300 | - | - | 0.1 | 0.1 | 600 |
| c1_reactor | 1 | 20 | 5 | 0.35 | - | - | - |
| c1_battery | 1 | 20 | 100 | - | - | - | - |
| c2_reactor | 4 | 800 | 10 | 4 | - | - | - |
| c2_battery | 3 | 40 | 600 | - | - | - | - |

**[OWNER]** Shields have no strength stat; penetration follows from the charge left (spec 8.9.3). **[DEFAULT], please check:** impact 25 against integrity 100 will rarely disable or destroy. See `BALANCE-NOTES.md`.

**D10. Coordinates.** Map origin bottom-left. The map centre is `(width/2, height/2)`. `borderDistance(p)` = distance to the nearest edge. Assumed enemy position = a point on the edge opposite the craft's start side: x = `width` if it started in the left half, else 0; y = `hashUnit(seed, craftId) x height`. These distances are role constants (R1).

**D11. Time.** Tick 0.1 s, thinking cycle 15 s, per-craft offsets (`craft.think`). Energy once a second.

**D12. Movement and jumps.** Craft move with `orderMove`. **The jump code stays but nothing uses it [OWNER]**: It is in `sim/jump.js`; no UI offers it.
* **Turning [OWNER]** (25 December 2026): hull-specific turn time (seconds for a 180° turn), default 8 s for every hull; no turning while standing.
* **[OWNER]** The engine trail of a craft with idle engines fades 5x faster; the factor is in Settings.
* **[OWNER]** A turning craft, not yet on a straight line to its destination, can slow to 50% of its top speed. Built as: it always does.
* **[DEFAULT]** Speed is reduced further while a turn is too tight to reach the destination; a turn at the map edge slides along it. Jump preparation still re-aims at once (jumps are unused).

* **Markers [OWNER]** (25 December 2026): the label sits in the middle of the zone; a marker can be selected to show its stats. **[DEFAULT]** Selected by its label; the chosen craft stays chosen.
* **Take position points [OWNER]** (25 December 2026): distance to the marker border counts from outside only; a point strictly inside scores +60 and the distance factor adds 0.

**D13. Authority and craft values.**
* **Authority [OWNER]** (22 December 2026): a value on each craft, set by the player, from **0 to 3**. It can act as a multiplier on some goal evaluation factors, like caution, aggression and opportunism.
* **Caution, aggression and opportunism [OWNER]** (22 December 2026): they belong to the craft, not the role.
* Authority is `config.authority` (default 1, `authorityDefault`), 0..3 in steps of 0.05, read in battle as `craft.authority`. It is kept through a role change and saved in loadout and scenario files. Roster order only numbers the craft and places them. `flat` and `perObject` factors take `scaleBy` (as `curveOf`, `valueFrom` and `curveOfEach` did). Scout's marker placement curve still stops at 2.
* `config.caution`, `config.aggression` and `config.opportunism`, set, saved and kept like authority, read in battle as `craft.<name>`. They are no longer role constants; saves with a `c:caution`, `c:aggression` or `c:opportunism` override are refused (M6). All craft values are described in one table, `decisions.craftValues`.
* **Range of the three [DEFAULT]:** 0 to 3 in steps of 0.05, default 1.
* **Focus [OWNER]** (26 December 2026): a craft value from 0 to 3, default 0, for newer roles. It must affect nothing in the existing roles. **[DEFAULT]** Steps of 0.05. A goal factor reads `craft.wasLastGoal` (this goal won the previous thinking cycle) and `craft.focus`; a role change forgets the last goal. With several decisions per cycle, the first one counts.
* **Aggression [OWNER]** (26 December 2026): the existing attack goals use it. **[DEFAULT]** Engage, Basic attack, Skirmish and Detachment: Fire add -20 at 0, 0 at 1 and +30 at 3. It applies at all times. **[OWNER]** On these four goals `mustRecharge` and `mustEscape` are -130, not -100, and no code limits the stat: behaviour comes only from scoring.
* **Caution [OWNER]** (26 December 2026): scales the imminent danger line of Self preserving (55 x caution, capped at 100). Self preserving: advanced is on hold and unchanged.

* **Responsiveness and Energy independence [OWNER]** (26 December 2026): craft values from 0 to 3, default 1. No existing role reads them.
* **Distant markers and marker editing [OWNER]** (26 December 2026): built as `AI.md` describes. **[DEFAULT]** A distant marker is a point on the radius border with no area, in sets of its own, so existing roles don't react. An assigned craft can change position, range, value, lifetime, target and data, not the assignees. No existing role or task clears or changes markers this way.

**D21. Evaluation radius. [OWNER]** A marker counts if its border reaches into the radius, even when its centre is outside (built). A craft can also detect some objects outside the radius: it then sets a destination on the radius border, in the object's direction, and moves toward it. Which objects, beyond markers, is open (section C).

**D22. Goals. [OWNER]** No goal is compulsory, including self preserving and power management.

**D23. AI authority. [OWNER]** (22 December 2026) In an AI fleet, the craft with the highest cost (hull plus equipment) gets the highest authority. Advanced fleet building is outside the scope of this work.
* Values are spread by cost: the most expensive craft of the fleet gets 3, the cheapest gets 1, the rest fall in proportion between (`1 + 2 x (cost - lowest) / (highest - lowest)`, rounded to the 0.05 step). If all cost the same, all get 3.

**D24. Settings and debug mode. [OWNER]** (22 December 2026)
* The main menu gets a Settings button. For now it holds two options: max FPS, and debug mode (a checkbox, on by default).
* In debug mode the player has some control over craft during a match (for example the Role dropdown).
* The max FPS selector and the "Advanced" checkbox are removed from the match header.

**D25. Under cover. [OWNER]** (23 December 2026) `craft.inCover` is true when the craft's centre is inside an asteroid field of the map (flying fields too; gas clouds are not cover). Cover markers have no effect on it.

**D26. Combat: Advanced is on hold. [OWNER]** (23 December 2026) The role is still work in progress and is not added for now. The estimates and hunt down work is postponed, not cancelled. The role stays in the data, is not ready and is therefore not offered anywhere. D16, its role constants and the notes in `COMBAT-ADVANCED.md` are kept for later. **[DEFAULT]** AI fleets draw no `combatAdvanced`.

**D14. Offline.** `craft.offlineUntil`. Offline: no movement, firing, transfer, shield absorption, thinking or upkeep; generation continues; task deadlines run.

**D15. Shot log.** `world.shotLog` from `ShotFired` (shooter, target, team, tick), kept 30 s.

**D16. Hunt down estimates. [OWNER: hit chance x impact, 60 s]** For a shooter and a horizon `T` = 60 s: `delivered = Σ weapons shots x p x impact`, `shots = 0 if T < aim, else floor((T - aim) / cooldown) + 1`, all scaled down if the shooter cannot pay for them.
* **Kill chance** = `delivered(me -> target) / (target's current shield integrity + target's hull integrity)`, `p` at my preferred range against the target's visibility. Scored by the curve 0 -> -20, 2 -> +20.
* **Danger** = `incoming = Σ delivered(enemy -> me)` for enemies within (my distance to the target) of the target; `p` at the distance from that enemy to my engagement point (on the line to the target, at my preferred range), against my visibility. Share = `(incoming - lo) / (hi - lo)` clamped to 0..1, `lo = 0.3 x own max shield`, `hi = 3 x (own shield + own hull integrity)`; scored 0 -> 0, 1 -> -80, times caution. Enemies count only until they fall to 20 % energy.
* The formulas' shape is **[DEFAULT]**; every number in them is a role constant.

**D17. Attack range.** An attack order carries `range`; the weapon holds while the target is farther than `min(range, max range)` (`weapon.holdRange`).

**D19. Role change. [OWNER]** (22 December 2026)
* In a match, in debug mode, the user sees a Role dropdown on a craft and can switch it to any existing role at any moment.
* Later, special tasks will let a craft switch the roles of other craft. Their rules (who, when, to whom, which role, and whether it changes back) are not defined.

**D20. The decision UI is ported. [OWNER: very important]** The player can see how craft think,: goals, tasks and queues, markers and radius, sample points and candidates with scores on the map, their factors and how each was computed, past decisions and the next one. Looking never changes the battle. **[DEFAULT]** any craft of either team can be inspected while watching.

**D27. Role change. [OWNER]** (23 December 2026) A role change does not affect anything in the state of the craft. It only applies to new decisions, made from the craft's next thinking cycle on. Tasks already placed, targets, markers, energy, switched-off parts, movement and memory stay as they are.
* **[DEFAULT]** How it is built: the order is held as `craft.mind.nextRole` and applied right before the craft's next thought (`applyNextRole`, `sim/mind/state.js`), when `RoleChanged` is emitted. The last order wins; ordering the current role withdraws it. A task keeps the role and radius it was decided with until it ends, so its cancel rules and supply marker sizes do not change.
* **[DEFAULT]** An order between craft needs authority at least `orderAuthorityMargin` (0.5) above the target's.

**D28. Settings screen (DBG). [OWNER]** (23 December 2026) Three options: Debug (on by default), Max FPS for the whole game, Display map grid (off by default; grid and distance labels in battle scenes). The match screen has no "Advanced" option and no advanced settings: the statistics line, camera panel (with the saved start pose) and graphics quality selector are removed. Automatic quality lowering stays. **[DEFAULT]** The grid setting covers deployment as well as combat, and sets the start value of the Grid box on the map preview; the Constructor's editors are unchanged.

**Asteroid visibility (27 December 2026). [OWNER]** Rock asteroids get an edge light with a weak fill light, and a halo behind the rock; a hazy look from the halo is accepted. Each can be turned off in Settings. The scene stays dark. **[DEFAULT]** Both on; ice asteroids get neither.

**Asteroid look settings (27 December 2026). [OWNER]** Halo and edge strength are set on the Settings screen. Outlines fade as the camera gets closer: full opacity at a fade distance, linear down to a minimum opacity at a minimum distance. **[DEFAULT]** 200, 50 and 25%.

**Ice asteroid impact (30 December 2026). [OWNER]** The projectile's asteroid impact setting applies to rock asteroids only. An ice asteroid always breaks into fragments that travel the way of the shot, with white-cyan trails and white halos only. By the weapon's impact: below 100, 3 to 9 fragments, cone 38°, force 70; at 3500, 30 fragments, cone 4°, force 400. Total volume 150% of the asteroid at 10 fragments or fewer, 200% at 20, 250% at 30. Fragments fade from 45 s and are removed at 50 s. **[DEFAULT]** Linear between the given points; the cone is measured from the flight line; force ± 30% per fragment; no contact effect; fragments break again when hit.

## E. Actions (`ACTIONS.md`). [OWNER] unless marked

**D29. Actions govern execution.** Tasks map to one or more actions (or none, when holding). Actions are stored on the craft and run until something removes them. A task removes its actions when it ends or is aborted. Holding or stopping is not an action: it is the absence of a movement action. Switching parts on and off and placing markers **are** actions. Jump is a placeholder.

**D30. Manual command UI.** In debug mode: left click selects a ship; right click on another ship opens a table. Actions are in one row (their number is fixed and known); assignees (weapon groups, converters, later components) are in one column (their number is arbitrary). The player clicks the cell where they cross; cells may show hit chance, distance and similar. Actions do not tell allies from enemies.
* There are five shoot actions: unconditional, at distance Y, at hit chance Y, Y times (shots fired), **until Y hits**; and two transfers.

**D31. The AI is unchanged.** It gets no new restraint because of manual orders. A new role **Idle** does nothing and is used on ships the player commands (roles can be switched in debug mode, D27).

**D32. Cancel.** The UI lets the player cancel a task. **[DEFAULT]** Also a manual action, which has no task and may never end; debug mode only.

**D33. Waiting.** Unmet conditions make an action wait (the weapon keeps aiming); offline or a switched-off part pauses it. A transfer started out of range waits and ends only after the target was in range and left.
* **[DEFAULT]** One action per movement, weapon, converter, power and marker slot; a new one replaces the old. A manual order ends the tasks of that component (otherwise a queued task would undo it); a later AI task replaces the manual action.

**D34. [DEFAULT]** Right click on empty space: move, jump (disabled), place marker. Right click on the selected ship: switch parts. Long press on touch. Parameters are typed in the popup.

**D35. [DEFAULT]** The code's former "actions" are renamed **planners**; data field names and config keys stay.

**D36. Craft stats. [OWNER]** Thinking cycle length, decisions per cycle, intelligence, evaluation radius (formerly the role radius) and default task deadline are stats of the craft, not of the role. Like the other craft values they are set per craft (`config.<name>`, `decisions.craftValues`), saved in loadout and scenario files and unchanged by a role change.
* **[DEFAULT]** Values: `thinkCycle` 15 s (0.1 to 600), `decisionsPerCycle` 1 (1 to 10), `intelligence` 20 (1 to 200), `evaluationRadius` 1000 (100 to 5000), `defaultTaskDeadline` 450 s (1 to 3600). The roles used to give radii of 1000 (Scout, Idle), 1200 (Basic, Detachment), 1500 (Skirmisher), 2200 (Screening), 2500 (Advanced) and 2750 (both supply roles).
* **[DEFAULT]** Several decisions: made one after another at the same tick, each seeing the result of the one before. A later one repeats no task (same task and weapon group) and replaces nothing placed in this cycle. If the winning goal has nothing new, the next eligible goal is tried. The first decision has no such fallback. The cycle ends at the first decision that places nothing.
* Old saves and role files that hold these as role settings are refused (M6). This replaces the thinking cycle of R1 and D11 as a game rule.

**D58. Role tags and Team up. [OWNER]** (29 December 2026) Craft carry role tags, given by the role and replaced on a role change; the player will edit them in the lobby later (not built). Supply: Delivery has the ordering goal Team up: +90 "Generator available", task Job assignment (closest generator, score = distance x authority), which puts a Team marker on that generator with both assigned. **[DEFAULT]**: tags are kept in `craft.status` with their source; Supply: Generator has `generator` as well as `resource`; the authority is the generator's; any distance counts; a -100 "No generator available" keeps the empty goal from winning by chance; no shut-off for recharging or danger.
* **[OWNER]** (29 December 2026) "Generator available" is +35 (was +90), and "Already in a team" gives -50: a Delivery in a Team does not assign itself to a new one. Only a Team with a generator that is not destroyed counts.

**D59. Skirmisher holds long range with Keep distance. [OWNER]** (29 December 2026) Hold long range no longer moves to a sampled point: it orders Keep distance on the nearest enemy in range, at 0.92 of the longest own weapon range. **[DEFAULT]**: "in range" is the evaluation radius; 0.92 is the role's "Standoff fraction" (now 0.87, D60); the task's scoring and the attack orders keep the shortest range.

**D60. Standoff 0.87; Supply: Generator assesses its position. [OWNER]** (29 December 2026) The Skirmisher's "Standoff fraction" is 0.87. Supply: Generator gets the ordering goal Assess Position (base -20; team supply distance +20 at 1000u to +30 at 3000u; enemies in the radius +40) with the tasks Relocate and Avoid enemy (Move to safety), as described in `AI.md`. **[DEFAULT]**: the one fraction also sets the range of attack orders and the scoring; "shares a team" is a Team marker in both places; below 1000u the goal line stays +20; the "last" marker is the one placed last; Avoid enemy is the second task, with the factors +45, -20 and +40; Relocate's enemy line counts every living enemy on the map, also beyond the radius; Move to safety sums the distances; no recharge or danger shut-off.

**D61. Relocating clears the power draw mark. [OWNER]** (29 December 2026) When Supply: Generator decides on Relocate, its Power draw marker is cleared at that moment. **[DEFAULT]**: all Power draw markers assigned to it; Avoid enemy clears them too (owner, later the same day).

**D62. Marking near enemies and under way; ceasefire. [OWNER]** (29 December 2026) Supply: Marking gets -60 within the closest enemy's maximum weapon range, fading to 0 at twice that, and -25 while moving. Weapons hold fire ("Hold: low energy") when the next shot would leave less than the ceasefire level, a hull property the player will set in the lobby (not built), default 13%. **[DEFAULT]**: the closest *armed* enemy counts; the level is a share of the craft's energy capacity; a charge counts with its shot; converters are not affected; manual orders are; a shot the craft cannot pay for at all still reads "no energy".

**D63. Supply: Generator looks at enemies within 1.3 x their weapon range. [OWNER]** (29 December 2026) The maximum weapon range of enemies counts 1.3 times, not 2 times. **[DEFAULT]**: applied to both places that used 2: Supply: Marking (-60 within the range, 0 from 1.3 times it, replacing that part of D62) and Relocate's enemy reach (1.3 x range + 500u; the 500u stays).

**D64. Skirmisher ranges; task queue shows actions. [OWNER]** (29 December 2026) The Skirmisher fires at 0.92 x its longest weapon range and keeps 0.87 x its longest weapon range; it never uses the shortest (replaces the shortest-range rule and the single fraction of D60). The task queue shows the ordered action with its parameters, not the task's name. **[DEFAULT]**: the task scores use the 0.87 distance; ended rows show actions too; a task that has not ordered anything yet reads "No action yet".

**D65. Supply: Generator: Assess Position reworked. [OWNER]** (29 December 2026) One yellow Ordering goal assesses the situation and runs both position changes as movement tasks. Pull away from armed enemies within 1.3 x their weapon range, fading out at 1.6 x, in short steps. Close in on visible allies missing energy beyond about 2000u, stopping at about 1500u, in 400 to 600u hops, held by an enemy threat, allies nearby needing or drawing power, or a move under way. With no enemy in sight head for a sensed supply marker. Asteroid points are favoured to a degree. Replaces D60's goal factors and D61's tasks. **[DEFAULT]**: the supply marker is the Team partner's Arrived or delivered one; the Closing in marker is placed by the hop itself (300s, renewed each hop); asteroid bonus worth 200u; distances shortened for a small radius; all other numbers. **[OWNER]** (same day) A craft knows nothing outside its radius except sensed marker directions. Start beyond the smaller of 2000u and 75% of the radius, stop at the smaller of 1500u and 55% (this replaces the small-radius default above). **[OWNER]** (29 December 2026, later) No explanatory texts on goals or tasks: Assess Position is shown like every other goal (replaces "explain themselves in the UI").

**D66. Supply: Delivery under threat. [OWNER]** (29 December 2026) Opportunism mostly decides whether a mission into enemy weapon reach is started; Caution how much enemy presence is tolerated. Zone points are judged by each enemy's own weapon range (penalty inside it, fading out at 1.3 times it, multiplied by Caution), replacing the flat 600 u enemy pressure. When no point within 500 u of the ally scores above 0, points within 900 u are tried. New factor "Taking fire" (fired at in the last 45 s, hit or miss, from the craft's shot records): it holds back a new mission and can make the craft abort and fly home (task `abortSupply`), scaled by Caution.

**D67. Sample points only for tasks in line to win. [OWNER]** (29 December 2026) The winning goal's tasks are scored first. Points are placed for the highest-scoring task; if it has no valid point, for the next, and so on. A task already decided in the same thinking cycle places none.

**D68. Choices are scored. [OWNER]** (29 December 2026) The enemy a Skirmisher keeps its distance from (closer scores more), the ally a Screening craft guards or intercepts for (ship cost only), the generator a Delivery teams up with (closer scores more) and the converter a Generator switches on (transfer rate) are picked by the `candidateFactors` of their task. Of equal scores the first wins; converters in weapon group order, no random pick. Who is eligible is unchanged.

**D69. Exception: the interception point is a formula. [OWNER]** (29 December 2026) The Interception marker is not placed by scoring sample points: it lies on the line from the guarded ally to the longest-range enemy, at `distanceFactor` x that enemy's range from the ally, kept on the map.

**D70. One supply zone search. [OWNER]** (29 December 2026) Supply zone points are sampled once, within 900u of the ally in need; the distance factor favours the closer ones. There is no second search in code. Replaces the 500u then 900u rule of D66; the role setting `wideRadius` is removed. The number of points is unchanged, so they lie farther apart.

**D71. A goal is a self-sufficient type of behaviour. [OWNER]** (29 December 2026) A goal is what the craft is trying to achieve under the current circumstances; tasks serve it. While the surroundings do not change and success is not reached, the craft stays on the goal. More to do on the way means a new task inside that goal (Detachment: an attack task where it takes a position; Delivery: "Covering fire" in Supply: Mission). Only giving up the mission for a different type of behaviour (Delivery turns attacker) is a separate goal, governing all of that behaviour. Full rule: `docs/ai/AI.md` 5.0. No role has been changed to it yet.

**D72. Procedure for AI role work. [OWNER]** (29 December 2026) No code bypasses the motivation system. A new measurement, state record or rule needs the owner's approval before building, and is then recorded here. Judgement calls that may bypass motivation, or calculate a factor in a way the owner may not want, are reported for verification. `docs/ai/SENSING.md` is the reference list of what a craft can know: its baseline is the code of this date, added without item-by-item review, and it can be extended with the owner's approval. `npm test` compares the list with the code.

**D73. Supply craft close in to charge. [OWNER]** (29 December 2026) A Delivery or Generator that is near an ally wanting charge but out of Energy Converter range, is not in danger, is charging nobody and has nothing better to do, closes in with Keep distance (no sample points). The worth falls steeply with the ally's distance from the place the supplier is meant to be and leaves for a while; Opportunism and the value of the ally raise it. Tasks `closeToCharge` (in Supply: Handing) and `closeToResupply` (in Supply: Mission). **[DEFAULT]**: that place (the station) is the Arrived supply marker, else the own Power draw marker, else the craft itself; worth is judged only while not recharging, in danger, under fire, moving or charging, with armed enemies beyond 1.6 x their range (`closeInEnemyClear`, now read by Delivery too); suppliers are never targets; the distance kept is 0.85 x converter range; the task lasts 90 s; Resupply allies stays possible while closing in; a Delivery without an active mission does not do this.

**D74. Detachment fires on the way. [OWNER]** (29 December 2026) Detachment: Movement has its own attack task, `detachmentMoveFire` (D71). **[DEFAULT]**: it fires only from inside an enemy's weapon range, and scores 30 less while the craft is not under way. Without the range limit, mixed fleets lost more craft in headless battles.

**D75. Code-decided places are known issues. [OWNER]** (29 December 2026) The unreviewed places listed in `ai/PROCEDURE.md` stay as they are in the current roles. New roles must not repeat them.

**D76. C2 Large Cannon values and demo. [OWNER]** (30 December 2026) The owner's balance file "My balance" is now the built-in balance. It changes only the C2 Large Cannon: cost 250, impact 700, aim 32 s, charge 4 s at rate 0, maximum range 1,900, preferred visibility 11,000, visibility gain 3,500, shot speed 500, miss spread 7. Launch Demo plays "Demo Candidate3".

**D77. Artillery fire range; minimum energy to fire. [OWNER]** (30 December 2026) Artillery's attack orders carry 85% of the longest weapon range, not the preferred range. "Minimum energy to fire" is a craft value (default 13%) and replaces the hulls' ceasefire level; old balance and ship files still load, and their level is ignored. In the demo both Artillery craft have 1%.

**D78. Artillery rebalance. [OWNER]** (30 December 2026) Power management draws only when a shot cannot be paid, and has a fire task. A target beyond weapon range scores -100. New task "Hold firing position": stand still with the nearest enemy at 0.6 to 1.0 standoff distances (standoff fraction 0.85); "Take firing position" is off there.

## B. Known quirks: all kept unchanged [OWNER]

9.1 "Switch off idle parts" can never run (-200) · 9.2 nothing switches parts back on (except converters) · 9.3 recharging ships waste cycles · 9.4 Self preserving peaks at 80 · 9.5 converters keep no reserve · 9.6 the `override` flag is unused · 9.7 "being fed" ignores converter state · 9.8 a score of exactly 0 is a coin flip · 9.9 Combat: Advanced placeholder goals never win.
Mark them in code with `// QUIRK 9.n`. Their numbers are still editable (R1).

All nine are still in the game.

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

Only 9.6 and 9.7 carry the `// QUIRK` mark in code; the rest live in data or are absences.

## C. Open questions for the owner

1. **Role-switching tasks (later, D19):** who gives the order, when, to whom, which role, and does the craft change back?
   *Done meanwhile:* the order rule and role change exist (`mind/orders.js`). No role gives orders, nothing changes back; only the debug dropdown changes a role.
   *Done meanwhile:* used as given; editable on the Game Balance screen.
3. R1 boundary: is it right that hull and weapon statistics stay in the Game Balance screen and are not repeated in the lobby?
   *Done meanwhile:* yes, built that way. Loadout files carry their own hull numbers.
4. D13: Scout's marker placement curve stops at authority 2. Should it be extended to 3?
   *Done meanwhile:* not extended. Authority 2 to 3 all add the same +30.
5. D21: which objects outside the radius, beyond markers that reach into it, should craft move toward?
   *Done meanwhile:* no detection of other craft outside the radius. A craft can still head for the last contact it remembers or the map centre.
6. (Answered, D28.) D24: the other controls behind "Advanced" are removed.

Also waiting:

7. The 25-minute draw (D37) is not built into the game screen.
8. The balance proposals and possible role defects in `BALANCE-NOTES.md`.
9. The default evaluation radius (1000) is much smaller than the supply and screening roles had before D36.
10. A task that expires releases its weapon, so choosing the same target again aims anew.
11. The game data gives no aim multiplier to any weapon, so the reactor hit chance depends on the hull only.
12. Jumping is not available: the jump action is refused (D12), although hull jump statistics are in the data.

**D37. Match length. [OWNER]** (24 December 2026) A battle is not supposed to end with one side winning every time. In the final version a match that lasts 25 minutes is a draw, and that result is acceptable. The headless runner caps at 25 minutes and counts it as a draw. **Not built yet:** the game screen has no time limit.

**D38. Overpenetration. [OWNER]** (25 December 2026) A shot whose impact / hull integrity is above 0.12 passes through the target and flies on; otherwise it stops inside (spec 8.10.10). **[DEFAULT]** A shot that stops inside has no exit effects or marks, and a Damaged or Disabled craft then smokes from the entry hole. The outcome rolls are unchanged.

**D39. Role files load with the game. [OWNER]** (26 December 2026) Every role in `sts/roles/` appears in the game automatically. **[DEFAULT]** `npm run roles` writes them into `sts/js/data/role-files.js`, because a page opened from `file://` cannot fetch JSON. A loadout or scenario file that holds another version of such a role is refused, never replacing it.

**D40. AI fleets are a placeholder. [OWNER]** (26 December 2026) AI fleet design is not being worked on; it will be a separate later step. Until then, change AI fleet building as little as possible. Roles from `sts/roles/` are not given to AI fleets.

**D41. Private state needs permission. [OWNER]** (26 December 2026) No private state is added without the owner's permission, and every decision to use it is recorded (`AI.md` 2.5). The recharging flag and the last goal stay as they are.

**D42. Vanguard advances on the enemy deployment zone. [OWNER]** (26 December 2026) No contact marker for Combat: Vanguard. Advance scores points by their distance to the enemy deployment zone (`point.enemyZoneDistance`) instead of progress toward the last contact. **[DEFAULT]** The distance is to the nearest edge of the zone, 0 inside it; the score runs from 100 at 0 to -100 at 30,000, so that it still tells points apart on the largest map. **Open:** Combat: Basic and Skirmisher still use the last contact, which D41 does not permit.

**D43. Projectile smoke speed is flat. [OWNER]** (27 December 2026) A projectile stores smoke speed in u/s, never as a multiple of projectile speed.

**D47. C1 Large Cannon pre-launch. [OWNER]** (27 December 2026) The C1 Large Cannon has its own projectile, Large Cannon, with a red core halo, a 4 s charge that consumes no energy (charge rate 0), and an aiming laser 0.25 u wide that never stops moving (it sets off fast, slows towards each point and leaves it at once): 2.2 s seeking 5 points inside the miss cone, 1.8 s aim adjustment on the target with no pulse, opacity 0.245 throughout, 0.75 s fade after the shot. Shot speed 500 u/s, 300 to 800.

**D44. Charging costs energy. [OWNER]** (27 December 2026) A charging weapon consumes energy over its charge time, at a charge consumption rate that will be a weapon stat. If it loses its target, the energy already spent is not refunded. Built in the simulation (`PROJECTILE-PLAN.md`, step 12): weapon `chargeTime` and `chargeRate`, both 0 on every weapon. The rest of the game (stats, combat log, AI, spec 8.2) was built in step 13. A charging weapon counts as firing for the AI (`group.allFiring`) **[DEFAULT]**. **[OWNER]** A charge starts only with energy for the whole charge plus the shot. The weapon panel shows a purple (#af02fd) bar filling left to right.
**Bastion shield size. [OWNER]** (27 December 2026) Replaced the same day: every shield sphere is 1.8 x the craft radius (`view.shield.radius`; looks only).

**D45. All smoke follows K. [OWNER]** (27 December 2026) The size and travel of all smoke grow with K: launch, contact, exit and asteroid smoke, on craft and rocks. This replaces the earlier rule that no smoke travel scales with K. The K used is particle K, as for smoke in Scaling Arena **[DEFAULT]**.

**D46. The hull's only contact effect is the damage ray. [OWNER]** (27 December 2026) Orange for a normal ray, blue for a Reactor Bloom ray. No default smoke, scorch or heat: every other contact effect comes from the projectile that hit. There is no lasting hull smoke.

**D29. Who thinks. [OWNER]** Only a disabled, offline (D14) or destroyed craft (also one consumed by its Reactor Bloom) stops thinking. Damaged and jumping craft think. A task the craft cannot carry out stays queued until it can, or until its deadline or a cancel rule ends it. **[DEFAULT]** A craft in a Reactor Bloom countdown still exists, so it thinks unless it was disabled before.

## M. Scenarios, custom ships and saves

**M1. Scenario battles. [DEFAULT]** Ships in a scenario can take any ready role.

**M2. Slots of custom ships. [DEFAULT]** Two numbers, exterior and interior, as on the built-in hulls (D8).

**M3. Square asteroid fields. [DEFAULT]** Drawn square; the visibility rule uses the circle inside the square (radius = half the size).

**M4. Reactor Bloom and force wave on a scenario map. [DEFAULT]** Looks only: no damage to craft.

**M5. Rock counts. [DEFAULT]** Rock counts are about six times the earlier ones. Frame draw time on a software renderer, whole Asteroid Field, paused: 2713 rocks about 52 ms, 450 rocks about 46 ms, no rocks 43 ms. Not measured on a real GPU.

**M6. Older saves. [OWNER]** No backwards compatibility. Balance files, loadouts and scenarios in an old form may be refused; no converters or workarounds.

**D48. Lasers on one target do not add up. [OWNER]** (28 December 2026) When several aiming lasers point at the same target, their opacity is not summed.

**D49. AI weapons never act on allies. [OWNER]** (29 December 2026) A role's order that acts on an ally may use a civilian device only, never a weapon. Manual orders stay as they are (D30).

**D50. Damaged and Disabled allies need no energy. [OWNER]** (29 December 2026) Their energy is left out completely, as if they did not exist. Stated for Supply: Delivery; applied to Supply: Generator too, which uses the same ally sets **[DEFAULT]**. An ally in Reactor Bloom that was Damaged or Disabled counts as one; an intact craft in Bloom does not **[DEFAULT]**.

**D51. Danger zones on the map. [OWNER]** (29 December 2026) "UI effects > Danger zones", off by default, draws them as `scaling_arena_.html` does (disc and ring at both radii, craft colour, kept through a Reactor Bloom until the blast). The radii are the simulation's, per hull, not the demo's multiples of the ship radius **[DEFAULT]**.

**D52. Converter pick range. [OWNER]** (29 December 2026) A converter's order never picks a craft farther than 3 x the converter's range (`converterPickRanges`). This limits the choice only: an order already given stays, and manual orders are not limited (D30).

**D53. Danger zones and self-preservation. [OWNER]** (29 December 2026) Every Self preserving goal, copies in role files included, has "In danger zone" +25 and "Currently recharging" -25, and the task Avoid explosions ("In danger zone" +40, "Needs recharging" -50). "Nothing to preserve against" is false in a danger zone. Avoid explosions samples intelligence points within thinking cycle x maximum speed and flies to the one furthest outside any danger zone. **[DEFAULT]**: "danger zone" is the large zone of any other craft, either side, a consumed Reactor Bloom ball included; "recharging" is inside a Power draw, Supply zone or Arrived supply marker of its side; "needs recharging" is energy below `energyRetreat`; in the role files the -100 shut-offs of their Self preserving goals do not count in a danger zone (`waivedWhen`).

**D54. Disintegration travel. [OWNER]** (29 December 2026) In a Reactor Bloom's disintegration (craft and rocks), smoke and pieces travel 4 x as far away from the bloom centre (`disTravel`). Sizes, counts and sideways spread are unchanged. Ice broken by a shot is not affected.

**D55. Danger zones only of crafts that were shot at; craft status. [OWNER]** (29 December 2026) Changes D53. A craft has a danger zone for others only if it was fired at in the last 45 s (`dangerShotSeconds`), by either side, hit or miss. Every craft has a `status` for what evaluations may remember: `status.shots` records on the target who fired, with which weapon, its stats, and the hit chance and distance of that shot. Avoid explosions scores each sample point by its distance from the centre of every danger zone that holds the craft, added up (curve `zoneDistance`, 0.1 per unit up to 2000 u, not capped). **[DEFAULT]**: the shot counts when it is fired, not when it arrives; one record per weapon, the newest replacing the older, never expiring; zones that do not hold the craft do not affect the points; the point penalties "In explosion zone" and "Inside danger zone" of other tasks are unchanged and still count every craft.

**D56. Reactor Bloom avoidance. [OWNER]** (29 December 2026) Changes D53 and D55. Self preserving: "In danger zone" is +5 (was +25); "Reactor bloom imminent" adds +120 when the craft is inside the large zone of another craft's Reactor Bloom, or its current path crosses that zone, from the start of the countdown until the ball explodes. Avoid explosions: +120 inside such a zone; sample points score 100 x the ordinary distance score for their distance from the bloom's centre; a point that would take the craft into a new danger zone is penalised. A bloom counts whether or not the craft was shot at lately; the own bloom never counts. **[DEFAULT]**: "path" is the straight line to the current move or jump destination; Avoid explosions also gets +120 when only the path crosses a bloom zone, else the goal could win with nothing to do; entering a new zone means the straight way to the point touches it, -200 per zone and 100 x that for a bloom zone; a bloom zone is scored for distance as a bloom only, not also as an ordinary zone; the Self preserving shut-offs of the role files are waived for a bloom threat too (`craft.explosionThreat`); these factors are not capped.

**D57. Supply: Mission, Home marker. [OWNER]** (29 December 2026) The +80 for the Home marker counts only while no Supply zone marker is placed (`craft.homeWithoutSupplyZone`), so the two +80 never add up and Reactor Bloom avoidance (D56) can win.

**D79. No balance or Intelligence suggestions in AI work. [OWNER]** (30 December 2026) Claude does not suggest balancing changes when working on the Role → Goal → Task → Action system: an inconvenience is intended, is a balancing factor that keeps game objects from being too powerful, and is handled by designing better behaviour around it. Claude does not suggest changing the number of sampling points or Intelligence points: the player pays for Intelligence to make craft smarter, and not every decision has to be ideal.

**D80. Wrecks cannot be taken in; wrecks can be inspected. [OWNER]** (30 December 2026) A hangar cannot take in a destroyed craft: the order refuses it, the command table offers nothing on it, and a listed craft that is destroyed leaves the list. A wreck can be clicked on the map to see which ship it was and its stats. **[DEFAULT]** A right click on a wreck counts as empty space; a craft still flying or a marker label wins a click over a wreck.

**D81. Hangar and craft carrying. [OWNER]** (30 December 2026) A hangar device (3 exterior + 4 interior slots, never substituted; range 50, deployment speed 100, space 1000, cycle 10 s, 1 energy/s while working, cost 150) takes craft in and deploys them by an ordered list, one order at a time, in debug mode only (AI use is a separate task). Whatever works on a craft taken in follows the carrier and keeps its progress, also onto a carrier of its own side; shots in flight miss. Carriers nest without limit. A destroyed carrier takes everything inside with it; a damaged or disabled one keeps it locked in, and nothing inside changes, so a Reactor Bloom goes on. A consumed carried craft disintegrates the outermost carrier into its bloom. A carried craft counts for victory only if every carrier around it is on its side and able to work again. Full rules: `documentation.md` 8.13. **[DEFAULT]**: the choices listed under steps 5 to 25 of `HANGAR-PLAN.md`, except those given there as the owner's.

**D82. Artillery and energy sources. [OWNER]** An energy source is a craft with a Generator or Delivery role tag. Take firing position favours points close to an allied one. When the Artillery can see one standing in a Power draw area or supply zone, it goes to recharge by Keep distance on it instead of a sampled move. **[DEFAULT]**: seen means inside the evaluation radius; Damaged and Disabled sources are left out (as D50); "supply zone" includes the Arrived supply zone; distance kept 90u (a setting; converter range is 130u); the closest source wins; point score +25 at 0u to 0 at 600u, and it does not require the source to stand in an area. Built as a second task, Go recharge at a source, so scoring still decides.

**D83. Enemies counted dead. [OWNER]** (31 December 2026) A craft that has hit an enemy 6 or more times (`presumedDeadHits`) marks it (Counted dead, 1200 s). While the mark lasts its side leaves that enemy out of every computation on living enemies, and attack tasks on it end (`targetGone`); danger zones still hold it. **[DEFAULT]**: hits are counted per craft, shield hits included; the mark is placed only if the enemy is no longer intact; placing it is automatic and costs no decision; a Skirmisher's Hold long range already running keeps following a marked enemy until it is replaced.

**D84. Ceasefire. [OWNER]** (31 December 2026) Power management has a task Ceasefire that ends a weapon group's tasks, so that the group stops firing. **[DEFAULT]**: only while recharging; never on a converter; manual orders are left alone; the goal gains +50 while recharging with a weapon still on an attack task. Added to the shared goal and to Vanguard (whose Spend down is now held while recharging), not to Artillery, whose Fire task in Power management would order the target again.

**D85. Home marker of a moving generator. [OWNER]** (31 December 2026) A Generator that moves toward its allies clears the Home marker of a Delivery on a mission that expects it there. **[DEFAULT]**: "expects" means a Team generator standing inside the Home marker when the Delivery sets off; it is assigned to the marker then. Hop closer and Close in to charge clear it when they end outside the marker; Pull away does not. A Delivery already flying home finishes that flight. A mission left without markers is closed and its delivery still marked.

**D86. Aiming runs beside cooling. [OWNER]** (31 December 2026) A cooling weapon that gets another target aims while the cooldown runs on. All weapons.

**D87. Artillery: cost of throwing away a finished aim. [OWNER]** (31 December 2026) A target candidate scores 0 up to 20 s of the weapon's base aim time, falling to -10 at 50 s or more, when choosing it throws away a finished aim. **[DEFAULT]**: a finished aim includes the one kept after a shot; in all three Artillery attack tasks; a group uses its longest such aim time.

**D88. Hits taken. [OWNER]** (31 December 2026) Every craft records the hits it takes (`status.hits`), shown under the information mark of the Craft Console. **[DEFAULT]**: one record per enemy or allied weapon with a count; deflected hits count; never expires.

**D90. A dead target is left only by a decision. [OWNER]** (31 December 2026) Replaces the ending of attack tasks in D83. An attack task on a counted-dead enemy goes on. Every enemy attack task scores +30 while its group shoots a dead target; a dead enemy as a target scores -60. No Ceasefire is involved: if no new order wins, the craft keeps firing at it. Ceasefire is held (-100) for a group of which no weapon is actually shooting. Claude's calls, to verify: a marked enemy stays out of the living enemies every other factor reads; while the group shoots a dead target, "all weapons have targets" does not count against (attack tasks and Detachment: Fire, where "an attack order is running" does not either); a new order on a living target replaces the dead-target orders also for tasks that otherwise queue; "shooting" is a weapon with a target that nothing holds (aiming, charging or cooling).

**D89. Counted dead is a decision. [OWNER]** (31 December 2026) Replaces the six hits and the automatic placement of D83. The task Mark dead marks a Damaged or Disabled enemy; it is in the goals that hold attack tasks of Scout, Combat: Basic, Skirmisher and Combat: Detachment. **[DEFAULT]**: score 60; of several enemies the closest.

**D91. Markers stay with their craft; markers on craft have no position. [OWNER]** (31 December 2026) A craft taken into a hangar passes only targeting to the carrier; its markers stay with it. A marker on a craft has no position. Counted dead is such a marker, assigned to the dead craft and not to the craft that placed it. **[DEFAULT]**: the other side still cannot see or clear it; a Team member aboard is not labelled on the map, and a generator aboard is not assigned to a Home marker.

**D92. C2 Large Cannon values; V Ref removed. [OWNER]** (1 January 2027) The C2 Large Cannon takes its values from the owner's balance file "My balance" (C2LargeChargeUP): projectile C2 Laser Blue, aim 20 s, cooldown 70 s, charge 12 s at 10 energy a second, maximum range 1,700, shot energy 480, shot speed 0 (the hit is at once). Replaces those values of D76. The unused weapon value `vRef` is removed; balance files saved with it no longer load, which is accepted.
