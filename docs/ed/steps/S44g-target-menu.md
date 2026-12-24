# S44g — Right-click a ship: the command table
**Phase F Actions · Needs:** S44f · **Size:** about 220 lines + 12 tests + one browser check

## Read
`ACTIONS.md`, DECISIONS D30. `view/battlefield.js` (pointer handlers, pick), `ui/combat.js`, `sim/describe-actions.js`.
## Do
* View: a right **click** (button 2, not dragged; right drag still pans) calls `opts.onContext({ id, ground, x, y })` and leaves the selection. Long press does the same on touch. Left click selects as now.
* Pure model `STS.sim.targetMenu(world, craftId, targetId)`: `{ columns: [action types], rows: [assignees], cells }`. Columns in one row, fixed order: Shoot, Shoot at distance, Shoot at hit chance, Shoot N times, Shoot until N hits, Transfer, Transfer N energy. Rows: every weapon group, converter, and any later component, from `assignees`. A cell that does not apply (converter x shoot) is empty; one that applies but is unavailable is disabled with its reason. Each cell has info: shoot: hit chance and distance (in or out of range); transfer: distance, converter range, target energy %.
* UI: in debug mode, with a ship selected, right-click on another ship (any team, not destroyed) opens the table at the pointer. Clicking a cell sets the action. A column with a number opens a small field in the popup first (defaults: current distance, current chance, 1 time, 1 hit, the target's missing energy), confirm with Enter or OK.
* The popup stays on screen, scrolls inside itself (rows can be many; columns scroll sideways on phones), updates info in place, closes on Escape, outside click, or when either ship is destroyed. Keyboard operable. The battle keeps running.
Tests (`ED S44g`): model for 2 weapons + 1 converter; disabled reasons; ally and enemy get the same columns; choosing a cell creates the action on that assignee only; nothing outside debug mode.
Browser check: desktop and 390 px.
## Close
`node tools/ed-closeout.js S44g "right-click command table on a ship" "browser check status"`
