# S24 — Inputs: points, candidates, weapon groups
**Phase D Decision engine · Needs:** S22 · **Size:** about 170 lines + 22 tests

## Goal
The `point.*`, `obj.*`, `group.*` inputs the Scout needs, the contexts that carry a point or a candidate, and the danger-zone set.

## Read
`ROLE-NEEDS.md` (S24 list). Demo lines 1548 to 1560 (`pointContext`), 1036 to 1083 (`segmentDist`, geometry helpers), 2054 to 2064 context only for how `ctx.point` and `ctx.candidate` are used, the `INPUTS` entries named, 1107 (`dangerZonesContainingPoint`). DECISIONS D3, D10.

## Do
New file `sim/mind/inputs-spatial.js`: geometry helpers (`dist`, `segmentDist`, `borderDistance` of the map rectangle per D10); `STS.mind.pointContext(ctx, p)` and `STS.mind.candidateContext(ctx, obj, group)` returning derived contexts like the demo (`ctx.point`, `ctx.candidate`, `ctx.group`). Register inputs: `point.borderDistance`, `point.relativeRange`, `point.nearestEnemyDistance`, `point.pathEnemyDistance` (closest the straight path from the craft passes an enemy), `point.allyCentroidDistance`, `obj.distance`, `obj.hullCost`, `obj.hitChanceFromMe` (this group's weapon: `shotOdds(...).chance / 100`; a converter group: 1), `obj.shotMeWithin {window}`, `obj.shotAlliesWithin {window}`, `obj.alreadyTargeted`, `obj.energyUpkeep` (for power parts), `group.hasTarget`, `group.hitChance` (on the group's current target, 0 if none), `group.allFiring` (all weapons of the group are aiming or cooling down toward a target), `group.bestTargetOrdered` (left as a function reading `ctx.bestTargetOrdered`, set by S28; return false until then), `group.hasPoweredWeapon` (not in `partsOff`, not busy), and set `dangerZonesContainingPoint` (other craft of either side whose large danger zone holds the point).
Tests (group `ED S24 spatial inputs`): each input exact; `pathEnemyDistance` for a path passing 100 u from an enemy; `borderDistance` near each of the four edges; hit chance equals `shotOdds`/100; windows respect 30 s; contexts do not mutate the base ctx.

## Done when
Green. `roleStatus('scout').missing.inputs` should now be empty (sets and actions still missing).

## Changes in v2 (these win over the text above)
`obj.hitChanceFromMe` follows the demo accuracy curve through `shotOdds`.
**R1:** every number named above is a default. Read it through `STS.mind.num` / `defOf` and make sure it appears in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S24 "point, candidate and group inputs" "group.bestTargetOrdered reads ctx.bestTargetOrdered, filled by S28"`
