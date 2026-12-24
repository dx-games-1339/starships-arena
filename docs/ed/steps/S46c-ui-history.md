# S46c — Decision UI: history and next decision
**Phase F Product · Needs:** S46b · **Size:** about 180 lines + 10 tests + one browser check

## Goal
The player can go back through a craft's stored decisions and see when it thinks next.
## Read
Demo `describeDecision` (2694), `historyRows` (2755), `decisionLogHtml`, `thinkingHtml` (3606 to 3625), `decisionPopupHtml`, `showDecision` (3935 to 4025).
## Do
1. Pure, in `describe.js`: `STS.mind.historyRows(craft, world)` (decisions and task endings, newest first), `STS.mind.nextThink(craft, world)` -> `{ seconds, fraction }` or a reason (offline, destroyed, disabled; DECISIONS D29).
2. Mind block: the last 10 decisions; hover or focus previews why it won; selecting one shows that stored trace in the goal, task and ranked panels and on the map, marked "HISTORICAL decision, tick N", with "Back to live". Countdown bar to the next decision.
3. A live view follows new decisions; a chosen past decision stays put, also while the battle runs or is paused. It is released when another craft is selected, the battle restarts, or the trace drops out of the stored 20.
4. Looking never changes the battle: no draw from `world.random`, no write to craft or world.
Tests (group `ED S46c history`): rows and order; countdown values; reasons; a selected trace survives new ones until dropped; a battle with the view models called every tick has the same snapshot as one without.
Browser check: pick a past decision while paused and while running.
## Close
`node tools/ed-closeout.js S46c "decision history and countdown" "decision UI complete; S49 documents it"`
