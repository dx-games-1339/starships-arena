# S31 — Lobby: role picker
**Phase D Decision engine · Needs:** S30 · **Size:** about 90 lines + 10 tests

## Read
`ui/lobby.js` (craft detail), `sim/fleet.js` (config setter).
## Do
A "Role" select per craft listing ready roles (name from the data, one-line hint), default Scout; "Set for all craft". Setter validates; clone and deploy keep `config.role` and `config.roleConst`. Warnings: supply role without a converter, combat role without a weapon, shieldless craft (takes the "Have no shield" factors). Keep the file's a11y patterns.
Tests (`ED S31`): setter, clone, deploy carry-over, warnings, not-ready role refused.
## Close
`node tools/ed-closeout.js S31 "lobby role picker" "S32 adds the constants editor next to it"`
