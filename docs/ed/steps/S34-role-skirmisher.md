# S34 — Role Skirmisher
**Phase E Roles · Needs:** S33 · **Size:** about 90 lines + 12 tests

## Read
`ROLE-NEEDS.md` (Skirmisher), spec Appendix B (standoff 0.92), Appendix C `skirmish`, Appendix D `holdStandoff`, `longShot`; demo entries for `craft.nearestEnemyStandoff`, `point.nearestEnemyStandoff`, `point.pathEnemyStandoff`, `obj.standoffRange` and wherever the standoff distance is computed (grep `standoff` in the demo engine).
## Do
`sim/mind/role-skirmisher.js`: register the four inputs; standoff distance of a craft = `0.92 x` its shortest weapon maximum range (a setting `standoff` default 0.92 in the role data; use the game's `STS.data.weapons[type].maxRange`); attack orders of this role carry `range` = standoff distance (extend the payload range of S28 from the task/role: the role's `authority` block holds `standoff`). Make `roleStatus('skirmisher').ready` true.
Tests (group `ED S34 skirmisher`): standoff values for Small and Medium cannon craft (0.92 x 2000 = 1840 and 0.92 x 3000 = 2760, read from data); `holdStandoff` score at ratios 0.7, 0.95, 1.25; point scoring prefers the standoff ring; attack order range; 3 v 3 skirmisher vs frontline battle runs cleanly.
## Changes in v2 (these win over the text above)
The standoff share is the role constant `p:standoffFraction` (0.92). Use the craft's c1/c2 ranges in tests.
**R1:** every number named above is a default. Read it through `STS.mind.num` / `defOf` and make sure it appears in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S34 "Skirmisher role" "standoff range = 0.92 x shortest weapon max range"`
