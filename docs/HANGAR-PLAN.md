# Hangar and craft carrying: implementation plan

Status: finished, steps 1 to 27 of 27. `npm test`, 1841 tests, 0 failed. Step 26: the rules are in `documentation.md` 8.13, `ed/ACTIONS.md` (Hangar orders) and `ed/DECISIONS.md` D81. Step 27: `tools/browser-check.py` 291 passed, 0 failed; three checks elsewhere in it still fail now and then (`NEXT-STEP.md`).

Step 6 choices, for the owner to check:
- A transfer whose converter has already halted (target full, or out of range) ends as completed; it does not start on the carrier.
- A wreck cannot be taken in, so weapons and orders let go of it as they do on the map.
- No marker follows the carrier (D91, replaces the choice made here).

Step 7: `sim.aboardSteps` (energy, power switching, orders) runs for every craft aboard; shields and cooldowns run in
`stepShields` and `stepWeapons`. For the owner to check, the conditions are those of a craft on the map:
- A cooldown stands still while the craft is offline.
- A damaged craft's shield still recharges aboard; a disabled one's does not; a wreck does nothing.

Step 8: `sim.stepHangars` (`sim/hangar.js`) runs after the tick. Choices made there, for the owner to check:
- A hangar works (runs its cycle, uses energy) only while a listed craft is in range and fits. Otherwise the cycle stops, and a full one starts when a craft qualifies again.
- The energy is taken every tick from the carrier's store, not with the upkeep. When the store cannot pay, the points are reset; the carrier does not go offline for it.
- An offline carrier resets the points; a wreck does nothing. Damaged, disabled and switching off are step 11.
- "Hull points" of a craft are its hull's full integrity.

Step 9: the deploy cycle shares the take in cycle's code (`stepOrder`, `MODES` in `sim/hangar.js`). Choices made there, for the owner to check:
- Range is checked per craft (position to carrier <= 50 + that craft's radius), so a position near the limit can suit a large craft and not a small one. The small one stays listed and its points reset.
- A position outside the map releases nobody and uses no energy. Refusing such an order is step 14.
- A released craft leaves the list with its points, also when `release()` is called outside the cycle.
- Push apart is the map's existing rule, so it moves the carrier too: up to 35u in trials of three craft released at the carrier's own position.
- Both range checks (take in and deploy) allow for rounding, so exactly the maximum distance is in range.

Step 10: `sim.hangarAppend`, `sim.hangarMove` and `sim.hangarRemove` (`sim/hangar.js`) edit the list of a running order. Choices made there, for the owner to check:
- They need a running order: setting and cancelling one is step 14.
- Removing the last entry ends the order at once; its cycle is lost.
- Removing the only craft that could be served leaves the others listed, and the cycle stops at the next tick (the step 8 rule: a hangar works only while it has one).
- A wreck or a carried carrier refuses edits. A craft already listed is not added again.

Step 11: `sim.breakHangars` (`sim/hangar.js`) is called from `immobilise` (`sim/world.js`). Choices made there, for the owner to check:
- Damaged or disabled ends the carrier's hangar orders, as conditions never improve. Offline and switched off keep the order and reset the points.
- A damaged, disabled or destroyed carrier also refuses `store()`, `release()` and list edits.
- Lost cargo is destroyed and removed (`ConditionChanged`, cause `carrierLost`) and stays listed aboard. Steps 13, 17 and 23 must allow for that.
- A hangar is now a switchable part (no upkeep): it is in the debug power table as "Hangar 1". It stops as soon as a switch starts, as a weapon does.
- The AI's power task leaves hangars alone.

Step 12: `stepBloom` (`sim/damage.js`) also counts down craft aboard; `sim.consumeCarrier` (`sim/hangar.js`) does the disintegration. Choices made there, for the owner to check:
- The outermost carrier is destroyed and removed, with no explosion of its own (`ConditionChanged`, cause `cargoBloom`).
- The ball is the carried craft's: its id, its danger zones, at the carrier's position at consumption. That craft stays in `world.aboard`, so step 25 must draw the ball for a craft that is not on the map.
- A carrier and its cargo due on the same tick: the carrier wins. Two craft aboard due together: the first in battle order.
- Owner's rule: a damaged or disabled carrier changes nothing inside; craft aboard carry on and a bloom progresses. A carrier destroyed by an ordinary (red) explosion takes a blooming craft with it before it blooms.
- A carrier removed by another bloom's small zone does the same (the step 11 rule and documentation 8.10.9).
- The battle is not decided while a carried bloom or its ball is pending.

Step 13: `sim.survivors(world)` (`sim/observe.js`) holds the victory rule; `sim.outcome` and `runner.countCraft` use it. Choices made there, for the owner to check:
- A carried armed craft that counts prevents a stalemate, although in a headless run nothing deploys it (the 25 minute limit ends such a battle).
- Runner: `alive`, `armed`, `valueLeft` and hull counts follow the rule; `destroyed` counts wrecks. A trapped craft (enemy or damaged carrier) is in neither.
- Still to do with the screens (step 22): the end screen's "N of M craft left" and the roster's fleet value use `world.alive`, which sees only craft on the map.

Step 14: actions `takeIn` (`targetIds`) and `deploy` (`targetIds`, `x`, `y`), slot `hangar:<id>` (`sim/actions.js`). The list lives only on the hangar. Choices made there, for the owner to check:
- The same order again adds to the list; points and the running cycle stay. The other order replaces it and every point is lost.
- A second Deploy at another point moves the position for the whole list.
- A deploy position out of the hangar's range is accepted: the order waits, as take in does. Only a position outside the map is refused.
- One bad craft in the choice refuses the whole order. An enemy can be taken in; a wreck cannot.
- Switched off or offline, the action is paused. The order ends as completed when its list empties, and as cancelled when the carrier is damaged or the player removes the last entry.
- The task list shows no proper text for these actions yet (step 15).

Step 15: command table and task list (`sim/describe-actions.js`). Choices made there, for the owner to check:
- The plan does not say what the own-ship rows do. Each hangar's power row has one more cell, Cancel order.
- On another ship: one Take in row per hangar. The cell shows distance / reach and what choosing it does (take in, add to list, replaces Deploy, no room).
- A craft already on that hangar's list is greyed out. Out of range or no room can still be chosen.
- A wreck opens no table (owner: wrecks cannot be taken in).
- Task list: hangar, listed craft (and the deploy position), points, cycle, or why it waits.

Step 16: Deploy here in the command table on empty space (`sim/describe-actions.js`), one row per hangar. Choices made there, for the owner to check:
- The cell opens one button per craft aboard, and All when there are several. One choice is one craft or all of them.
- To pick some of them, the table is opened again for each. The newest point then counts for the whole list (step 14).
- A point out of range can be chosen; the cell and the buttons say "out of range", and the order waits.
- A column or cell of the command table can now have its own choices (`ui/targetMenu.js`); a long list of choices scrolls.

Step 17: the view model (`sim/combat-view.js`): `hangars(world, c)` for the cards, and two linked tiles in `components`. Choices made there, for the owner to check:
- A hangar card is numbered after the weapon and converter groups (G numbers), but is not in `weaponRows` or `orderGroups`.
- A waiting hangar shows one reason: out of range if any listed craft is, else no room. Each list entry has its own.
- Cargo destroyed with its carrier is not shown. Cargo locked in a damaged or disabled carrier is.
- The two tiles and their tooltip are step 18.

Step 18: the screens (`ui/weaponPanel.js`, `componentGrid.js`, `lobby.js`). Choices made there, for the owner to check:
- The hangar card shows the order with its number of craft, the first craft of a take in (`+n` for the rest) or the deploy point, the state and the space used. The full list and cargo are steps 20 and 21.
- Pointing at the card draws the line to the first craft to be taken in; a deploy order draws none.
- Card and both tiles share the group colour and light up together. In debug mode the card has Cancel for a manual order.
- The tiles read HGR. In the Constructor, pressing either one removes the hangar.
- The lobby lists the hangar under Devices (it was not offered there before).

Step 19: the interactive tooltip (`ui/tooltip.js`, `opts.interactive`), on the hangar card and its two tiles. Choices made there, for the owner to check:
- It has a Close button, shown once frozen. Pressing inside also freezes it.
- Enter or Space freezes it and moves focus in. Tab passes a hangar by unless its tooltip is frozen.
- The hangar card's tooltip no longer lets the pointer through, so while open it covers the card beside it.
- It holds no other controls yet: the cargo and list controls are steps 20 and 21. A live update must give each control a `data-key` to keep focus.

Step 20: the cargo section (`ui/cargoList.js`, new) in the popups of the hangar card and both tiles. Choices made there, for the owner to check:
- The whole tree is open: what a carried carrier holds is indented under it, at any depth. The list scrolls on its own.
- Pointing at a craft (mouse), focus on it or a tap shows its details above the list: team, condition, space taken, bloom countdowns, place in the deploy list, its hangars. The box keeps one height, so rows do not move under the pointer.
- A row shows Wreck, Damaged, Disabled or Bloom with its countdown. Energy and shield of a carried craft are not shown.
- The section stands above the hangar's stats. Clicking a craft only keeps its details; switching the console to it is step 22.
- The view model entries now carry the hull's name, for custom hulls. The tooltip leaves a node it is handed again in place, which keeps hover and focus.

Step 21: the order list (`ui/hangarList.js`, new) above the cargo in the same popups. Choices made there, for the owner to check:
- Each entry shows its place, craft, points and why it waits. Without debug mode, or for an order given by a task, the list has no buttons.
- Buttons per entry: earlier, later, remove. No dragging. The first cannot go earlier, nor the last later.
- Removing the last entry cancels the order (step 10) and hides the list.
- On the battle screen Space is Tactical info unless the control was reached with Tab, as for other buttons.

Step 22: a craft aboard has a console. Choices made there, for the owner to check:
- A click or Enter on a craft in a hangar's cargo opens it; by touch the first tap shows its details, the next one opens. The dropdown and the roster also open it.
- The path bar (`ui/aboardBar.js`, new) shows the carriers, outermost first, each a button. On a small screen it is its own line in the sheet and scrolls sideways when deep.
- Power is shown only for a craft aboard, in debug mode. It opens the craft's usual power table, with the hull commands refused. A craft on the map keeps the right-click.
- While a craft aboard is open the map marks, follows and rings its outermost carrier; map orders and its overlays are off. The map still draws stored craft where they were (step 23).
- Its thinking line reads "No next decision: aboard."
- The roster says "Aboard <carrier>". The fleet value and the end screen's "N of M craft left" now follow the victory rule (step 13), so a craft held by an enemy or a broken carrier does not count.

Step 23: the map. Choices made there, for the owner to check:
- A craft aboard is hidden at once, with its label, shield, rings, status text, arrows and decision marks; released, it appears at its new place without its old engine trail. The engagement view and the weapon line ignore craft aboard.
- The plan gives no wording for the carrier status text: a carrier reads `Carrying N` under its hull, counting every depth, for either team, under the Status text setting.
- Not seen with the real renderer (three.js was not available): the hiding in `view/battlefield.js` and the trail reset need a look in the browser.
- Still to do: effects of damaged and wreck craft (step 24) and of a Reactor Bloom (step 25).

Step 24: effects of damaged and wreck craft. Seen with the real renderer (three.js r128, software Chromium). Choices made there, for the owner to check:
- The view is told a craft is in a hangar (`aboard` in `updateShip`), apart from `removed`, so a wreck removed by a bloom is drawn as before.
- A hit or blast still being played when the craft is taken in leaves its scorch marks and holes on the hull; no flash or sparks at the old place.
- Wrecks cannot be taken in, so the code that carries wreckage with a craft (`carryWreck` in `view/destructionFx.js`) is no longer reached.
- Step 23's hiding and trail reset were still unseen with the real renderer; step 24's runs saw stored craft hidden. The trail reset was not looked at.
- `tools/browser-check.py`: 263 passed, 1 failed ("all five phases are in one list", projectile constructor; it fails the same on the step 23 code).

Step 25: Reactor Bloom effects around hangars. Seen with three.js r128, software Chromium. Choices made there, for the owner to check:
- A blooming craft in a hangar shows no light or ray; the countdown runs on and they return on release.
- At consumption the carrier dissolves as a craft removed by a bloom does, and the consumed craft's ball forms where it was.
- Cargo lost with its carrier ends its own bloom effects.
- A charge aimed at a craft that is taken in follows the carrier. The carrier's own charge at it aims straight ahead.

Wrecks on the map (owner's request, after step 24):
- A click or tap on wreckage chooses that craft; the console shows its hull, stats and equipment, and a ring marks it. A craft still flying, or a marker label, wins over a wreck.
- A right click or long press on a wreck counts as empty space (Move here, Deploy here).
- A craft consumed by its reactor, or removed by a bloom, leaves nothing to click; the dropdown and the roster still choose it.

## 1. Rules (owner's answers)

**Component.** 3 exterior + 4 interior slots, never substituted (fits Raptor, Bastion up to two, not Firefly). Range 50, deployment speed 100, space 1000, cycle 10 s, 1 energy/s while working, cost 150.

**Orders** (debug mode only; AI use is a separate task). A hangar runs one order at a time, with an ordered list of craft.
- **Take in** targets craft only. In range: distance <= 50 + the target's radius.
- **Deploy** targets craft in this hangar, plus one position on the map where the whole list is released; the craft push apart. The position is at most 50 + the deployed craft's radius from the carrier.
- The player can reorder and remove entries. The first entry comes out, or goes in, first.

**Points.**
- At the end of a cycle the hangar hands out its deployment speed along the list: the first valid craft gets what it still needs, the rest passes to the next.
- A craft is moved when its points reach its hull value. With speed 700, two Bastions (300 each) and a Firefly (100) all move in one cycle.
- A craft too big for the free space is skipped, wherever it is in the list. It stays listed.
- A craft out of range is ignored and its points reset. No energy, switching off or cancelling resets them all.
- Each hangar keeps its own points and its own space. The first hangar to complete a craft gets it.
- Nothing resists: enemies and shields have no effect.

**Targets follow the carrier.** When a craft is taken in, whatever was working on it switches to the carrier and keeps its progress. Nesting repeats this: if the carrier is taken in later, they follow to the outer carrier.
- Weapons: same order, aim time already spent, aim length (not rolled again), running charge, cooldown, kept aim, and the order's limits and counts (shots, hits).
- Energy Converters: aim progress and the order, including the amount already given.
- Range, hit chance and energy holds are then measured against the carrier.
- A carrier cannot target itself: its own weapons and converters drop the target instead.

**Aboard.**
- A craft uses space equal to its own hull value, whatever it carries.
- Loaded carriers can be taken in. Wrecks, removed and reactor-consumed craft cannot.
- Carried craft keep their state. They only power components on and off, have no targets and pay no movement energy.
- Carriers nest without limit. A carried carrier cannot use its hangar. The console can step down through any depth.
- A destroyed carrier takes everything inside with it. A damaged or disabled one keeps it locked in.
- A carried bloom continues. At consumption (25 s after the hit) the carrier disintegrates into the carried craft's bloom. Two or more carriers deep, the outermost carrier on the map and everything inside it go; the first bloom to be consumed wins.
- For victory, a carried craft counts as alive only if every carrier around it is on its own team and able to work again (not damaged, disabled or destroyed).

## 2. Confirmed by the owner
- A weapon or converter follows the carrier whatever the teams are, also onto a carrier on its own team.
- Shots already in flight at a taken-in craft miss.
- A second hangar taking in the same craft drops the entry and resets its points; it does not switch to the carrier.
- Keep distance orders and the AI's tasks that target the craft follow the carrier; markers stay with the craft (D91). Nothing switches back on release.
- Reordering keeps points, removing an entry resets its points. Released craft take the carrier's heading, at rest.

## 3. Design
- Carried craft move from `world.crafts` to `world.aboard` and stay in `world.byId`, so targeting, blasts, AI and collision ignore them by default. A `c.order` index puts them back in the same place, keeping runs reproducible.
- Hangars appear in the console as weapon groups but are not added to `mind.groupsOf`, which treats every non-weapon group as a converter.
- One `retarget(world, craftId, carrierId)` helper moves every reference and keeps its progress. It runs from `store()` before anything is cleared. A craft aboard is refused as a new target.
- The shared tooltip is text only today and gets an interactive mode.

Data:

    devices.hangar   = { kind: 'hangar', zone: 'split', split: { exterior: 3, interior: 4 }, slots: 7,
                         range: 50, deploySpeed: 100, space: 1000, cycle: 10, energyRate: 1, cost: 150 }
    craft.hangars[i] = { id, type, mode: null|'takeIn'|'deploy', targets: [craftId], points: { craftId: n },
                         at: { x, y }|null, cycleLeft, state, stored: [craftId] }
    craft.aboard     = null | { carrierId, hangarId }

## 4. Steps
Each step is sized at 4 minutes or less and runs only the related test groups, unless noted.

### Simulation
| # | Step | Done when |
|---|---|---|
| 1 | Correct the outdated 8 s / 13.5 s bloom comments and test names to 25 s / 40 s | Comments match the data; bloom tests pass |
| 2 | Catalog entry, `split` zone in `placeSlots` and `validateCraft` | Fits Raptor and Bastion, not Firefly; no substitution |
| 3 | File readers (ship, loadout, preset, scenario), `energyStats`, Game Balance section | Files with a hangar load and save |
| 4 | `craft.hangars`, `craft.order`, `world.aboard`, `store()` and `release()`, events, log lines | Round trip keeps state and order, also nested |
| 5 | `store()` side effects: the craft's own targets, orders, movement and hangar jobs; shots in flight at it; refuse new orders on it | The stored craft does nothing and cannot be targeted |
| 6 | `retarget` to the carrier: weapons, shooting actions, converters, Keep distance, markers, AI tasks | A 32 s aim taken at 22 s needs 10 s more; charge and counts kept; nested; carrier's own weapons drop it |
| 7 | Ticking aboard at any depth: energy, power, cooldowns, shields; no movement energy | One test per rule |
| 8 | Take in cycle: list, points pouring along it, range, space, energy, resets, competing hangars (`retarget` leaves hangar lists alone) | 100 speed Bastion in 3 cycles; the 700 speed example |
| 9 | Deploy cycle: points on cargo, release at the position, map edge | Order kept; several leave in one cycle |
| 10 | List editing: append, move, remove without restarting the cycle | Points follow the rules above |
| 11 | Carrier destroyed, damaged, disabled, offline, switched off; recursive cargo removal | One test per case |
| 12 | Bloom aboard, any depth | Carrier disintegrates; blast from its position; deploy in time saves it |
| 13 | Victory and `runner.js` counts | Cases from the victory rule |

### Orders and view model
| # | Step | Done when |
|---|---|---|
| 14 | `takeIn` and `deploy` actions with refusal reasons | Set, extend, replace, cancel |
| 15 | Command table: hangar rows on a ship (adds to the list) and on own ship; task list text | Table model tests |
| 16 | Command table on space: Deploy here, with choice of cargo | Table model tests |
| 17 | `combat-view`: hangar card, component tiles, cargo tree, list order | View model tests |

### Screens
| # | Step | Done when |
|---|---|---|
| 18 | Hangar card in weapon groups; two linked tiles in the build grid; Constructor tile and tooltip; lobby device list | Seen in browser |
| 19 | Interactive tooltip: stays on hover, click freezes it, keyboard and touch | Other tooltips unchanged |
| 20 | Cargo section in both popups with hover details | Live updates keep hover and focus |
| 21 | Reorder and remove controls for the list (debug mode) | Works by mouse, keyboard, touch |
| 22 | Click a carried craft to switch the console, at any depth; path back up; Power button; dropdown and roster show "aboard" | Desktop and small screen |
| 23 | Map: hide and restore craft, carrier status text, Restart | No ghost ships, labels or arrows |
| 24 | Effects for damaged and wreck craft stored or released | Seen in browser |
| 25 | Bloom effects stored, released, and at the carrier; a charge effect already started still aims at the stored craft | Seen in browser |

### Wrap up
| # | Step | Done when |
|---|---|---|
| 26 | `documentation.md`, `ACTIONS.md`, `DECISIONS.md`, `HANDOFF.md` | Rules match the code |
| 27 | Full `npm test`, browser check (in parts if one call is too short), package | Archive, changed files, how to test, results |

Steps 23 to 25 carry the most risk, as the effects were not written for ships that leave and return.

## 5. Where things are (for a new chat)
Start with `CLAUDE.md` and `HANDOFF.md`. Before any AI work read `docs/ai/AI.md`, including "Do not suggest these" (D79).

Paths are under `sts/js/`.
- `sim/world.js` `step()`: a new per-craft tick hook that should also run aboard goes in `sim.aboardSteps` as well.
- `sim/hangar.js`: `store()`, `release()`, `retarget()`; `store()` and `release()` are the only code that moves craft between `world.crafts` and `world.aboard`.
- `data/catalog.js`: hulls (Firefly 2 exterior / 4 interior slots, Raptor 4/5, Bastion 7/8; integrity 100/200/300), `devices`, rules. `data/balance.js`: Game Balance sections.
- `sim/rules.js` `placeSlots`: an item sits in one zone today, so `split` is new. `sim/blueprint.js`: file readers.
- `sim/world.js` (craft state, tick, `setCondition`), `weapons.js` (aim, charge, `assignTarget`, `disarm`), `energy.js`, `converter.js` (closest model for a device), `jump.js` (`redirectShots`), `damage.js` (bloom, explosions).
- `sim/actions.js` (orders), `describe-actions.js` (debug command table), `combat-view.js` (console view model), `observe.js` (victory, log lines).
- `sim/mind/state.js` `groupsOf`; `sim/mind/tasks.js` and `markers.js` also hold target ids (step 6).
- `ui/combat.js`, `weaponPanel.js`, `componentGrid.js`, `tooltip.js`, `roster.js`, `overlays.js`.
- `view/battlefield.js` (`updateShip(id, { removed })` hides a craft), `effects.js`, `destructionFx.js`, `damageFx.js`.

New scripts go in `index.html`, `tools/load.js`, `tests.html` and the guard in `tests.js`. New events go in `sim.events` (`world.js`) and `sim.logLine` (`observe.js`). Run related test groups with `npm test -- "name"` and the full run before delivery. Screen changes need a browser check (`tools/browser-check.py`).
