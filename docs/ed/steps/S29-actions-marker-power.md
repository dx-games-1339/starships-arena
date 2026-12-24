# S29 — Actions: marker and power switching
**Phase D Decision engine · Needs:** S12, S21, S26 · **Size:** about 130 lines + 14 tests

## Read
Demo lines 1613 to 1625 (`planSwitchComponent`), `ACTIONS` entries `placeMarker` and `switchComponent` (1626 to 1700), `ACTION_PARAMS` for them (1711 on), spec 6 (`switchComponent`). DECISIONS D9 (quirks 9.1, 9.2).

## Do
New file `sim/mind/actions-marker.js` (marker and power actions of this and later steps). Register `placeMarker` (instant; payload marker `scoutedSafe` at the craft position with range `markerRange` 400, lifetime `markerLifetimeSeconds` 120, value `markerSafeValue`, all three `a:` constants; the start hook calls `STS.mind.addMarker` and sets `craft.mind.lastMarkAt`), and `switchComponent` (component `power`, mode `off`/`on`; scores every switchable part with the action's `candidateFactors` using `obj.energyUpkeep`; one task switches **all** parts whose score is above 0; payload `{ kind: 'power', mode, componentIds }`; start hook -> `sim.switchParts`; vetoed without parts). Register input `obj.energyUpkeep` if S24 left it out.
Tests (group `ED S29 marker and power actions`): a placed `placeMarker` task adds a marker with the right type, range, lifetime, creator authority and updates marker recency; `switchComponent` off picks the parts with upkeep (weapon 0.05 gives 0.5 points, shield 0.15 gives 1.5), vetoed when none; placed task switches them after 10 s; `-200 debugReasons` makes `powerOff` unreachable through the thinking cycle (DEMO-QUIRK 9.1: test that the factor sum is below 0 for the data as generated).

**R1:** every number named above is a default: read it through `STS.mind.num` / `defOf` and keep it in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S29 "placeMarker and switchComponent actions" "actions-marker.js is where later marker actions go (placePowerDrawMark S36, placePositionMarker S35, placeSupplyZone S37, placeCoverMarker S39, placeInterceptionMarker S40)"`
