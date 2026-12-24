# S28 — Actions: attack
**Phase D Decision engine · Needs:** S24, S26 · **Size:** about 190 lines + 20 tests

## Read
Spec 4.1 (attack range), 6 (target helpers). Demo lines 1598 to 1612 (`candidatesOf`, `planAttackTarget`), 2159 to 2200 (`betterTargetGap`, `bestTargetOrdered`, `groupOnTarget`), 2200 to 2236 (`evaluateTask` group part), 2473 to 2520 (`runWeapons`: how an attack order is applied). DECISIONS D3, D4, D17.

## Do
New file `sim/mind/actions-attack.js`. Register `attackTarget` with candidate sets `enemiesInRadius` and `chargeableAllies` (allies below 100 % energy): every candidate scored with `candidateFactors` (via `candidateContext`), best taken even when negative, payload `{ kind: 'attack', targetId, range }` where `range` = the craft's `preferredRange` (the Skirmisher standoff comes in S34). Implement `group.bestTargetOrdered` (set `ctx.bestTargetOrdered` per group before task evaluation: the top-scoring candidate is already targeted or queued by that group) and `group.betterTargetGap` helper (register the input in S33, but compute the helper here). `start` hook: weapon group -> `assignTarget(world, id, weaponIndex, targetId, { range })`, converter group -> `assignAllyTarget`. A target that cannot be assigned ends the task `cancelled`. Let `evaluateTask` of S25 call a `STS.mind.prepareGroup(ctx, group)` extension point (add it if missing) so these helpers are filled per group.
Tests (group `ED S28 attack actions`): the best candidate wins and a negative best is still taken; `alreadyTargeted` excluded by factor; a placed attack task sets the weapon target and `holdRange`; the weapon fires only within `range`; the task ends when the target dies (`targetGone`) and clears the target; `chargeableAllies` lists only allies below full energy; converter group gets an ally target; `bestTargetOrdered` true after the best is ordered.

## Changes in v2 (these win over the text above)
**R1:** every number named above is a default. Read it through `STS.mind.num` / `defOf` and make sure it appears in `STS.mind.schema`.

## Data for the decision UI (D20)
Return every scored item with `id`, `pos` (a copy), `score` and its factor `lines` in `plan.items` (S25).

## Close
`node tools/ed-closeout.js S28 "attack actions" "STS.mind.prepareGroup(ctx, group) fills per-group helpers; group.betterTargetGap helper exists, input registered in S33"`
