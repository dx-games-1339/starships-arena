# S09 — Energy data: modules, converter and energy fields
**Phase C Energy · Needs:** S07 · **Size:** about 100 lines + 14 tests

## Goal
All energy numbers exist as data, are part of the Game Balance file, and a pure helper turns a hull plus equipment into an energy budget. No simulation yet.

## Read
`DECISIONS.md` D2, D8, D9 (the seed numbers). Spec 2.1 and Appendix A "Example energy budgets". `sts/js/data/catalog.js` (the hulls, weapons, shields, rules, `equipment` lines), `sts/js/data/balance.js` (`SECTIONS`, `build`, where `equipment` is rebuilt), `STS.rules.validateCraft` in `sim/rules.js`.

## Do
1. `catalog.js`: add to hulls `energyMax`, `generation`, `moveUpkeep`; to weapons `energyUpkeep`, `shotEnergy`; to shields `energyUpkeep`, `regenEnergy`; values from the D9 table. New top-level `modules` (`small_reactor`, `medium_reactor`, `small_battery`, `medium_battery`; `type: 'module'`, `id, name, slots, cost` (30 per slot), `energyMax`, `generation`) and `devices` (`energy_converter`: `type: 'device'`, `kind: 'converter'`, `slots 2`, `cost 60`, `transferRate 10`, `range 130`, `aimTime 20`). `equipment = Object.assign({}, weapons, shields, modules, devices)`. Add `rules.energy = { offlineSeconds: 30, powerSwitchSeconds: 10, upkeepPeriod: 1, shotLogSeconds: 30 }` (demo: `OFFLINE_SECONDS`, `POWER_SWITCH_SECONDS`, line 299 to 303). Export `modules` and `devices` in `STS.data`.
2. `balance.js`: add `{ path: 'modules' }` and `{ path: 'devices' }` to the `combat` section and make the rebuilt `equipment` include them. Run the balance tests and fix expectations that list the section keys.
3. `rules.js`: add pure `STS.rules.energyStats(hullId, equipmentIds)` returning `{ energyMax, generation, upkeepStill, upkeepMoving, shotCosts: [per weapon] }` (sum of hull + modules for max and generation; upkeep = weapons + shield, moving adds `hull.moveUpkeep`; spec 2.1 and 2.2). `validateCraft` needs no change if modules and devices count slots and cost generically; verify.
4. Anything that lists `STS.data.equipment` (grep `equipment` in `ui/lobby.js`, `sim/ai.js`, `sim/fleet.js`) must keep showing and choosing only weapons and shields for now (S14 adds the rest). Filter by type where needed.
5. Tests (group `ED S09 energy data`): every new field is a finite number >= 0; price = 30 x slots for every new part; `equipment` contains them; the balance file round-trips them (export, validate, build) and an out-of-range or unknown key is refused; `energyStats` for Firefly + Small Cannon + Small Shield equals the sum computed from data (never hard-code tunable numbers: read them from `STS.data`); AI fleets built with seed 1 and 2 are unchanged (compare with the fleets built before your edit, captured at the start of the step).

## Done when
All old tests pass unchanged, new group green.

## Changes in v2 (these win over the text above)
Replace the data of point 1 and `DECISIONS D2, D8, D9` reading with: the D8 and D9 tables of v2. There are no `small_reactor` / `medium_battery` parts and **no hull `generation`**. Modules: `c1_reactor, c1_battery, c2_reactor, c2_battery, medium_battery_array` (`zone: 'interior'`); `devices.energy_converter` (`zone: 'any'`, cost 40, `transferRate 10, range 130, aimTime 20`). Energy fields go on the c1/c2 weapons and shields. `energyStats.generation` comes from modules only. Price rule "30 x slots" is gone: use the table's costs. Point 4 and the "AI fleets unchanged" test stay.

## Close
`node tools/ed-closeout.js S09 "energy data, modules, converter, balance sections, rules.energyStats" "tests read tunable numbers from STS.data; S14 must show modules and devices in the lobby"`
