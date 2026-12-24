# S10 — Energy core: capacity, generation, upkeep, offline
**Phase C Energy · Needs:** S09 · **Size:** about 150 lines + 16 tests

## Goal
Craft carry energy; energy is generated and consumed once a second and a craft that cannot pay its upkeep goes offline for 30 s.

## Read
Spec 1 (tick order), 2.1 to 2.4. Demo lines 298 to 330 (`isOffline`, `energyMaxOf`, `energyUse`, `runEnergy`) and 2530 to 2546 (`stepTick`). Game: `sim/world.js` `makeCraft`, `createWorld`, `moveCraft`, `step`, the `events` table.

## Do
1. `world.js`: `makeCraft` adds `energyMax`, `generation` (from `rules.energyStats`), `energy` (= energyMax), `offlineUntil: 0`, `partsOff: []` (ids of switched-off parts, used from S12). New event names: `CraftOffline { craftId, until }`, `CraftOnline { craftId }`.
2. Make `step()` extensible, once, for the whole project: `sim.preSteps = []`, `sim.craftSteps = []`, `sim.postSteps = []` (arrays of functions). In `step()`: after `tick++`, run `preSteps` (world); keep the think clock (`sim.stepThinkClock`); in the per-craft loop run `craftSteps` (world, craft) just before `moveCraft`; after `stepWeapons` run `postSteps` (world). Existing results must not change (they start empty).
3. New file `sim/energy.js` (add it to `index.html` after `damage.js`, `tests.html`, `tools/load.js`, the Node guard): `sim.isOffline(world, c)` (`world.tick < c.offlineUntil`), `sim.energyFraction(c)`, `sim.energyUse(world, c)` per second exactly as spec 2.2 (move upkeep when the craft has a destination, switched-on weapon and shield upkeep, shield `regenEnergy` while the shield is regenerating: use the game's rule from `damage.js stepShields`, extract a tiny helper `sim.shieldRegenerating(world, c)` there), and `sim.stepCraftEnergy(world, c)` pushed onto `sim.craftSteps`: on ticks that are a multiple of `1 / dt` run the demo's `runEnergy`: `next = energy + generation - use`; if `next < 0`: `offlineUntil = tick + 30 s`, every weapon loses its aim (state `aiming`/`ready` -> `idle`, `aimRemaining` 0, target kept), emit `CraftOffline`, `next = energy + generation`; `energy = min(energyMax, next)`. Every tick, if a craft was offline and `tick >= offlineUntil`, emit `CraftOnline` once (keep `c.wasOffline`).
4. An offline craft does not move: in `moveCraft`, return early with speed 0 and the destination kept (D14). An offline craft pays no upkeep (`energyUse` returns 0) and keeps generating.
5. Tests (group `ED S10 energy core`, use `ED.world`): start energy = max; a craft with generation > upkeep stays at max; one second of a known craft (Firefly, `c1_cannon`, `c1_shield`, `c1_reactor`, idle) changes energy by exactly `generation - upkeepStill`; moving adds `moveUpkeep`; **spec 10 row:** a craft with 0.5 energy and upkeep above generation goes offline at the next whole second, stays offline 30.0 s, does not move meanwhile, pays nothing, then `CraftOnline`; energy never below 0 or above max; two runs with the same seed give equal `sim.snapshot`.

## Done when
Old tests pass. Energy is always on; a craft without a reactor generates nothing. Old tests whose craft now run dry get `generation` set on the craft object in the test helpers, not a rule change.

## Close
`node tools/ed-closeout.js S10 "energy core, offline, step() extension arrays" "preSteps/craftSteps/postSteps exist in world.js; sim.isOffline, sim.energyUse, sim.shieldRegenerating available; weapons are not gated yet (S11)"`
