# S44d — Transfer actions
**Phase F Actions · Needs:** S44b · **Size:** about 90 lines + 12 tests

## Read
`ACTIONS.md`. `sim/converter.js`, `sim/actions.js`, `mind/role-supply.js` (mission tally).
## Do
`transfer` and `transferAmount` (slot `converter:<id>`). Count delivered energy per converter for the amount; never exceed it. Completed when the target is full (also already full) or leaves range after having been in it, or the amount is delivered. Out of range from the start, or giver with no energy: waiting. Remove the "not an ally" check in `assignAllyTarget`; refuse the craft itself. Planners still offer allies only. `assignees`: every converter, unavailable when weapons are off or it is switched off.
Tests (`ED S44d`): full; leaving range; waiting then in range; amount exact with a last partial tick; two converters on one target; an enemy can be fed; supply tally unchanged.
## Close
`node tools/ed-closeout.js S44d "transfer actions, any craft can be fed" "tasks not moved yet"`
