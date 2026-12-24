# S39 — Role Combat: Screening, cover
**Phase E Roles · Needs:** S30 · **Size:** about 170 lines + 16 tests

## Read
`ROLE-NEEDS.md` (Screening, S39 lists), spec 4.2 (`guardTarget`), Appendix C `screenMovement`, `screenMarking`, Appendix D `guardPosition`, `placeCoverMarker`; demo lines 2054 to 2064 (`guardEvaluation`), 1155 (`ownGuardZone`), the inputs named, `placeCoverMarker` in `ACTIONS`.
## Do
`sim/mind/role-screening.js`: `STS.mind.guardEvaluation(world, craft, allies)` (the most expensive ally above `highValueThreshold` whose live cover markers total at most `its cost x overguarding`; none while this craft has a cover marker of its own), register `craft.hasCoverZone`, `craft.enemyInRadius`, `craft.hasGuardTarget`, `point.inOwnGuardZone`, `point.ownGuardZoneDistance`, `point.guardTargetDistance`, `point.inOtherGuardZone`, `point.inDangerZone`; make `craft.inCover` true when the craft is inside a friendly cover marker (S22 returned false); action `placeCoverMarker` (marker `cover`, range 400, lifetime 240, value = ship cost of the guard, `targetId` the asset; place only if best > 0), `guardPosition` uses `moveToSampledPoint` with `positiveOnly`. Cost of a craft = hull cost + parts (`view.cost`, S20).
Tests (group `ED S39 screening cover`): guard target choice with costs 600/400 and threshold 500; over-guarding limit; marker placement range, value and target; guard position inside the zone scores +100; `positiveOnly` leaves the craft still when no point is positive.
## Changes in v2 (these win over the text above)
**R1:** every number named above is a default. Read it through `STS.mind.num` / `defOf` and make sure it appears in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S39 "Screening: cover" "screening ready only after S40"`
