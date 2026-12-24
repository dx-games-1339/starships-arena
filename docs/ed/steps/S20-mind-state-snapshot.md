# S20 — Mind state, ship settings, snapshot
**Phase D Decision engine · Needs:** S19 · **Size:** about 250 lines + 20 tests

## Goal
The per-craft decision state and the snapshot (the context every factor reads), without markers, guard or intercept parts.

## Read
Spec 4.2 completely, 8 (settings). Demo lines 1964 to 2053 (`assumedEnemyPoint`, `addCraft`, `strengthOf`, constants), 2092 to 2158 (`buildSnapshot`), 1764 to 1782 (`ROLE_PARAMS` defaults only). DECISIONS D4, D5, D6, D10, D15.

## Do
1. New file `sim/mind/state.js` (index.html, tests.html, load.js, guard; after core.js). `STS.mind.initCraft(world, craft, roleId, overrides)` creates `craft.mind = { role, settings: { radius, authority, intelligence, preferredRange: 500, impulsive: 5, opportunism: 1, caution: 1, aggression: 1, overguarding: 1, highValueThreshold: 500, deadline: 60 }, recharging: false, tasks: { hull: [], marker: [], power: [] , 'weaponGroup:G1': [] ... }, uid: 0, lastContact: null, lastMarkAt: null, traces: [], traceSeq: 0, assumedEnemyPos, due: false }`. Defaults come from the role data (radius, authority, intelligence default `constants.intelligence`). Plain arrays and objects only (no Set/Map: `sim.snapshot` serialises craft). `assumedEnemyPos` per D10 using a small `hashUnit(seed, id)` (demo 1965).
2. `STS.mind.groupsOf(craft)`: D4 groups `[{ id: 'G1', kind: 'weapon', weapon: w, index }, ..., { id, kind: 'converter', conv }]`; `STS.mind.isArmed`.
3. `STS.mind.strengthOf(world, craft)` = 0 offline, else `sqrt(num(thinker, 'h:<hull>/strengthPoints') * e)` (D6; the thinking craft's constant) with `e` 0 at <= 20 % energy rising linearly to 1 at >= 50 % (spec 2.9); the signature is `strengthOf(world, thinker, craft)`.
4. `STS.mind.snapshot(world, craft)` returns `ctx`: `{ world, craft: view, radius, enemies: [view], allies: [view], crafts: [view of all other craft], markers: [] (S21 fills: read `world.markers` if present), odds, ref, focus, enemyNear, inDanger, allyCentroid, rally, lastContact }`. A **view** = `{ id, x, y, pos: [x, y], team, hull, shieldIntegrity, hullIntegrity, energyFraction, energy, energyMax, strength, shieldFraction, hullCost, cost (hull + parts), dangerSmall, dangerLarge (hull.dangerZone), weaponMaxRange (longest real weapon), shotUsWithin(sec), shotAlliesWithin(sec), shotByAllies(sec) (from `world.shotLog`, relative to the thinking craft), condition }`. Only ships within `radius` (enemies, allies); ships not destroyed. All derived values exactly per spec 4.2: `odds` (distance weights 1 up to 400 u, linear to 0.25 at 1200 u; no enemy = `undefined`), `ref` (furthest current weapon target), `focus`, `inDanger` (enemy within `constants.safeDistance` **and** own shield fraction <= `lowShield`; a craft without a shield is never in danger), `enemyNear`, `rally`.
5. Tests (group `ED S20 snapshot`): defaults of settings per role; `groupsOf` order and ids for a craft with 2 weapons and a converter; strength numbers (energy 20 % -> 0, 35 % -> `sqrt(points / 2)`, 50 % -> `sqrt(points)`; offline -> 0); odds with one enemy at 300 u (weight 1) and one at 1200 u (0.25); no enemy -> no odds; radius filter; `inDanger` true for enemy at 500 u and shield at 20 %, false at 800 u; `enemyNear`; `shotUsWithin(30)` from a hand-made shot log; snapshot is pure (does not change the world or draw random numbers: compare `world.random()` before and after on a copy of the seed).

## Done when
Green. No inputs registered yet.

Settings defaults come from role data and are role constants (`p:`); `initCraft` takes the role from `craft.config.role`.

**R1:** every number named above is a default: read it through `STS.mind.num` / `defOf` and keep it in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S20 "craft.mind state, settings, groups, strength, snapshot" "ctx shape: ctx.craft is a view (x,y,pos,energyFraction,...), ctx.enemies/allies/crafts are views, ctx.markers is the live marker list; later steps add ctx.point, ctx.candidate, ctx.group, ctx.goalTarget"`
