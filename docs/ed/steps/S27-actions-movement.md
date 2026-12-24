# S27 — Actions: movement
**Phase D Decision engine · Needs:** S24, S26 · **Size:** about 170 lines + 18 tests

## Read
Spec 6 (point sampling). Demo lines 1054 to 1061 (`samplePointInDisk`), 1548 to 1597 (`pointContext`, `samplingPoints`, `planMoveToSampledPoint`), 1626 to 1700 (`ACTIONS` entries `holdPosition`, `moveToPowerDraw`), 1711 to 1763 (`ACTION_PARAMS`, defaults only).

## Do
New file `sim/mind/actions-move.js`, registering: `moveToSampledPoint` (`samples` from the `intelligence` input or number, uniform disk `angle = 2 pi rand, r = R sqrt(rand)` clamped to the map; `R` = evaluation radius; `around: {ally:'needAlly'|marker, radius}` as spec 6 says (the ally variant is used from S37: accept the option, return no points if the helper `STS.mind.needAlly` is missing); each point scored with `pointFactors` via `pointContext`; `minPointScore`, `positiveOnly`; best point, random tie-break through the `tie` callback; payload `{ kind: 'move', point, ... }`), `holdPosition` (instant, payload `hold`), `moveToPowerDraw` (instant; point at 80 % of the radius of the nearest power-source area using `STS.mind.nearestPowerSource`; no source: vetoed). Each registers a `start(world, craft, inst)` hook used by S26: move -> `sim.orderMove` (a rejected order ends the task `cancelled`), hold -> stop.
Draw order: samples consume `world.random()` two numbers per point, in order; previews use the preview stream.
Tests (group `ED S27 movement actions`): points inside the disk and the map; count equals intelligence; same seed same points; scoring picks the point with the best factor sum (use a tiny fake task); `minPointScore` rejects; `moveToPowerDraw` target is at 0.8 of the marker range along the line, vetoed without source; a placed move task orders the craft and completes on arrival (run the world); an offline craft's `orderMove` rejection ends the task.

Action parameters are read with `num(craft, 'a:<type>/<name>')` (S18).

**R1:** every number named above is a default: read it through `STS.mind.num` / `defOf` and keep it in `STS.mind.schema`.

## Data for the decision UI (D20)
Return every scored item with `id`, `pos` (a copy), `score` and its factor `lines` in `plan.items` (S25).

## Close
`node tools/ed-closeout.js S27 "movement actions" "actions have start(world,craft,inst)"`
