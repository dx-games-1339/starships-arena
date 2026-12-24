# S22 — Inputs: craft state
**Phase D Decision engine · Needs:** S20, S21 · **Size:** about 150 lines + 24 tests

## Goal
The first block of `craft.*` inputs.

## Read
`ROLE-NEEDS.md` (list "inputs built in S22"). Demo `INPUTS` lines 1156 to 1281 (read only the entries named), helpers `inDanger` 1285, `readInput` 1290. Spec Appendix E for the meaning of each.

## Do
New file `sim/mind/inputs-craft.js` registering via `registerInputs`: `always`, `craft.energyFraction`, `craft.recharging` (reads `craft.mind.recharging`), `craft.inDanger`, `craft.enemyNear`, `craft.hasOrder {component}` (a task or running order in that component queue; for `weaponGroup` any group), `craft.hasTask {task}`, `craft.chargingUp` (a task `chargeUp` or `restockChargeUp` is queued), `craft.intelligence`, `craft.opportunism`, `craft.authority`, `craft.markerRecency` (time since the craft placed a marker as a share of `markerCooldownSeconds`; 1 if never), `craft.preservationNeeded` (spec 4.2 / demo: there is something to preserve against: energy latch or enemy near; read the demo), `craft.groups.allHaveTargets`, `craft.inCover` (false until S39: return false), `craft.depleting` (energy balance not positive: generation minus current upkeep <= 0), `craft.hasOtherMove` (a hull task other than the one being evaluated would be cancelled: read the demo), plus the settings inputs `craft.caution`, `craft.aggression` (trivial). Register set `lowPowerAllies` later (S36), not here.
Tests (group `ED S22 craft inputs`): one test per input with a hand-made world and exact values; the `recharging` latch itself belongs to S25 (here only the reader); `markerRecency` at 0 s, 30 s, 60 s, never; `depleting` true with a firing craft and false for a craft with generation above upkeep; `inDanger` agrees with the snapshot.

## Done when
Green.

## Changes in v2 (these win over the text above)
`craft.preservationNeeded` = `recharging` or `inDanger` (demo line 1185). `craft.inDanger` follows D6.
**R1:** every number named above is a default. Read it through `STS.mind.num` / `defOf` and make sure it appears in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S22 "craft state inputs" "roleStatus(scout).missing.inputs shrinks; remaining: S23, S24"`
