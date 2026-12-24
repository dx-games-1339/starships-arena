# S44b — Action store: movement, power, markers
**Phase F Actions · Needs:** S44a · **Size:** about 180 lines + 18 tests

## Read
`ACTIONS.md`. `sim/world.js` (orderMove, setCondition, craft creation, events), `think-clock.js` (halt), `energy.js` (switchParts, stepCraftPower), `mind/markers.js` (addMarker).
## Do
New `sim/actions.js` (loaded after `converter.js`; index.html, tests.html, load.js, guard): the API of `ACTIONS.md`, `craft.actions = []`, a `craftSteps` step, rules 1, 3, 4, 7. Types: `move` (orderMove; while offline it keeps the destination, D14), `jump` (always refused, "jump is not implemented"; `sim/jump.js` is not connected, D12), `switchOn`, `switchOff` (switchParts; one switch at a time, a refusal "busy" means waiting), `placeMarker` (only implemented marker types; default range, value, lifetime from addMarker; needs `craft.mind`). Events `ActionSet`, `ActionEnded` (reason completed | cancelled | replaced) in `sim.events` and `logLine`. Put actions in `sim.snapshot`.
Nothing but tests creates actions yet.
Tests (`ED S44b`): each type starts and ends; replace in slot; identical order kept; offline pauses and resumes; Damaged removes a move; cancel halts; jump refused; determinism.
## Close
`node tools/ed-closeout.js S44b "action store: move, power, marker" "tasks still drive devices directly"`
