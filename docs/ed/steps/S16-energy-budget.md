# S16 — Energy budget sheet
**Phase C Energy · Needs:** S15 · **Size:** about 90 lines + 6 tests

## Goal
Show the owner what the c1/c2 energy numbers do to typical ships, before roles exist.
## Read
`tools/balance.js` (command table), `rules.energyStats`, DECISIONS D9.
## Do
`tools/balance.js budget`: for a list of reference loadouts per hull (in data) print capacity, generation, upkeep still and moving, shots per minute paid by the surplus, seconds of full fire until 30 %, seconds to recharge from 30 % to 65 %. Write `docs/ed/ENERGY-BUDGET.md` with the table and three plain findings (who can never recharge, who never runs short). Change no numbers.
Tests (`ED S16`): one loadout by hand; `--json`.
## Close
`node tools/ed-closeout.js S16 "energy budget sheet" "findings in docs/ed/ENERGY-BUDGET.md for the owner"`
