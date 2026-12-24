# S35 — Role Combat: Detachment
**Phase E Roles · Needs:** S33 · **Size:** about 140 lines + 16 tests

## Read
`ROLE-NEEDS.md` (Combat: Detachment), spec 7, Appendix C `detachmentMarking/Movement/Fire`, Appendix D `placeAdvanceMarker`, `placeStandoffMarker`, `moveToPositionMarker`, `detachmentAttack`; demo `placePositionMarker` action (grep in `ACTIONS` 1626 on), `nearestPositionMarker` 1153, inputs named. DECISIONS D10 (assumed enemy position).
## Do
`sim/mind/role-detachment.js` and `actions-marker.js`: register inputs `point.advanceProgress`, `point.stepLength`, `point.enemyPressure` (0 at 600 u, 1 at 175 u per enemy, summed), `craft.positionMarkerBorderDistance`, `craft.hasPositionMarker`; action `placePositionMarker` (sampled like movement, place only if the best score > 0, marker `takePosition`, range 300, lifetime 90). Snapshot: `assumedEnemyPos` already exists (S20). `moveToSampledPoint` with `around: { marker: 'takePosition', radius: 'marker' }` must work (spec 6: closest such marker within the radius, else a point on the radius edge toward it): implement that option now. Ready flag true.
Tests (group `ED S35 detachment`): `advanceProgress` signs; `enemyPressure` at 600/175/400 u; marker placed with the right range and lifetime and only when no other position marker is near (`-80 per marker`); the around-marker sampling disk; a 4 v 4 detachment battle places markers and moves into them.
## Changes in v2 (these win over the text above)
**R1:** every number named above is a default. Read it through `STS.mind.num` / `defOf` and make sure it appears in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S35 "Combat: Detachment role" "around-marker sampling implemented; placePositionMarker exists"`
