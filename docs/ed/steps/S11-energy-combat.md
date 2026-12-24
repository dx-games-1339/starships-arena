# S11 — Energy in combat: shot cost, offline gating, shield energy, range hold
**Phase C Energy · Needs:** S10 · **Size:** about 90 lines of edits + 16 tests

## Goal
Shots cost energy, an offline craft cannot fire or be shielded, shields cost energy, attack orders can carry a range, and a shot log exists.

## Read
Spec 2.3, 2.4, 2.5 (shields), 4.1 (attack range). Demo lines 2473 to 2520 (`runWeapons`: affordability, range). Game: `sim/weapons.js` (`canAct`, `assignTarget`, `tryFire`, `stepWeapons`), `sim/damage.js` (`resolveArrival` shield stage, `stepShields`), `orderMove` in `world.js`.

## Do
1. `weapons.js`: `canAct` also false while `sim.isOffline`. In `tryFire`: `cost = def.shotEnergy`; if `c.energy < cost` return **before** anything else changes (aim kept, cooldown not restarted: DECISIONS D3 and spec 2.4); else `c.energy -= cost` at the moment of firing. `assignTarget(world, craftId, i, targetId, opts)`: new optional `opts.range`; sets `w.holdRange = opts.range || null` (a changed target or `clearTarget` resets it). In `tryFire`: if `w.holdRange` and `dist > Math.min(w.holdRange, def.maxRange)` return (wait). `assignTarget` and `orderMove` refuse with reason `'offline'` while the craft is offline.
2. Shot log: `world.shotLog = []` in `createWorld`; `tryFire` pushes `{ tick, shooterId, targetId, shooterTeam }` after a shot leaves; a pre-step (`sim.preSteps.push`) drops records older than `rules.energy.shotLogSeconds`. (Used from S20 on: DECISIONS D15.)
3. `damage.js`: in `resolveArrival` the shield stage is skipped when the target is offline (stored integrity untouched); `stepShields` does not regenerate for an offline craft. Shield upkeep and regen energy are already in `energyUse` (S10): add a test that proves it.
4. All of this is always active (D2). Offline craft skip the shield stage of the game's hit model (D7).
5. Tests (group `ED S11 energy in combat`): a shot costs exactly `shotEnergy` and a craft with less energy keeps its ready aim and fires as soon as it has enough (no new aim time); cooldown does not restart while it waits; an offline craft neither aims nor fires, its target is kept, it fires again after coming back online; a hit on an offline shielded craft reaches the hull stage and the shield integrity is unchanged; `holdRange` blocks a shot at 600 u with range 500 and allows it at 450; a new target resets `holdRange`; shot log gets one record per shot and loses records after 30 s; **spec rule:** shooting alone cannot take a craft offline (energy 1 with generation 0 and no upkeep: it fires nothing and stays online); `assignTarget` and `orderMove` refuse while offline.

## Done when
Old tests pass; new group green.

## Close
`node tools/ed-closeout.js S11 "shot cost, offline gating, hold range, shot log" "assignTarget(world,c,i,t,{range}); w.holdRange; world.shotLog [{tick,shooterId,targetId,shooterTeam}]"`
