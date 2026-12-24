# S37 — Role Supply: Delivery, marking
**Phase E Roles · Needs:** S36 · **Size:** about 180 lines + 16 tests

## Read
`ROLE-NEEDS.md` (Supply: Delivery, S37 lists), spec 2.8 (Delivery: Marking), demo lines 1118 to 1155 (`deliveredReduction`, `allyClusters`, `neediestAlly`), 2237 to 2243 (`clusterRows`), `placeSupplyZone` in `ACTIONS`, goals `supplyMarking`, task `energyDeliveryMark`.
## Do
In `role-supply.js`: `STS.mind.allyClusters(world, craft)`, `STS.mind.needAlly`, `deliveredReduction` exactly per the spec (cluster centred on each ally in the radius, allies within the craft's `preferredRange`, `ratio = missing energy / (0.8 x own energyMax)`, score = the "allies need charging" curve minus the delivered-zone penalties; best score wins, tie to more missing energy, then first). Register `craft.allyNeed`, `craft.allyInDeliveredZone`, `craft.allyDeliveredBorderDistance`, `point.needAllyDistance`, `point.safeZoneDistance`, `point.inDeliveredZone`, `point.deliveredBorderDistance`; action `placeSupplyZone` (sampling `around: { ally: 'needAlly', radius: 500 }` from S27; place only if best > 0; marker `supplyZone`, range 110, lifetime 900; sets `craft.mind` link so `hasSupplyZone` can read it in S38). Trace rows for the cluster choice (`clusterRows`) go into the trace of S25 (`trace.goals[].clusters`).
Tests (group `ED S37 delivery marking`): cluster choice with three allies and known missing energy (hand numbers); the delivered-zone penalty (-35 inside, curve [1:-35, 400:0] outside); zone marker placed near the needy ally with range 110; none when all allies are full; no second zone while one exists.
## Changes in v2 (these win over the text above)
**R1:** every number named above is a default. Read it through `STS.mind.num` / `defOf` and make sure it appears in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S37 "Supply: Delivery marking" "role not ready until S38"`
