# PLAN: architecture and conventions

Read this once per conversation. Step files assume it.

## 1. Sources of truth

1. **`DECISIONS.md`**: the owner's rules. It overrides everything below.
2. **Behaviour:** `docs/reference/decisions-demo.html` (engine = lines 201 to 3081; `DEMO-INDEX.md` has line numbers). Read ranges with `sed -n 'A,Bp'`, never the whole file. The UI part is not copied as code; its decision views are rebuilt in the game (DECISIONS D20; S46 to S46c).
3. **How to port:** `docs/reference/energy-and-decision-systems.md` (the spec).
4. **Game code conventions:** `HANDOFF.md`, `docs/documentation.md`.

The demo runs in Node as an oracle: `require('./tools/demo-oracle.js').load('docs/reference/decisions-demo.html')`. Its data has not had the owner's changes applied (`tools/ed-owner-changes.js`).

## 2. Module map (target state)

```
data/catalog.js      hulls (slot zones, energy), c1/c2 weapons, shields, modules, rules        S04 S06 S09
data/decisions.js    roles, goals, tasks, constants (source of truth, edited by hand)          S17
sim/jump.js          jump code, unused                                                         S02
sim/energy.js        capacity, upkeep, offline, power switching                                S10 S12
sim/converter.js     Energy Converter                                                          S13
sim/actions.js       actions on craft: every device order goes through here (ACTIONS.md)         S44b
sim/mind/core.js     curve, registries, evaluator, roleStatus                                  S17 S19
sim/mind/config.js   role constants: schema, overrides, num(), defOf()                         S18
sim/mind/state.js, markers.js, inputs-*.js, think.js, tasks.js, plans-*.js (actions-* before S44a), role-*.js        S20 on
sim/mind/orders.js   role change and role orders                                               S43 S44
tests/ed-tests.js    all new tests                                                             S01
```

(all under `sts/js/`). New scripts go in `index.html`, `tests.html`, `tools/load.js` and the Node guard in `tests.js`. `mind/core.js` then `mind/config.js` load before the other `mind/` files. Namespaces: `STS.mind`; energy functions on `STS.sim`.

## 3. The tick

1. tick++
2. expire markers, prune the shot log
3. per craft: energy (once a second), converter transfer, power-switch timers, actions (from S44b), task deadlines and cancel rules; then movement. An offline craft does not move, fire or transfer.
4. shields, projectiles, bloom, weapons (with energy checks)
5. role orders, then craft whose thinking cycle starts now think

`createWorld(battle, seed, { autonomy })`: with `autonomy` craft think; tests leave it off to script craft by hand.

## 4. Conventions for all new code

* Pure and seeded: all randomness from `world.random()`. Observer previews (not in the simulation) use a derived stream so that looking never changes a run. Never iterate objects in an order that depends on insertion accidents when the order draws random numbers: use arrays in craft order.
* **R1: no numbers in role code.** Everything a role reads is data with a config key, read through `STS.mind.num(craft, key)` / `defOf`. A step that adds a number adds its data entry, schema entry and test. Numbers quoted in step files are **default values**, not literals to type into code.
* Data in `STS.data`, logic in modules. Names in data (inputs, sets, actions, cancel rules, factor kinds) are strings resolved by registries; an unknown name throws a clear error (`unknown input craft.foo`).
* Registries: `STS.mind.registerInputs({...})`, `registerSets`, `registerPlanners`, `registerCancels`. A role is *ready* when `STS.mind.roleStatus(id).missing` is empty; unfinished roles are simply not offered (S32).
* Events: add every new event name to `sim.events` in `world.js` (unknown names throw) and, when worth logging, to `sim.logLine` in `observe.js`.
* Keep functions short, comments explain the rule and cite the spec section or demo function (`// demo: runEnergy, line 317`). Mark demo quirks the owner may want to change with `// DEMO-QUIRK 9.n` (see DECISIONS.md).
* Tests: file `sts/js/tests/ed-tests.js`, one `g('ED S<nn> <title>')` group per step, helpers in `STS.tests.ed` (S01). Each rule of the step gets a test (see Test rules below).

### Test rules (owner)
These override any step file that says otherwise.
1. Adding content (a role, goal, task, part, map, step file) must not fail a test. Test a rule over every item; never pin how many there are or list them all.
2. No balance checks in the test suite: balancing is separate work. The two dormant ones run only with `BALANCE=1 npm test`. Exception (owner): step S48 stays as written, and these rules do not change its work.
3. The old demo is not the reference for role data. `sts/js/data/decisions.js` is edited by hand. Do not test that it matches the demo.
4. Do not test exact interface wording. Check the outcome; where the reason matters, match an id or a number in the message.
5. When an intended change breaks a test, update or delete the test without asking, and list each one in the reply.
6. Exact numbers are for rules, with inputs the test sets itself, not for values that may be tuned.

## 5. The 4.5-minute scope contract

A step is sized for about 4 minutes 30 seconds of work. To keep it that way:

* Read only what the step names. Budget: at most about 6 reads, 3 writes, 1 test-fix cycle, 1 closeout. No browser checks unless the step asks for one.
* New code: about 150 to 350 lines in the game's dense style, plus 12 to 30 tests.
* Write each new file in one `create_file` call. Edit existing files with small `str_replace` edits; do not rewrite large files.
* Run the test suite after the first complete write and once at the end (the closeout runs it again).
* If time is running out: stop adding features, make what exists correct and tested, record the rest as carry-over. A smaller green step beats a larger red one.

## 6. Step index

| Step | Title | Phase | Needs |
|---|---|---|---|
| S01 | Bootstrap: plan, reference and tools inside the game, test helpers | 0 | nothing |
| S02 | Remove the old orders: simulation | A | S01 |
| S03 | Remove the old orders: fleet, lobby, AI, runner | A | S02 |
| S04 | Demo hulls and slot zones: data and rules | B | S03 |
| S05 | Slot zones in the lobby, AI and Constructor | B | S04 |
| S06 | c1/c2 weapons, shields and the demo accuracy curve | B | S05 |
| S07 | Retire Mole, the old cannons and shields | B | S06 |
| S08 | Raptor and Bastion 3D models | B | S07 |
| S09 | Energy data: modules, converter and energy fields | C | S07 |
| S10 | Energy core: capacity, generation, upkeep, offline | C | S09 |
| S11 | Energy in combat: shot cost, offline gating, shield energy, range hold | C | S10 |
| S12 | Power switching | C | S10, S11 |
| S13 | Energy Converter transfer | C | S10, S11 (S12 for powerParts) |
| S14 | Fleet, lobby and AI know the energy parts | C | S09 |
| S15 | Energy in the combat screen and the headless runner | C | S10 to S13 |
| S16 | Energy budget sheet | C | S15 |
| S17 | Decision data: generated plan data and data lint | D | S16 |
| S18 | Role constants: keys, schema, overrides, guards | D | S17 |
| S19 | Factor evaluator, registries, role status | D | S18 |
| S20 | Mind state, ship settings, snapshot | D | S19 |
| S21 | Markers | D | S20 |
| S22 | Inputs: craft state | D | S20, S21 |
| S23 | Inputs: craft power and scouting | D | S12, S13, S21, S22 |
| S24 | Inputs: points, candidates, weapon groups | D | S22 |
| S25 | The thinking cycle and its trace | D | S19 to S24 |
| S26 | Task queues, placement, cancel rules | D | S25 |
| S27 | Actions: movement | D | S24, S26 |
| S28 | Actions: attack | D | S24, S26 |
| S29 | Actions: marker and power switching | D | S12, S21, S26 |
| S30 | Integration: craft think with their role; Scout end to end | D | S25 to S29 |
| S31 | Lobby: role picker | D | S30 |
| S32 | Lobby: role constants editor | D | S18, S31 |
| S33 | Role Combat: Basic | E | S32 |
| S34 | Role Skirmisher | E | S33 |
| S35 | Role Combat: Detachment | E | S33 |
| S36 | Role Supply: Generator | E | S30, S13 |
| S37 | Role Supply: Delivery, marking | E | S36 |
| S38 | Role Supply: Delivery, mission and restock | E | S37 |
| S39 | Role Combat: Screening, cover | E | S30 |
| S40 | Role Combat: Screening, intercept | E | S39 |
| S41 | SKIPPED, on hold (D26): Combat: Advanced: kill chance and danger estimates | E | S33 |
| S42 | SKIPPED, on hold (D26): Combat: Advanced: hunt down goal and tasks | E | S41 |
| S43 | Role change mechanism | F | S40 |
| S44 | Manual role switch in debug mode | F | S43, debug mode |
| S44a | Rename planners; Idle role | F | S44 |
| S44b | Action store: move, jump placeholder, power, marker | F | S44a |
| S44c | Shoot actions | F | S44b |
| S44d | Transfer actions | F | S44b |
| S44e | Tasks run through actions | F | S44c, S44d |
| S44f | Active tasks and actions, Cancel | F | S44e |
| S44g | Command table on a target ship | F | S44f |
| S44h | Menus for empty space and the own ship | F | S44g |
| S45 | AI fleets with roles | F | S40 |
| S46 | Observer: mind inspector | F | S30 |
| S47 | Battlefield overlays: markers, offline, converter beams | F | S30, S15 |
| S46a | Decision UI: sample points and candidates on the map | F | S46, S47 |
| S46b | Decision UI: point popups, ranked lists, "why" explanations | F | S46a |
| S46c | Decision UI: history and next decision | F | S46b |
| S48 | Balance measurement and tuning | F | S45 |
| S49 | Documentation, regression and release | F | all |
