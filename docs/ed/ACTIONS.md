# Actions

Read with `DECISIONS.md` section E.

    Role -> Goal -> Task -> Action(s) -> device (engine, weapon, converter, hangar, power, marker)

Tasks decide what a craft wants; actions drive the devices. Manual commands in debug mode create the same actions, with no task.

## Words
* **Action** (new): a persistent order stored on the craft (`craft.actions`), run every tick by `sim/actions.js`.
* **Planner:** picks a point, target or parts for a task. The task data field `action` and the config keys `a:...` and `t:.../action/...` keep their names, because saved files use them.

## Action model
    { uid, type, slot, params, owner: null | taskUid, state: 'pending'|'running'|'waiting'|'paused', progress: { shots, hits, given } }

| Type | Slot | Params | Ends |
|---|---|---|---|
| move | move | x, y | arrival (completed) |
| keepDistance | move | targetId, distance | only by removal (see below) |
| jump | move | x, y | placeholder: refused, "jump is not implemented" |
| shoot | weapon:<weaponId> | targetId | only by removal |
| shootAtDistance | weapon | targetId, distance | only by removal |
| shootAtHitChance | weapon | targetId, hitChance (0..100) | only by removal |
| shootTimes | weapon | targetId, times | after the Y-th shot fired |
| shootUntilHits | weapon | targetId, hits | on the Y-th hit arriving |
| transfer | converter:<id> | targetId | target full, or left range after having been in it |
| transferAmount | converter | targetId, amount | as transfer, or amount delivered |
| switchOn / switchOff | power | partIds | the switch finishes |
| takeIn | hangar:<id> | targetIds | the list is empty (completed) |
| deploy | hangar:<id> | targetIds, x, y | the list is empty (completed) |
| placeMarker | marker | markerType, x, y | at once |
| placeTeamMarker | teamMarker | targetId (an ally); lifetime optional | at once |
| assignMarker | markerEdit:<markerId> | markerId, assigneeId | at once |
| clearMarker | markerEdit:<markerId> | markerId | at once |
| modifyMarker | markerEdit:<markerId> | markerId; any of x, y, range, value, lifetime, targetId, data | at once |

`clearMarker` and `modifyMarker` are refused unless the craft is assigned to the marker. They end no task.

Rules:
1. One action per slot. A new one replaces the old (a hangar order of the same type is extended instead, see Hangar orders). An **identical** one (same type, slot, params) is kept as it is, device state (aim, cooldown) included; only `owner` changes and `progress` restarts.
2. Shoot variants share one implementation with optional limits; transfer variants likewise.
3. **Removed** when: the target is destroyed or unknown; the craft is destroyed; the system it needs is permanently off (Damaged, Disabled); its owning task ends; the player cancels it; its end condition is met.
4. **Paused**, not removed, while the craft is offline or the part is switched off or being switched.
5. **Waiting**: condition not met (distance, hit chance, maximum range, energy, converter out of range before it was ever in range). The weapon still aims and holds fire.
6. A task ends `completed` when all the actions it owns completed, `cancelled` if one was cancelled by the world. A task that owns **no** action (holding) is ended only by its cancel rules and deadline.
7. Holding or stopping is the absence of a move action: removing one halts the craft (`sim.halt`), unless it completed or a new move replaces it.
8. Actions treat all craft alike: allies can be shot, enemies can be fed. A craft cannot target itself.
9. The simulation stays pure and seeded. `sim/actions.js` draws no random numbers.

## Hangar orders
Rules of the cycle: `documentation.md` 8.13. Code: `sim/actions.js` (the orders), `sim/hangar.js` (cycles and list).

* The list of craft is kept on the hangar, not on the action: `targetIds` only hands craft over. `deploy` keeps `x`, `y`.
* Ordering the same type again adds to the end of the list (one already listed stays where it is); points and the running cycle stay.
  A second `deploy` moves the position for the whole list. The other type replaces the order.
* Refused: no hangar; a damaged or disabled carrier; no craft chosen; for `takeIn` an unknown craft, the carrier itself, a craft
  aboard, a wreck or a consumed craft; for `deploy` a craft not in this hangar or a position outside the map. One bad craft refuses
  the whole order. Range and space are not asked about.
* State: `running` while the hangar works, `waiting` while no listed craft can be served, `paused` while offline or switched off.
* A damaged or disabled carrier cancels the order. Replacing or cancelling it loses every point.
* A craft aboard can be given `switchOn` / `switchOff` only. No action can name a craft aboard as its target.
* Command table: on another ship, one Take in row per hangar; on empty space, one Deploy here row per hangar (one craft or All);
  on the own ship, each hangar's power row has Cancel order.
* No task or role orders a hangar.

## Keep distance
Ordered from the Hull row of the command table on any other ship, ally or enemy, or by a hull task with the payload
`{ kind: 'keepDistance', targetId, distance }` (Skirmisher: Hold long range). Numbers: `rules.keepDistance`.

* The craft heads for the point closest to it on the circle of radius `distance` round the target. Off the map: the closest point of
  the circle that is on it. `distance` is never taken below the two hulls' radii.
* It brakes to a stop there, or earlier if the target moved and the distance is reached on the way.
* Every `interval` (3 s), under way or stopped, it takes the point again and assigns it if it is `minMove` (10) or more from the
  current one (the destination while under way, else the craft).
* A new order takes its point at once. As for every manual order, a later AI hull task replaces it (D33); the role Idle prevents that.

## Team marker
Marker type `team` (`onCraft`), ordered from the Marker row of the command table. It is a team carried by its assignees, not a place.

* Placing it on an ally makes a new team, numbered per side (Team 1, Team 2, ...), with the placing craft and that ally assigned.
  A craft can carry several.
* Any assignee can assign another ally to it (`assignMarker`), and can edit it like any marker.
* A destroyed craft is removed from the assignees; nothing else changes. A marker with no assignees is removed.
* A marker on craft has no position: `modifyMarker` with `x` or `y` is refused.
* Lifetime 1200 s (`lifetime` of the type). Its side reads it at any distance; the other side cannot. Supply: Delivery places it (Team up).
* Drawn as white dashed lines (opacity 0.67) between every two members, and a label under each, whenever the marker is shown.

## Counted dead marker
Marker type `countedDead` (`onCraft`, `onTarget`), placed by the task Mark dead through `placeMarker` with `targetId` alone. The dead craft is its only
assignee; the craft that placed it is not assigned and cannot change or clear it. The other side still cannot see it. It goes when its craft is
destroyed or after 1200 s.

## Assigning to a marker
`assignMarker` (markerId, assigneeId) works for every marker, on a point or on craft: only an assigned craft may order it, the new
assignee must be a living ally. In the command table on an ally: one row per marker the chosen craft is assigned to.

## API
    STS.sim.actions.register(type, spec)     // { slotKind, params, check, apply, step, release }
    STS.sim.actions.set(world, craftId, { type, slot, params }, opts)   // { ok, action?, reason? }; opts.owner
    STS.sim.actions.cancel(world, craftId, uid, reason)
    STS.sim.actions.list(craft)
    STS.sim.actions.assignees(world, craft, type)   // [{ slot, label, available, reason }]
    STS.sim.actions.takeInRefusal(world, carrier, craftId)   // reason or null
    STS.sim.hangarAppend(world, carrierId, hangarId, craftId)     // list edits of a running order (hangar.js): { ok, reason? }
    STS.sim.hangarMove(world, carrierId, hangarId, craftId, to)
    STS.sim.hangarRemove(world, carrierId, hangarId, craftId)
`slot` is where the action sits; a new component kind adds its own slot kind and type, and the menu picks it up.
