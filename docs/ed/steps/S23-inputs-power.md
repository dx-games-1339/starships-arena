# S23 — Inputs: craft power and scouting
**Phase D Decision engine · Needs:** S12, S13, S21, S22 · **Size:** about 140 lines + 18 tests

## Goal
Inputs about power sources, being charged, scouted areas and the reference target.

## Read
`ROLE-NEEDS.md` (S23 list). Demo lines 1113 to 1122 (`powerOffUseful`, `nearestPowerSource`), 2331 to 2335 (`fedByGenerator`, `ownMarker`), the `INPUTS` entries named, spec 2.8 (Receivers), 4.2 (`lingeringScouted`, `powerOffUseful`). DECISIONS D15.

## Do
In `inputs-craft.js` (extend) register: `craft.lingeringScouted` (no enemy and both the craft and its move destination inside `scoutedSafe` areas), `craft.referenceTarget.exists`, `craft.referenceTarget.relativeDistance` (distance to the reference target in the craft's preferred ranges), `craft.powerOffWhileRecharging` (`powerOffUseful` and recharging, `powerOffUseful` per spec 4.2), `craft.powerSourceRange` (distance to the nearest power-source area as a share of 80 s of travel at hull speed; no source in radius: no reading), `craft.inPowerArea`, `craft.gettingCharged` (inside a power draw area and `sim.convertersTargeting` (S13) of a craft that is an assignee of a power-source marker: DEMO-QUIRK 9.7). Helpers exported for later steps: `STS.mind.nearestPowerSource(ctx)`, `STS.mind.fedByGenerator(world, craft, insideRequired)`.
Tests (group `ED S23 power inputs`): each input with exact numbers; `gettingCharged` true when a generator assigned to a powerDraw marker has a converter aimed at the craft inside the marker, false outside the area, true while the converter is still aiming (quirk); `powerSourceRange` for a source 400 u away with speed 8.33; `lingeringScouted` cases.

## Done when
Green.

## Changes in v2 (these win over the text above)
`powerSourceRange` uses the real hull speed from the hull's crossing time and the map diagonal.
**R1:** every number named above is a default. Read it through `STS.mind.num` / `defOf` and make sure it appears in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S23 "power and scouting inputs" "STS.mind.nearestPowerSource, fedByGenerator exported"`
