# S03 — Remove the old orders: fleet, lobby, AI, runner
**Phase A Remove the old orders · Needs:** S02 · **Size:** mostly deletion + 6 tests

## Goal
No screen, config or tool mentions orders. A craft config is `{ role: 'scout' }`.
## Read
`sim/fleet.js` (`CONFIG_KEYS`, `defaultConfig`, config validation, warnings), `ui/lobby.js` (orders panel: grep `targeting`), `sim/ai.js` (order functions), `sim/demo.js`, `sim/runner.js` (`parseFleet`, counts), `data/catalog.js` (`behaviour`).
## Do
1. `CONFIG_KEYS = ['role']`, default `'scout'`; validation only checks a non-empty string (S30 checks the role exists). Remove order warnings.
2. Delete order data from `catalog.js` and the balance sections, the lobby orders panel (leave a placeholder line "Role: Scout"), AI order logic, order keys in `demo.js` and `parseFleet` (keep `role=`), the `jumps` and `commands` counters.
3. Delete or update the affected tests; do not weaken tests about other things.
## Done when
`npm test` green; `grep -rnE "targeting|fireThreshold|respond_to_commands" sts/js tools` finds nothing.
## Close
`node tools/ed-closeout.js S03 "orders removed from fleet, lobby, AI, demo, runner; config is {role}" "notes"`
