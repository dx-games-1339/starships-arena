# S07 — Retire Mole, the old cannons and shields
**Phase B Hulls and components · Needs:** S06 · **Size:** about 90 lines + test migration

## Read
`grep -rnE "mole|small_cannon|medium_cannon|small_shield|medium_shield" sts/js tools` (do not open whole files).
## Do
1. Remove them from `catalog.js`. Product code, AI, demo battle and balance tool use the new ids (demo battle: firefly and raptor with `c1_cannon`, `c1_shield`).
2. Old hit-model tests depend on their exact numbers: do not rewrite them. Add `STS.tests.legacyData()` in the test files, which re-freezes `STS.data` with the removed Mole and parts added (same pattern as `maps.js`), and call it once before those groups. Test fixtures only; the product never sees them.
3. Fix the few tests that list catalog ids.
4. Tests (`ED S07`): the product data loaded without the test fixture holds exactly three hulls and the D9 parts.
## Close
`node tools/ed-closeout.js S07 "old hull and parts retired; legacy test fixture" "notes"`
