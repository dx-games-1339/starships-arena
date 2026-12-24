# S44f — Active tasks and actions, with Cancel
**Phase F Actions · Needs:** S44e · **Size:** about 100 lines + 8 tests + one browser check

## Read
`ACTIONS.md`. `ui/combat.js` (inspector), `mind/tasks.js` (endTask).
## Do
Pure view model (`sim/describe-actions.js`): for a craft, its tasks (head and queued) with their actions, then manual actions, each with type, assignee, target, state and progress (2/5 hits). In debug mode the inspector lists them with a Cancel button on every task and every manual action (D32). Cancelling a task removes its actions; the next queued task may start.
`info` is rebuilt every 200 ms: put the list in its **own container** and rebuild only when the set of uids changes (update texts in place), so a button is not replaced while it is being pressed.
Tests (`ED S44f`): rows; cancel task; cancel manual action; no buttons outside debug mode; looking changes nothing.
## Close
`node tools/ed-closeout.js S44f "active task list with cancel" "browser check status"`
