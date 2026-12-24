# S02 — Remove the old orders: simulation
**Phase A Remove the old orders · Needs:** S01 · **Size:** mostly deletion + 6 tests

## Goal
Delete the classic behaviour and command layers (D1). Keep jumps as unused code (D12) and keep the thinking clock.
## Read
`sim/behaviour.js` (all, 200 lines), `sim/world.js` (grep `stepBehaviour`, `initBehaviour`, `jump`, `commands`), the group titles of `tests.js` (`grep -nE "g\('" `).
## Do
1. New `sim/jump.js`: move `redirectShots`, `beginJump`, `stepJump`, `cancelJump` and export them on `sim` unchanged.
2. New `sim/think-clock.js`: `initBehaviour` (the offset draw, unchanged, so seeds keep their meaning), `canThink`, `halt`, `sim.stepThinkClock(world, onThink)`.
3. Delete `sim/behaviour.js` and `sim/commands.js`; update `index.html`, `tests.html`, `tools/load.js`, the Node guard, command events in `world.js` / `observe.js`.
4. Delete the test groups `10 Thinking cycles`, `Targeting modes`, `Movement modes`, `Commands and authority`, `Whole battles`. Keep the jump groups, calling `beginJump` directly. Tests that need a battle to run to its end (headless runner, demo, AI in the game flow) are skipped with a `TODO ED S30` marker, not deleted; list them in the closeout.
## Done when
`npm test` green; `grep -rn "issueCommand\|pickTarget" sts/js` finds nothing.
## Close
`node tools/ed-closeout.js S02 "old behaviour and command layers removed; jump.js, think-clock.js" "skipped tests marked TODO ED S30: <list>"`
