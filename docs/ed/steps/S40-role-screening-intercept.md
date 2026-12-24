# S40 — Role Combat: Screening, intercept
**Phase E Roles · Needs:** S39 · **Size:** about 170 lines + 16 tests

## Read
`ROLE-NEEDS.md` (S40 lists), spec 4.2 (intercept asset and `threat`), demo lines 2065 to 2091 (`interceptAssetOf`, `interceptState`), `placeInterceptionMarker` action, goal `intercept`, tasks `interceptionMarker`, `interceptionCourse`, `attackInterception`, input `obj.interceptValue` (uncapped factor).
## Do
In `role-screening.js`: `STS.mind.interceptState(world, craft, asset, enemies, radius)`, register `craft.interceptThreat`, `craft.hasInterceptMarker`, `craft.hasYoungInterceptMarker` (younger than `interceptMarkerRenewSeconds` 90), `point.interceptMarkerRange` (distance to the newest interception marker in own maximum weapon ranges), `point.interceptAssetDistance`, `obj.interceptValue` (hit chance of the group's weakest weapon x ship cost of the candidate x its maximum weapon range - its distance to the asset); action `placeInterceptionMarker` (instant: on the line asset -> longest-range enemy at 1.3 x that range; marker `interception`, range 100, lifetime 180, value = asset cost, `targetId`). Ready flag true.
Tests (group `ED S40 screening intercept`): `threat` at the radius edge with and without enough enemy range (1 at once when the enemy can reach); marker position on the line at 1.3 x range; renew rule at 89 s and 91 s; `interceptValue` hand number; a 3 v 3 battle with a screen guarding a Bastion runs cleanly.
**R1:** every number named above is a default: read it through `STS.mind.num` / `defOf` and keep it in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S40 "Combat: Screening role complete" "screening ready"`
