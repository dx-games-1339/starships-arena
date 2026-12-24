# S25 — The thinking cycle and its trace
**Phase D Decision engine · Needs:** S19 to S24 · **Size:** about 230 lines + 20 tests

## Goal
`STS.mind.think(world, craft)`: goals scored, winner chosen, tasks scored, best placeable task chosen, everything recorded in a trace. Actions are looked up by name; this step defines the action interface and tests it with fake actions.

## Read
Spec 3 and 4 completely. Demo lines 1953 to 1964 (`addImpulse`), 2159 to 2200 (`betterTargetGap`, `bestTargetOrdered`, `groupOnTarget`), 2200 to 2322 (`evaluateTask`, `thinkCycle`), 1539 to 1547 (`pickBest`). DECISIONS D14 (preview stream).

## Do
New file `sim/mind/think.js`. 
* `think(world, craft)` exactly as the spec 4 pseudo code: recharging latch (`<= energyRetreat` sets, `>= energyResume` clears) -> snapshot -> goals (sum of factors + impulse) -> eligible `> goalMinScore` -> winner (random tie-break) -> `ctx.goalTarget` from the winner's `bestOf` -> tasks (`weaponGroup` tasks once per group; no group = rejected with -100) -> `base <= 0` rejected; else `action.plan(task, ctx, world)`; a non-instant plan with nothing found gets -100 and is rejected -> best placeable (random tie-break) -> `STS.mind.placeTask` (S26; call through `STS.mind.hooks.place` so this step can be tested with a fake) -> trace.
* Impulse: uniform in `[-impulsive, +impulsive]` per goal and per task evaluation, drawn from `world.random()` in a fixed order (goals in role order, then tasks in goal order). Observer previews use `STS.mind.previewStream(world, craft)` (a separate seeded stream like demo `sideStream` line 2199) and never touch `world.random`.
* Action interface: `registerActions({ name: { component, plan(task, ctx, world, tie) -> { kind, items, bestId, score, instant, vetoed, payload } } })`. The role's automatic goals: roles list them already (`alwaysGoals`).
* Trace: `{ craftId, role, tick, time, radius, goals: [{ id, total, lines, eligible }], winnerGoalId, tasks: [{ id, goalId, groupId, base, lines, status: 'placed'|'rejected'|'placeable'|'vetoed', plan }], placed, events, draws }`, kept in `craft.mind.traces` (last 20) with `traceSeq`. Plain data.
* The cycle is wasted when nothing is placeable (no fallback to the next goal).
Tests (group `ED S25 thinking cycle`; register fake actions and use a tiny hand-made role object via an optional `roleOverride` parameter of `think`): winner is highest score; tie-break consumes a draw; goal with score <= 0 not eligible; task with base <= 0 rejected; non-instant plan with nothing found -> rejected; weaponGroup task without groups -> -100; one task placed per cycle; trace content; recharging latch hysteresis at 0.30 and 0.65 (evaluated only when thinking); impulse range and draw order stable across two runs; preview stream leaves `world.random` untouched; **spec 10 row 1** can only be fully checked in S30, here check the goal arithmetic with fake inputs.

## Done when
Green.

## Changes in v2 (these win over the text above)
**R1:** every number named above is a default. Read it through `STS.mind.num` / `defOf` and make sure it appears in `STS.mind.schema`.

## Data for the decision UI (D20)
The trace also stores `pos` (where the craft decided), `radius` and `refTarget`. A plan stores **every** item it scored, not only the best: `items: [{ id, pos?, score, lines }]`, plus `excluded`. Impulse lines carry `why`. Positions are copies, never references to live craft. Tests: a fake action's items and lines are in the trace unchanged; moving the craft afterwards does not change them.

## Close
`node tools/ed-closeout.js S25 "thinking cycle, trace, action interface" "STS.mind.hooks.place is set by S26; actions registered by name with plan(task, ctx, world, tie)"`
