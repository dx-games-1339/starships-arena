# S12 — Power switching
**Phase C Energy · Needs:** S10, S11 · **Size:** about 110 lines + 14 tests

## Goal
Parts (weapons, the shield, converters) can be switched off and on. A switch takes 10 s and applies at its end.

## Read
Spec 2.7 and 9.1, 9.2, 9.6. Demo lines 352 to 383 (`powerTaskOf`, `powerComponentsOf`, `applyPower`, `runPower`). Game: `energy.js` (S10), `weapons.js`.

## Do
1. In `energy.js`: the switchable parts of a craft: `sim.powerParts(c)` returns `[{ id, kind: 'weapon' | 'shield' | 'converter', upkeep, converter: bool, off: bool, busy: bool }]` (weapon ids `c.weapons[i].id`, shield id `c.id + '-shield'`, converter ids from S13 later: return none while `c.converters` is absent). `c.partsOff` (array of ids) is the state.
2. `sim.switchParts(world, craftId, ids, mode)` (`mode` `'on'`/`'off'`): refuses unknown ids, an offline craft, parts already busy; sets `c.power = { mode, ids, endTick: tick + 10 s }` (one running switch per craft; a new call while one runs replaces it, as a `replaces` task does). A pre-craft step (`craftSteps`) ends it at `endTick`: apply `mode` to `partsOff`, emit `PowerSwitched { craftId, mode, ids }` (new events `PowerSwitchStarted`, `PowerSwitched`), clear `c.power`.
3. Effects: a part in `partsOff` pays no upkeep (`energyUse` skips it: adjust it), a weapon in `partsOff` or listed in a running switch does not aim or fire (`canAct` is per craft, so add the per-weapon check `sim.weaponUsable(c, w)` used in `stepWeapons`/`tryFire`; DEMO-QUIRK 9.6: the "override" is this rule, the task flag itself is ignored), a shield in `partsOff` absorbs nothing in `resolveArrival` and its stored integrity is clamped by nothing (only one shield: switched off = no shield; keep the integrity value, DECISIONS D7), and it does not regenerate or cost regen energy.
4. Helper inputs for later steps, pure: `sim.partsToSwitchOff(world, c)` (switched-on parts with upkeep > 0), `sim.hasPoweredWeapon(c, w)`.
5. Tests (group `ED S12 power switching`): switching a weapon off takes 10 s (state unchanged at 9.9 s, changed at 10.0 s); the weapon does not fire during the switch; upkeep drops by exactly the weapon's `energyUpkeep` afterwards; switching on restores it; a switched-off shield lets the hit through and costs nothing; a second call replaces a running switch; offline craft refuse; unknown id refused; `PowerSwitched` event fired once.

## Done when
Old tests pass; new group green.

## Close
`node tools/ed-closeout.js S12 "power switching (parts, 10 s switch, effects)" "sim.powerParts, sim.switchParts, c.partsOff, c.power; converters join powerParts in S13"`
