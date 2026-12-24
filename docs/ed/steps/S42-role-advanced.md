# S42 — Combat: Advanced: hunt down goal and tasks
> **SKIPPED, on hold. Do not implement until the owner asks.** Combat: Advanced is work in progress and is not being added for now (DECISIONS D26). The text below is kept for later.
**Phase E Roles · Needs:** S41 · **Size:** about 200 lines + 18 tests

## Read
`ROLE-NEEDS.md` (Combat: Advanced), spec 9.9, DECISIONS D16, actions `moveToPreferredRange`, `attackGoalTarget` (`ACTIONS`), goal `huntDown`, tasks `huntEngageRange`, `huntAttack`. DECISIONS D6, D16.
## Do
`sim/mind/role-advanced.js`: register `obj.shipCostRatio`, `obj.reachOvershoot` (how far beyond the craft's longest weapon range, in half evaluation radii), `obj.killChance`, `obj.danger`, `craft.shieldHigh` (> 70 %), `group.isArmed`, `group.orderedOnGoalTarget`, `group.slowerGroupNotOnTarget`; actions `moveToPreferredRange` (point on the line to the goal target at preferred range; no order within 10 u; instant) and `attackGoalTarget` (instant; order the goal's `bestOf` target). The estimates exist (S41): `obj.killChance` returns the kill ratio, `obj.danger` the 0..1 share. `bestOf` factors with `huntDanger` are uncapped (S19). The placeholder goals `engageAtRange`, `closeIn` stay inert (quirk 9.9). Ready flag true.
Tests (group `ED S42 advanced`): `shipCostRatio`; `huntDown` picks the weak, valuable, safe target in a three-enemy set; slower weapon groups are ordered first; a 2 v 4 advanced battle runs cleanly.
**R1:** every number named above is a default: read it through `STS.mind.num` / `defOf` and keep it in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S42 "Combat: Advanced role" "all 8 roles ready: STS.mind.roleStatus for each has no missing names"`
