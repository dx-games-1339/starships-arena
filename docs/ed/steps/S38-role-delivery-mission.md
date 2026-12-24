# S38 — Role Supply: Delivery, mission and restock
**Phase E Roles · Needs:** S37 · **Size:** about 190 lines + 18 tests

## Read
`ROLE-NEEDS.md` (S38 lists), spec 2.8 (Delivery: Mission, Restock), demo lines 2331 to 2369 (`arriveHome`, `placeSupplyDelivered`, `arriveAtSupply`), the actions `moveToSupplyZone`, `moveToHomeMarker`, goals `supplyMission`, `supplyRestock`, tasks `moveToSupply`, `resupplyAllies`, `returnHome`, `seekRecharging`, `restockChargeUp`.
## Do
Register inputs `craft.hasSupplyZone`, `craft.hasAnySupply`, `craft.hasArrivedZone`, `craft.hasHomeMarker`, `craft.energyLowNotReturning`, `craft.awayFromSupply`, `craft.inArrivedZone`, `point.powerDrawDistance`, `point.inPowerDrawZone`; actions `moveToSupplyZone`, `moveToHomeMarker` (instant; move to own marker); the mission life cycle in `tasks.js` hooks: leaving drops `supplyHome` at the departure point, arriving at the zone replaces `supplyZone` by `supplyArrived` (range 120, lifetime 70), when it expires `returnHome` is chosen, arriving home places `supplyDelivered` (range 300, lifetime 300, value = energy given during the mission: track `craft.mind.mission.given` from converter transfers: add a `given` counter in `stepConverters`' event data or in a mind subscriber). `seekRecharging` uses sampling `around { marker: 'powerDraw', radius: 500 }, minPointScore 0`. Ready flag true.
Tests (group `ED S38 delivery mission`): zone -> arrived -> resupply -> home -> delivered marker value equals the energy transferred; mission goals score +80 per marker stage; low energy (below 25 %) outside return cancels via `energyLow`; **end to end:** a tanker (Bastion with `medium_battery_array` and `energy_converter`), two low-energy allies and one `powerDraw` source: the tanker restocks, flies to the zone, charges both allies, returns; deterministic.
**R1:** every number named above is a default: read it through `STS.mind.num` / `defOf` and keep it in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S38 "Supply: Delivery role complete" "supplyDelivered markers carry the delivered energy"`
