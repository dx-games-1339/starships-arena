# S13 — Energy Converter transfer
**Phase C Energy · Needs:** S10, S11 (S12 for powerParts) · **Size:** about 140 lines + 16 tests

## Goal
A device that moves energy from its craft to an allied craft: 130 u range, 20 s aim once per new target, 10 energy/s, no loss.

## Read
Spec 2.6 and 9.5, 9.7. Demo lines 2445 to 2472 (`runConverter`). DECISIONS D4. Game: `world.js makeCraft`, `energy.js`.

## Do
1. `makeCraft`: `c.converters = []` from equipment of `kind: 'converter'`: `{ id: c.id + '-cv' + i, type, state: 'idle' | 'aiming' | 'beam' | 'halted', target: null, aimRemaining: 0, halted: null }`. They are NOT in `c.weapons`. Group ids `G<n>` come later from the mind (S20).
2. New file `sim/converter.js` (add to index.html, tests.html, load.js, Node guard): `sim.assignAllyTarget(world, craftId, idx, targetId)` (target must exist, be an ally, not itself, the craft not offline; same target keeps state; a new target resets to `aiming` with `aimRemaining = aimTime`, clears `halted`), `sim.clearConverterTarget`, `sim.stepConverters(world, c)` pushed on `craftSteps` (per tick, per converter, only if the craft is online): the exact loop of spec 2.6: halted for the same target does nothing; receiver full -> `halt('full')`; beam was on and receiver left range -> `halt('outOfRange')`; aiming counts down (runs even out of range); out of range -> wait; `amount = min(rate*dt, giver.energy, receiver.energyMax - receiver.energy)`; transfer; receiver full afterwards -> `halt('full')`. Events `ConverterBeamStarted { craftId, converterId, targetId }`, `ConverterHalted { craftId, converterId, targetId, reason }`. A craft that goes offline keeps its converter state but does not transfer. Switched-off converters (`partsOff`) do not transfer and pay no upkeep. DEMO-QUIRK 9.5: no reserve for the giver.
3. `sim.powerParts` (S12) now includes converters (`converter: true`).
4. `sim.convertersTargeting(world, targetId)` returns `[{ giver, converter }]` for every converter of an allied craft whose `target` is that craft, in any state except `halted` (DEMO-QUIRK 9.7: "being fed" ignores aim and range). Used by S23.
5. Tests (group `ED S13 converter`): **spec 10 row:** giver with energy 140, generation 0, no upkeep, receiver empty 100 u away, 40 s: after the 20 s aim 10 energy/s, giver ends at 10, receiver at 130 (set `energyMax`/`energy`/`generation` on the craft objects directly); out of range: aims for 20 s then waits, no transfer; the beam halts with `outOfRange` when the receiver moves away and with `full` at max; a halted converter stays idle until a new target; enemy or self target refused; two converters transfer 20/s; an offline giver transfers nothing; transfer never exceeds giver energy; deterministic.

## Done when
Old tests pass; new group green.

## Changes in v2 (these win over the text above)
`makeCraft` reads converters from equipment, in either slot kind (see DECISIONS D8). The "Energy Converter cost 60" of older text is 40 (D9).

## Close
`node tools/ed-closeout.js S13 "energy converter device" "craft.converters; sim.assignAllyTarget/clearConverterTarget/stepConverters/convertersTargeting; events ConverterBeamStarted, ConverterHalted"`
