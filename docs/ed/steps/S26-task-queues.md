# S26 — Task queues, placement, cancel rules
**Phase D Decision engine · Needs:** S25 · **Size:** about 190 lines + 22 tests

## Goal
Placed tasks live in per-component queues; each tick they are checked for deadline and cancel rules; they complete or end.

## Read
Spec 4.1. Demo lines 2323 to 2411 (`endTask`, `placeTask`, `upkeepTasks`, `runMovement`), 2359 to 2368 (`CANCELS`), 1893 (`getList`). DECISIONS D4, D12. Game: `world.js` events (`DestinationReached`), `weapons.js`.

## Do
New file `sim/mind/tasks.js`. `STS.mind.placeTask(world, craft, def, component, payload)`: `replaces: true` cancels every task of that component first (reason `replaced`); instance `{ uid, taskId, component, payload, placedTick, deadlineTick, hits: 0, groupId }` (`deadline: 'default'` = settings deadline 60 s; counts from placement incl. waiting); only the first task of a queue runs. Starting a task that is first in its queue "applies" it: a `move` payload calls `orderMove` (via an action-provided `start(world, craft, inst)` hook), an `attack` payload calls `assignTarget(..., { range })` or `assignAllyTarget` for converters, a `hold` stops the craft (use `sim.orderMove` to the braking point or drop the destination as `behaviour.halt` does), `marker` payloads are carried out at once, `power` payloads call `sim.switchParts`. Ending a task: queue removal, `TaskEnded { craftId, taskId, component, reason: 'deadline'|'completed'|'cancelled'|'replaced' }` (new events `TaskPlaced`, `TaskEnded`), ending an attack task clears its group's target, the next task in the queue starts.
Register the six cancel rules with `registerCancels` (`hitsByGroup n`, `targetGone`, `targetOutsideRadius`, `recharged`, `chargedTo98`, `chargeLost`; reasons per spec 4.1; `chargeLost` uses `STS.mind.fedByGenerator`). `hitsByGroup`: count hits per group from `ProjectileArrived` events with `hit: true` (subscribe once with `world.events.on`, by weapon id -> the running task of that group).
`craftSteps.push(upkeep)` per craft (also for offline craft: deadlines keep running, cancel rules too). A move task completes on `DestinationReached` for that craft. Set `STS.mind.hooks.place = placeTask`.
Tests (group `ED S26 task queues`): replace vs queue; only the first runs; deadline default 60 s and explicit; deadline counts waiting time; each cancel rule ends with the right reason; attack end clears the target; move completes on arrival; weaponGroup queues are independent; offline craft keep deadlines; events; ending a hull task starts the next.

## Done when
Green.

## Changes in v2 (these win over the text above)
**R1:** every number named above is a default. Read it through `STS.mind.num` / `defOf` and make sure it appears in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S26 "task queues, placement, cancel rules" "actions supply start(world,craft,inst) hooks; payload kinds: move, attack, hold, marker, power"`
