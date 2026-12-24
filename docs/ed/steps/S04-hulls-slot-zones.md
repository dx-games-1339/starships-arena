# S04 — Demo hulls and slot zones: data and rules
**Phase B Hulls and components · Needs:** S03 · **Size:** about 120 lines + 16 tests

## Goal
Firefly (updated), Raptor and Bastion exist with exterior and interior slots (D8). Mole and the old parts stay until S07.
## Read
DECISIONS D8. `data/catalog.js` (hulls, equipment), `sim/rules.js validateCraft`, `sim/fleet.js` (`canAddEquipment`), demo lines 382 to 420 (slot rules).
## Do
1. Hull data from the D8 table, all fields (`slots: { exterior, interior }`, `energyMax`, `moveUpkeep`, composition, jump, dangerZone). Raptor and Bastion use the Mole's generated model with their own class and seed until S08. Mole gets `slots: { exterior: 4, interior: 4 }`.
2. Every equipment item gets `zone`: weapons `any` (either kind, never split), shields `interior`. `rules.slotUsage(hullId, ids)`; `validateCraft` and `canAddEquipment` check each zone and name the zone in the refusal. Prices are the listed `cost` (no 30-per-slot rule any more): update the price comment and tests.
3. Balance sections accept the new fields.
4. Tests (`ED S04`): usage and refusals per zone; costs; each hull validates when full.
## Done when
Green.
## Close
`node tools/ed-closeout.js S04 "Raptor, Bastion, exterior/interior slots" "UI still shows one slot bar (S05)"`
