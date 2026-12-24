# S46 — Observer: mind inspector
**Phase F Product · Needs:** S30 · **Size:** about 150 lines + 10 tests

## Read
`ui/combat.js` inspector code (grep `inspector`, `selected`), spec 4 (trace), demo `describeDecision`, `goalRows`, `taskRows`, `queueRows` (2686 to 2770) for what a readable trace shows. DECISIONS D14.
## Do
Pure formatting in `sim/mind/describe.js` (index.html, tests.html, load.js, guard): `STS.mind.describeTrace(trace)` -> `{ headline, goals: [{ id, name, total, winner, lines }], tasks: [{ id, name, base, status, lines }] }`, `STS.mind.describeQueues(craft)`, `STS.mind.explainFactor(line)` (label + value). Names from the data. In `combat.js` the craft inspector of a role craft gets a collapsible "Mind" block: role, recharging flag, the last decision (goals sorted by score with the winner marked, expandable lines, the tasks of the winner with status), the task queues and the live markers of the team. Keep DOM building through `STS.ui.h`; keyboard operable (`details`/`summary`); updates only when `traceSeq` changes.
Tests (group `ED S46 describe`): headline and ordering for a hand-made trace; goal sorting; rejected task listed with its reason; queue text; the describe functions never mutate the trace; a real 5 s battle trace of a Scout describes without errors.
## Changes in v2 (these win over the text above)
Show role changes (`RoleChanged`) and, per factor, the constant key so the player can find it in the lobby editor.

## Room for the decision UI
S46a to S46c add sample points, popups and history (D20). Keep `describe.js` view models separate from the DOM code, and key task and item rows by `task|item`.

## Close
`node tools/ed-closeout.js S46 "mind inspector" "describe.js is pure; UI in combat.js"`

## After the actions amendment
Task queues and their actions are already listed with Cancel (S44f, `sim/describe-actions.js`): put that list inside the Mind block instead of building a second one. "Action" means `craft.actions`; what chooses a point or target is a planner (`ACTIONS.md`).
