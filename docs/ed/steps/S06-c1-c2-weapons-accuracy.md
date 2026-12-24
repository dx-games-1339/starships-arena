# S06 — c1/c2 weapons, shields and the demo accuracy curve
**Phase B Hulls and components · Needs:** S05 · **Size:** about 130 lines + 20 tests

## Goal
The D9 weapons and shields exist; hit chance follows the demo's curve (D3).
## Read
DECISIONS D3, D9. `data/catalog.js` (weapons, shields, `distanceAccuracy`), `sim/rules.js` (distance and visibility accuracy), demo (grep `hitChanceAt`), `view/fxMath.js` (grep `weapon` look mapping).
## Do
1. Add the six cannons and two shields of the D9 tables (`vRef` 225 for small and c1 cannon, 275 for the others; `aimVariation` 0.25). Keep the old parts for now. Map each new weapon to the small or medium visual look through a data field `look`.
2. Replace the distance accuracy rule: `100` up to `preferredRange`, linear to `0` at `maxRange`; the visibility cap stays `visibility / preferredVisibility`. Delete `rules.distanceAccuracy`.
3. Rewrite the test groups `8.5`, `8.7` (and 8.6 if it used distance numbers) with hand-computed values for the new curve.
4. Tests (`ED S06`): data equals the D9 tables; 100 % at preferred range, 50 % halfway, 0 at max; a shot event for each new weapon has a look.
## Close
`node tools/ed-closeout.js S06 "c1/c2 weapons and shields, demo accuracy curve" "shield strength 40/250 are defaults, owner to confirm"`
