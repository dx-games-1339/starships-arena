# S30 — Integration: craft think with their role; Scout end to end
**Phase D Decision engine · Needs:** S25 to S29 · **Size:** about 140 lines + 20 tests

## Goal
In an autonomous world every craft thinks with `config.role`. The Scout is playable.
## Read
Spec 10 (acceptance table). `sim/think-clock.js`, `sim/world.js createWorld`, `sim/rules.js validateCraft`, the closeout rows of S02 (skipped tests).
## Do
1. `createWorld` with `autonomy`: `STS.mind.initCraft(world, craft, craft.config.role)` for every craft. The think clock marks `mind.due`; a post-step thinks in battle order, skipping offline, destroyed and craft without working engines or weapons. Event `MindDecided`.
2. `validateCraft`: the role exists and `roleStatus(role).ready`. Fix whatever still keeps `scout` unready.
3. Restore the tests skipped in S02 (`TODO ED S30`): runner, demo battle, AI flow. Where a test expects a winner within a time, adapt it to the new behaviour and say so.
4. Tests (`ED S30`): spec 10 rows 1 and 2 (Scout at 70 % after recharging: `scoutMovement` 24.1, `moveScout` 5; at 60 % recharging without source: `powerManagement` 50, nothing placed); a 3 v 3 Scout battle of 20 min is deterministic, energy stays in 0..max, tasks start and end, shots and markers happen; a changed role constant changes the outcome of a think.
## Close
`node tools/ed-closeout.js S30 "role craft integrated, Scout playable; skipped tests restored" "notes"`
