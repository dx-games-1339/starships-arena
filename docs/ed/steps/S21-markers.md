# S21 — Markers
**Phase D Decision engine · Needs:** S20 · **Size:** about 130 lines + 14 tests

## Goal
The team-shared points on the map, their life cycle and query sets.

## Read
Spec 7, 2.8 (marker names). Demo lines 454 to 467 (`MARKER_TYPES`), 2169 to 2184 (`addMarker`, `knownMarkers`), `expireMarkers` (grep it), 1098 to 1108 (`SETS`), 1282 to 1284 (`borderDistance`, `inSafeArea`).

## Do
1. New file `sim/mind/markers.js`. `world.markers = []` created in `createWorld` (always). A marker: `{ id: 'mk<n>', type, pos: [x,y], range, value, side(team), craftId, creatorAuthority, assignees: [], targetId?, placedTick, deadlineTick }`. `STS.mind.addMarker(world, craft, type, pos, opts)` (type must be in `markerTypes` and `implemented`; ids from a counter in the world, deterministic) emitting new event `MarkerPlaced { markerId, type, craftId, team, x, y, range }`; a pre-step (`sim.preSteps.push`) removes expired markers and emits `MarkerExpired`. `STS.mind.knownMarkers(world, craft, radius)`: own team, live, whose area reaches into the radius.
2. Snapshot: `ctx.markers` now = `knownMarkers`. Add `STS.mind.borderDistance(pos, marker)` (`dist - range`, negative inside).
3. Register sets: `safeMarkers`, `positionMarkers`, `knownPowerDrawMarkers`, `powerDrawMarkers` (assigned to this craft) exactly as demo lines 1101 to 1105.
4. Tests (group `ED S21 markers`): add and read back; expiry at the deadline tick with event; visible only to the own team; area reach into the radius (marker 1100 u away with range 200 is known to a craft with radius 1000, one with range 50 is not); `borderDistance` signs; each set filters right; ids deterministic across two runs; unknown or unimplemented type throws.

## Done when
Green.

## Changes in v2 (these win over the text above)
**R1:** every number named above is a default. Read it through `STS.mind.num` / `defOf` and make sure it appears in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S21 "markers and marker sets" "STS.mind.addMarker/knownMarkers/borderDistance; events MarkerPlaced, MarkerExpired"`
