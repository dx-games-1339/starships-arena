# S44e — Tasks run through actions
**Phase F Actions · Needs:** S44c, S44d · **Size:** about 200 lines + 20 tests. Split into movement first, then weapons, if time runs short.

## Read
`ACTIONS.md`. `mind/tasks.js`, `think.js`, `plans-*.js` `start` hooks, `role-supply.js` (`start` and `done` hooks).
## Do
* A started task only calls `sim.actions.set(..., { owner: inst.uid })`. No task or planner code calls orderMove, halt, assignTarget, assignAllyTarget, switchParts or addMarker directly (role-supply hooks may keep their own bookkeeping).
* Mapping: move -> `move`; attack on a weapon -> `shootAtDistance` with the order range, else `shoot`; attack on a converter -> `transfer`; power -> `switchOn`/`switchOff`; marker -> `placeMarker`; hold -> no action, and the move action is removed.
* Cancel rules and deadlines stay on the task. Ending a task removes only actions it still owns. When a task replaces another, set the new actions **before** releasing the old, so an identical action is kept (rule 1).
* Rule 6: actions ending end the task. `done` hooks still run on `completed` only.
* A manual action (no owner) put on a slot used by tasks ends all tasks of that component, head and queued, reason `replaced`, without starting the next one (D33). A task set later by the AI replaces a manual action.
* A transfer task now ends when the target is full or gone out of range.
Tests (`ED S44e`): the same target re-chosen keeps `aimRemaining`; each mapping; holding tasks do not complete at once; supply run completes end to end; manual action ends the tasks of its slot; role fuzz seeds 1, 2 clean. Some battle results change (aims no longer restart): update only expectations that follow from that, and say which.
## Close
`node tools/ed-closeout.js S44e "tasks run through actions" "list changed expectations"`
