# Energy and decision-making systems: implementation spec

Source: `decisions-demo.html` (engine between `ENGINE-START` and `ENGINE-END`). This document is written so that an AI coding assistant can rebuild both systems in another game. All numbers are the demo's example parameters; many are marked `[ASSUMED]` in the source.

## 0. Instructions for the implementer

1. Map the concepts to the target game first (ship, hull, weapon group, order queue, tick, map), then implement. Ask when a concept has no equivalent.
2. Keep definitions (roles, goals, tasks, factors) as **plain data**, and keep inputs, factor kinds, actions and cancel rules as **code registries** that the data names by string. An unknown name is an error.
3. **Hard rule of the demo:** all AI behaviour comes from motivation scoring. No code blocks or cancels an action that won the scoring. To discourage a behaviour, add or tune a factor. If a change seems to need an exception, ask the user.
4. Section 9 lists behaviors in the demo that look unintended. Do not copy them silently; ask the user which to keep.
5. Comments in the demo are partly out of date. Where they disagree with the code, this document follows the code.
6. The appendices are generated from the demo's data and are the reference for exact values.

## 1. Simulation frame

- Fixed tick `0.1 s`. Square map `5000 u`, centred on (0,0).
- One seeded random stream per world, so runs are reproducible. Ties and samples consume draws in a fixed order. Observer-only evaluations use a separate stream so that looking never changes the run.
- Order of one tick: expire markers; drop shot records older than 30 s; then for each craft in id order: energy, shield recharge, power switching, task upkeep (deadline, cancel rules), and if not offline movement and weapons. After all crafts, each craft that is due thinks (offline crafts skip that turn).
- Each craft thinks every `15 s`, offset by a random amount in `[0, 15)` so they do not all think at once. Movement and weapons run every tick from the current orders.

## 2. Energy system

### 2.1 State and capacity

| Quantity | Rule |
|---|---|
| `energyMax` | hull `energyMax` + sum of `energyMax` of all modules |
| `energy` | starts at `energyMax`; never above it; never negative |
| `generation` | sum of `generation` of all modules (per second). Hulls generate nothing |
| `offlineUntil` | tick until which the ship is offline |

Batteries add capacity only. Reactors add generation (and a little capacity). Component tables are in Appendix A.

### 2.2 Upkeep and generation (once per second)

```
use = 0
if not offline:
    if first hull order is a move with a destination: use += hull.moveUpkeep
    for each switched-on weapon: use += weapon.energyUpkeep
    for each switched-on shield: use += shield.energyUpkeep
        if the shields are recharging: use += shield.regenEnergy
next = energy + generation - use
if next < 0:
    offlineUntil = now + 30 s
    stop all weapons and lose their aim
    next = energy + generation          # the unpaid upkeep is skipped
energy = min(energyMax, next)
```

### 2.3 Offline

For 30 s an offline ship: does not move, fire, transfer, recharge shields or think; pays no upkeep but keeps generating; its shields absorb nothing (the stored shield charge is kept). Task deadlines keep running. It can still receive energy from a converter. In odds calculations it has strength 0.

### 2.4 What spends energy

- **Passive upkeep** and **movement upkeep** (2.2).
- **Shots:** each shot costs `shotEnergy`, paid when fired. If the ship cannot afford it, the weapon holds fire (aim is kept, cooldown does not restart). Shooting can therefore never push a ship offline; only upkeep can.
- **Shield regeneration:** `regenEnergy` per second, only while recharging.
- **Energy transfer** (2.6).

### 2.5 Shields (they consume energy, so they are part of the system)

- With `n` switched-on shields each gives `1 - 0.2*(n-1)` of its amount and recharge.
- Recharge starts after 60 s without damage, applied every tick.
- On a hit, `f = shield / shieldMax`. Share leaking to the hull: `0` if `f >= 0.7`, else `0.01 + 0.99*(0.7 - f)/0.7`.
- `absorbed = min(damage*(1 - leak), 0.6*shieldMax)`; the hull takes `damage - absorbed`; the shield loses the **full** damage (floor 0).

### 2.6 Energy transfer (Energy Converter)

A civilian device mounted in a weapon slot (2 slots). It takes orders exactly like a weapon: its group gets a target, which must be an ally.

| Property | Value |
|---|---|
| Range | 130 u |
| Aim time | 20 s, once per new target (can run while the ally is out of range) |
| Rate | 10 energy/s per converter, applied per tick, no loss, no accuracy roll |
| Cost | none beyond the energy moved; no upkeep, no cooldown |

```
each tick, per converter:
    if halted for this same target and same task: do nothing
    target must exist, be an ally and not be itself
    if receiver is full: halt("full")
    if beam was on and receiver left range: halt("outOfRange")
    finish aiming
    if out of range: wait
    amount = min(rate*dt, giver.energy, receiver.energyMax - receiver.energy)
    giver.energy -= amount; receiver.energy += amount
    if receiver is now full: halt("full")
```

A halted converter stays idle until its group gets a different target or a new task. **The giver keeps no reserve:** it can drain itself to 0 and then go offline from its own upkeep. Several converters may serve the same or different allies.

### 2.7 Switching components off and on

A switch is a task in the ship's `power` slot that lasts 10 s. While it runs, the listed weapons do not fire. The change applies at the end. A switched-off part pays no upkeep; a switched-off shield no longer exists for shield totals, and stored charge is clamped to the new maximum. See 9.1 and 9.2: in the demo, only "switch a converter on" actually works.

### 2.8 Energy logistics: how ships arrange transfers

Transfers are never scripted; they emerge from markers (shared points on the map, visible to the own side) and scoring.

**Supply: Generator** (stationary source)
1. *Marking:* drops a `powerDraw` marker on itself (range 100 u, 120 s), assigned to itself.
2. *Handing:* `chargeUpAlly` orders a converter group onto the best non-full ally. `enableConverters` switches a converter on.

**Supply: Delivery** (tanker)
1. *Marking:* finds the ally cluster missing the most energy. Each ally in the radius is tried as a centre; the cluster is all allies within the tanker's `preferredRange` of it; `ratio = missing energy / (0.8 * own energyMax)`; the score is the "allies need charging" curve minus a penalty near recent deliveries. It then places a `supplyZone` marker near that ally (range 110 u, 900 s).
2. *Mission:* `moveToSupply` (also drops a `supplyHome` marker where it set off) → on arrival the zone marker is replaced by `supplyArrived` (120 u, 70 s) → `resupplyAllies` (only inside that zone) → when it expires, `returnHome`, which drops `supplyDelivered` (300 u, 300 s, value = energy given) at the delivery place.
3. *Restock:* when low, `seekRecharging` moves toward a `powerDraw` marker, then `restockChargeUp` waits there.

**Receivers** (any role, via Power management)
1. *Draw energy:* move to the point at 80 % of the radius of the nearest power source area (`powerDraw`, `supplyZone` or `supplyArrived`).
2. *Charge up:* hold position while being fed. Ends at 98 % energy, when no longer fed, or after 60 s. Every other hull task gets `-45` ("unplugs charging") meanwhile.

"Being fed" means: a ship assigned to a power source marker has a switched-on weapon group targeting this ship.

### 2.9 How energy affects decisions

| Mechanism | Rule |
|---|---|
| `recharging` latch | set at energy `<= 30 %`, cleared at `>= 65 %`; updated only when the ship thinks |
| Recharging ship | `-100` on combat, scouting and marking goals |
| Soft penalty on fighting | curve `30 % → -80, 50 % → -45, 65 % → -15, 75 % → 0` (goals); attack tasks use `-60, -35, -10, 0` |
| Fighting strength | `sqrt(hp * e)`, `e` = 0 at `<= 20 %` energy, linear to 1 at `>= 50 %`; offline = 0 |
| Hunt down estimates | kill chance limits shots to affordable energy; enemy danger counts damage only until the enemy falls to 20 % energy |

## 3. Decision system overview

```
Role  → list of Goals (+ evaluation radius, authority)
Goal  → factors (score) + list of Tasks
Task  → factors (score) + component + deadline + replaces + cancel rules + one Action
Action → builds the order payload (may pick a point, a target or parts)
```

- **Goal** = what the ship wants now. **Task** = one concrete way to do it. **Action** = how the order is built.
- **Component** = the order queue a task goes into: `hull`, `weaponGroup:<id>`, `marker`, `power`. Different components run at the same time.
- One thinking cycle places **at most one task**. The winning goal does not persist; it is chosen again next cycle.
- Every role also gets `selfPreserve` and `powerManagement`. A goal with `fills: 'selfPreserve'` replaces the default one.

## 4. The thinking cycle

```
think(ship):
    update the recharging latch
    ctx = snapshot(ship)                       # only what is within the evaluation radius
    for goal in role goals:
        goal.score = sum(evaluate(goal.factors, ctx)) + impulse
    eligible = goals with score > 0
    if none: stop
    winner = highest (random tie-break)
    ctx.goalTarget = best target chosen by the winner's bestOf factor, if any

    for task in winner.tasks:                  # weaponGroup tasks: once per weapon group
        base = sum(evaluate(task.factors, ctx)) + impulse
        if base <= 0: rejected
        else:
            plan = action.plan(task, ctx)
            if plan is not instant and found nothing: base -= 100 → rejected
            else: placeable, score = base
    if nothing placeable: stop                 # the cycle is wasted, no fallback to the next goal
    best = highest placeable (random tie-break)
    place best
```

Points to get right:

- **A task is judged only by its own factors.** The scores of points or candidates choose *where* or *whom*; they are not added to the task score.
- A target candidate has **no minimum score**: the best one is taken even if negative. A sampled point has none either, unless the action sets `minPointScore` or `positiveOnly`, or places a supply, position or cover marker (those need a score above 0).
- Because a losing cycle is wasted, a goal should carry softer copies of its tasks' blocking factors, so it does not win when it has nothing to do.
- **Impulse:** every goal and task evaluation adds a uniform random value in `[-impulsive, +impulsive]` (default 5, per ship).
- A `weaponGroup` task on a ship with no weapon group is rejected with `-100`.
- Every cycle records a trace (all goals, lines, tasks, points, rejections). Build this from the start; it is how the behaviour is tuned.

### 4.1 Placing and running tasks

- `replaces: true` cancels **all** tasks of that component first. Otherwise the task is queued; only the first one in a queue runs.
- `deadline` is in seconds (`default` = 60) and counts from placement, including time spent waiting.
- Every tick each task is checked: deadline, then `cancelWhen` rules.
- Ending an attack task clears its group's target.
- `marker` tasks are carried out at once. A move task completes on arrival.
- Movement is a straight line at hull speed (no inertia).
- An attack order carries a `range` (the ship's preferred range; for the Skirmisher `0.92 ×` shortest weapon maximum range). Weapons of that group fire only within `min(range, weapon max range)`.

Cancel rules:

| Rule | Ends the task when | Reported as |
|---|---|---|
| `hitsByGroup n` | the group scored `n` hits during this task | completed |
| `targetGone` | target destroyed | cancelled |
| `targetOutsideRadius` | target beyond the evaluation radius | cancelled |
| `recharged` | energy `>= 65 %` | completed |
| `chargedTo98` | energy `>= 98 %` | completed |
| `chargeLost` | no longer being fed | cancelled |

### 4.2 Snapshot

Built once per cycle. It holds only ships within the evaluation radius (enemies and allies) and own-side markers whose area reaches into the radius. Derived values used by factors:

- `odds = own / (own + foe)`, using strength (2.9), each other ship weighted by distance: 1 up to 400 u, linear to 0.25 at 1200 u and beyond. No enemy = no reading.
- `referenceTarget` = the furthest current weapon target; `focus` = that, else the nearest enemy.
- `inDanger` = an enemy within 700 u **and** (hull `<= 35 %` and hit in the last 100 s, **or** shields `<= 30 %`).
- `enemyNear` = an enemy within 700 u.
- `powerOffUseful` = a switched-on part with upkeep exists, no enemy within 700 u, and (no enemy in the radius or recharging).
- `lingeringScouted` = no enemy, and both the ship and its move destination are inside `scoutedSafe` areas.
- `guardTarget` = the most expensive ally above `highValueThreshold` whose live cover markers total at most `its cost × overguarding`; none while this ship already has a cover marker.
- Intercept asset = the target of own cover marker, else the most expensive ally above the threshold. `threat` = 1 if any armed enemy's range is at least `min(its distance to the asset, radius)`, else `(radius - closest enemy distance) / (radius - longest enemy range)` clamped to 0..1.
- Assumed enemy position = a fixed point on the opposite map edge, derived from a hash of seed and ship id.
- `rally` = last contact point if under 90 s old and odds were above 0.5; none if the recent contact was losing; otherwise map centre.

## 5. Factor evaluation

A factor is `{ id, label, kind, ... }` and yields zero or more **contribution lines** `{label, value}`. The score is the sum of the lines. The same evaluator is used for goals, tasks, sample points and target candidates; only the context differs.

| Kind | Fields | Lines produced |
|---|---|---|
| `flat` | `input` (bool), `args`, `not`, `value` | `value` if the input is true (false with `not`); otherwise none (`showNa` shows a 0 line) |
| `perObject` | `query`, `value` | `value` once per object in the set |
| `countZero` | `query`, `within`, `value` | `value` if the set is empty |
| `curve` | `query`, `points` | curve of the distance to each object, one line each |
| `areaCurve` | `query` (markers), `points` | curve of the signed distance to each marker border (negative inside) × marker value; **only the strongest** counts |
| `curveOf` | `input` (number), `points`, `scaleBy`, `whenMissing` | `curve(input) × scaleBy`. No reading: `whenMissing`, else 0 |
| `valueFrom` | `input`, `scale`, `scaleBy` | `input × scale × scaleBy` |
| `bestOf` | `query`, `factors` | scores every object with the nested factors; adds **only the best object's** lines and remembers it as the goal target |
| `curveOfEach` | `query`, `input`, `points`, `scaleBy` | one line per object (supported, not used by any built-in) |

Rules:

- **Curve:** piecewise linear over `[[x, y], ...]` sorted by x, clamped to the end values. In the appendices `[x:y, ...]`.
- Distances are measured from the sample point when scoring a point, else from the ship.
- **Cap:** the total of one factor is limited to ±100, except ids `debugReasons`, `interceptValue`, `huntDanger`, `bestOf` factors, and user-made custom tasks. A factor written as -200 therefore counts as -100 unless exempt.
- An optional `weight` multiplies a factor's lines.
- Values of ±100 act as practical on/off switches.

## 6. Actions

| Action | Component | Behaviour |
|---|---|---|
| `moveToSampledPoint` | hull | sample points, score each with `pointFactors`, move to the best |
| `attackTarget` | weaponGroup | score candidates with `candidateFactors`; order the best. Candidates: enemies in radius, or `chargeableAllies` (allies below 100 %) |
| `attackGoalTarget` | weaponGroup | order the goal's `bestOf` target (instant) |
| `moveToPreferredRange` | hull | point on the line to the goal target at preferred range; no order if within 10 u (instant) |
| `holdPosition` | hull | stop and hold (instant) |
| `moveToPowerDraw` | hull | point at 80 % of the nearest source area (instant) |
| `moveToSupplyZone`, `moveToHomeMarker` | hull | move to own marker (instant) |
| `placeMarker`, `placePowerDrawMark` | marker | marker at own position (instant) |
| `placeSupplyZone`, `placePositionMarker`, `placeCoverMarker` | marker | sampled like movement; place only if best score > 0 |
| `placeInterceptionMarker` | marker | on the line asset → longest-range enemy, at 1.3 × that range (instant) |
| `switchComponent` | power | score every switchable part; one task switches **all** parts scoring above 0 |
| `switchRandomConverter` | power | switch on one random switched-off converter |

**Point sampling:** `intelligence` points (default 20), uniform over a disk (`angle = 2π·rand`, `r = R·sqrt(rand)`), clamped to the map. `R` is the evaluation radius around the ship. With `around: {ally: 'needAlly', radius}` the disk is around the neediest ally (no ally, no points). With `around: {marker, radius}` it is around the closest such marker if its centre is within the evaluation radius; otherwise a single point on the radius edge toward it; with no marker, the default disk.

**Target helpers for attack tasks:** `group.bestTargetOrdered` is true when the top-scoring candidate is already targeted or queued by the group. `group.betterTargetGap` is how far the best other candidate outscores the current target (no reading if it does not).

**Hunt down estimates:** *kill chance* = probability that all weapons firing for 180 s from preferred range (aim once, then every cooldown; shots scaled down to affordable energy) deal at least target hull + current shield, by normal approximation of binomial hits. *Danger* = summed damage enemies near the target (within our distance to it) can deal before dropping to 20 % energy, mapped to 0..1 between `0.3 × own max shield` and `3 × (own shield + hull)`. Ship cost = hull cost + all component costs.

## 7. Markers (team coordination)

A marker is `{id, type, pos, range, value, side, craftId, creatorAuthority, assignees, targetId?, deadline}`. It is the only shared memory between ships. There are no locks: "someone already did this" is a negative factor. Examples: Detachment ships see a live `takePosition` marker (-80 on placing another, and a goal to move into it); Scouts avoid `scoutedSafe` areas; tankers avoid recent `supplyDelivered` areas.

## 8. Tuning per ship and tooling

- Any number in a definition can be overridden for one ship, keyed like `g:<goalId>/factors/<factorId>/value`. The ship then reads a private copy; shared definitions never change.
- Ship settings: `radius`, `authority` (0..2), `intelligence`, `preferredRange` (500), `impulsive` (5), `opportunism`, `caution`, `aggression`, `overguarding` (1), `highValueThreshold` (500), default task deadline.
- The demo also has a validator and JSON import/export for custom definitions, a trace inspector, and a balance editor. These are tooling, not behaviour.

## 9. Behaviours in the demo to decide on before copying

Items 1 to 3 were confirmed by running the engine or searching the source; the rest come from reading the code.

1. **"Switch off idle parts" can never run.** It carries `debugReasons: -200` (uncapped); its other factors total at most +130.
2. **There is no "switch parts on" task.** Comments describe one, and the inputs `partsToSwitchOn` / `powerOnUseful` exist, but no task uses them. Removing the -200 without adding this would leave weapons and shields off for good.
3. **Recharging ships often waste cycles.** Above 30 % energy, Self preserving scores 0 (+ impulse), while Power management gets +50 from `rechargeDrain` and wins even though "switch off" cannot run. With no power source in reach, nothing is ordered, so a ship with any part that has upkeep effectively never reaches "Stand still and recharge".
4. **Self preserving peaks at 80** (+25 energy, +55 danger). A code comment assumes 100.
5. **Converters have no energy reserve** (2.6).
6. **`override: true` on power tasks is read by nothing.** The override effect comes from the weapon code checking for a running switch.
7. **"Being fed" does not check the device.** Any switched-on weapon from a marker assignee aimed at the ship counts, even while still aiming or out of range.
8. **A factor sum of exactly 0 becomes a coin flip** because of impulse, since placement needs only `> 0`.
9. **Combat: Advanced** has two placeholder goals (`engageAtRange`, `closeIn`) that never win.
10. The weapon model (100 % to preferred range, linear to 0 at maximum, capped by `visibility / preferredVisibility`; each shot raises the shooter's visibility, full for 10 s and fading over 20 s) is a placeholder. Use the target game's own.

## 10. Suggested build order and acceptance checks

1. Energy tick, offline, shot cost, shields.
2. Converter transfer.
3. Factor evaluator and curve, with the trace.
4. Thinking cycle, task queues, cancel rules.
5. Scout role (smallest complete set), then Combat: Basic.
6. Markers, Power management, Supply roles.
7. Remaining combat roles.

| Check (impulse 0 unless stated) | Expected |
|---|---|
| Scout, 70 % energy, idle, nobody in radius, previous state recharging | recharging clears; `scoutMovement` 24.1 wins (energy 9.1 + duty 15); `moveScout` 5 is placed (-20 + 25) |
| Same ship at 60 %, still recharging, no power source (demo as is) | `powerManagement` 50 wins, nothing placed (9.3) |
| Converter ship (140 energy, no generation) feeds an empty ship 100 u away for 40 s | after 20 s aim, 10/s: giver ends at 10, receiver at 130 |
| Ship with upkeep it cannot pay | offline 30 s, no movement, fire or thinking |
| Two Small shields | maximum 192, recharge 3.2/s, at most 115 absorbed per hit |

## Appendix A: hulls, components, constants

### Hulls

- `Firefly`: exterior 2, interior 4, speed 10, visibility 1000, cost 100, hp 100, energyMax 100, moveUpkeep 0, dangerSmall 100, dangerLarge 250, class 1
- `Raptor`: exterior 4, interior 5, speed 8.33, visibility 1700, cost 200, hp 200, energyMax 130, moveUpkeep 0.15, dangerSmall 150, dangerLarge 300, class 1
- `Bastion`: exterior 7, interior 8, speed 7.5, visibility 5200, cost 600, hp 300, energyMax 140, moveUpkeep 0.2, dangerSmall 200, dangerLarge 350, class 2

### Weapons and devices

- `smallCannon`: cost 30, preferredRange 200, maxRange 450, aimTime 10, fireInterval 20, damage 90, visibilityIncrease 0.2, preferredVisibility 2000, slots 1, class 1, energyUpkeep 1, shotEnergy 15
- `mediumCannon`: cost 60, preferredRange 200, maxRange 600, aimTime 10, fireInterval 25, damage 160, visibilityIncrease 0.4, preferredVisibility 3400, slots 1, class 1, energyUpkeep 1, shotEnergy 20
- `c1Cannon`: cost 30, preferredRange 200, maxRange 450, aimTime 10, fireInterval 20, damage 25, visibilityIncrease 0.2, preferredVisibility 2000, slots 1, class 1, energyUpkeep 0.05, shotEnergy 16
- `c1MediumCannon`: cost 60, preferredRange 150, maxRange 600, aimTime 10, fireInterval 25, damage 90, visibilityIncrease 0.4, preferredVisibility 3400, slots 1, class 1, energyUpkeep 0.05, shotEnergy 24
- `c1LargeCannon`: cost 50, preferredRange 350, maxRange 700, aimTime 20, fireInterval 50, damage 110, visibilityIncrease 0.6, preferredVisibility 3400, slots 1, class 1, energyUpkeep 0.05, shotEnergy 90
- `c2SmallCannon`: cost 60, preferredRange 150, maxRange 350, aimTime 3, fireInterval 10, damage 100, visibilityIncrease 0.2, preferredVisibility 3100, slots 1, class 2, energyUpkeep 0.1, shotEnergy 70
- `c2MediumCannon`: cost 80, preferredRange 350, maxRange 750, aimTime 20, fireInterval 50, damage 560, visibilityIncrease 0.4, preferredVisibility 8700, slots 1, class 2, energyUpkeep 0.2, shotEnergy 400
- `c2LargeCannon`: cost 120, preferredRange 500, maxRange 900, aimTime 25, fireInterval 90, damage 1100, visibilityIncrease 0.6, preferredVisibility 10000, slots 1, class 2, energyUpkeep 0.2, shotEnergy 900
- `energyConverter`: cost 40, civilian true, preferredRange 130, maxRange 130, aimTime 20, fireInterval 0, damage 0, visibilityIncrease 0, preferredVisibility 1, slots 2, class 1, energyUpkeep 0, shotEnergy 0, transferRate 10

### Shields (interior slots only)

- `smallShield`: cost 40, class 1, slots 2, amount 120, recharge 2, energyUpkeep 2, regenEnergy 1
- `c1Shield`: cost 40, class 1, slots 2, amount 120, recharge 2, energyUpkeep 0.15, regenEnergy 0.1
- `c2Shield`: cost 300, class 2, slots 5, amount 600, recharge 3, energyUpkeep 0.1, regenEnergy 0.1

### Modules (interior slots only)

- `smallReactor`: cost 20, class 1, slots 1, energyMax 5, generation 4
- `smallBattery`: cost 10, class 1, slots 1, energyMax 35
- `c1Reactor`: cost 20, class 1, slots 1, energyMax 5, generation 0.35
- `c1Battery`: cost 20, class 1, slots 1, energyMax 100
- `c2Reactor`: cost 800, class 2, slots 4, energyMax 0, generation 4
- `c2Battery`: cost 40, class 2, slots 3, energyMax 1200
- `mediumBatteryArray`: cost 100, class 2, slots 4, energyMax 1600

Slots: a hull has `exterior` and `interior` slots. A weapon or device takes its `slots`, all in one zone.

### Example energy budgets (energy combat scenario, all parts on)

| Ship | Capacity | Generation/s | Upkeep/s still | Upkeep/s moving | Shot cost |
|---|---|---|---|---|---|
| Bastion supplyGenerator | 540 | 4 | 0.00 | 0.2 | 0 / 0 |
| Bastion supplyDelivery | 1840 | 0 | 0.00 | 0.2 | 0 / 0 |
| Raptor | 335 | 0.35 | 0.25 | 0.4 | 16 / 24 |

### Global constants

`tickSeconds` 0.1, `thinkCycleSeconds` 15, `defaultTaskDeadline` 60, `goalMinScore` 0, `taskMinScore` 0, `intelligence` 20, `impulsive` 5, `worldSize` 5000, `visibilityHoldSeconds` 10, `visibilityDecaySeconds` 20, `shieldDeflectionFraction` 0.6, `energyRetreat` 0.3, `energyResume` 0.65, `safeDistance` 700, `criticalHull` 0.35, `recentHitSeconds` 100, `highShield` 0.7, `lowShield` 0.3, `markerCooldownSeconds` 60, `markerRange` 400, `markerLifetimeSeconds` 120, `markerSafeValue` 1, `powerDrawRange` 100, `powerDrawValue` 1, `positionMarkerRange` 300, `coverMarkerRange` 400, `coverMarkerLifetime` 240, `interceptMarkerRange` 100, `interceptMarkerLifetime` 180, `interceptMarkerRenewSeconds` 90, `interceptMarkerDistanceFactor` 1.3, `positionMarkerLifetime` 90, `lowPowerAlly` 0.7, `lowGenerationPerSecond` 5, `mapClamp` 1, `combatRaptorSpacing` 230, `combatPairCenter` 2185, `skirmishRadius` 1000

## Appendix B: roles

| Role | Radius | Authority | Goals (including the automatic ones) |
|---|---|---|---|
| `scout` Scout | 1000 | 1 | scoutMovement, basicAttack, markerPlacement, selfPreserve, powerManagement |
| `frontline` Combat: Basic | 1200 | 0.5 | engage, withdraw, stayTogether, selfPreserve, powerManagement |
| `skirmisher` Skirmisher | 1500 | 0.5 (standoff 0.92) | skirmish, stayTogether, selfPreserve, powerManagement |
| `combatDetachment` Combat: Detachment | 1200 | 0.5 | detachmentMarking, detachmentMovement, detachmentFire, selfPreserve, powerManagement |
| `supplyGenerator` Supply: Generator | 2750 | 1 | supplyGeneratorMarking, supplyGeneratorHanding, selfPreserve, powerManagement |
| `supplyDelivery` Supply: Delivery | 2750 | 1 | supplyMarking, supplyMission, supplyRestock, selfPreserve, powerManagement |
| `combatScreening` Combat: Screening | 2200 | 0.5 | screenMovement, screenMarking, intercept, selfPreserve, powerManagement |
| `combatAdvanced` Combat: Advanced | 2500 | 0.5 | engageAtRange, closeIn, huntDown, selfPreserveAdvanced, powerManagement |

## Appendix C: goals

### `selfPreserve` Self preserving
Category maintenance. Tasks: retreatFromDanger, retreatToRecharge, holdAndRecharge
- curve `craft.energyFraction` [0.01:25, 0.3:0] (lowEnergy)
- +55 if `craft.inDanger` (danger)
- -100 if `NOT craft.preservationNeeded` (noNeed)

### `scoutMovement` Scout movement
Category movement. Tasks: moveScout, leaveScouted
- curve `craft.energyFraction` [0.45:0, 1:20] (energyHigh)
- -100 if `craft.recharging` (mustRecharge)
- -100 if `craft.inDanger` (mustEscape)
- +20 if `craft.lingeringScouted` (lingering)
- -20 if `craft.hasOrder {component:hull}` (alreadyMoving)
- +15 if `always` (scoutDuty)
- -20 if `craft.hasOrder {component:weaponGroup}` (attackingNow)

### `basicAttack` Basic attack
Category aggression. Tasks: keepRange, attackTarget
- -100 if `craft.recharging` (mustRecharge)
- -100 if `craft.inDanger` (mustEscape)
- +15 per object in `enemies` (enemyInRange)
- curve `craft.energyFraction` [0.3:-80, 0.5:-45, 0.65:-15, 0.75:0] (energy)
- -100 if `enemies` is empty (noEnemy)

### `markerPlacement` Marker placement
Category ordering. Tasks: placeMarker
- curve `craft.energyFraction` [0.45:0, 1:20] (energyHigh)
- -100 if `craft.recharging` (mustRecharge)
- -100 if `craft.inDanger` (mustEscape)
- +30 if `craft.hasOrder {component:hull}` (alreadyMoving)
- curve `craft.markerRecency` [0:-100, 1:0] (markedRecently)
- curve `craft.authority` [0:-100, 0.5:-20, 1:0, 2:30] (authority)
- -100 per object in `enemies` (contact)

### `engage` Engage
Category aggression. Tasks: engageTarget, takePosition
- -100 if `craft.recharging` (mustRecharge)
- -100 if `craft.inDanger` (mustEscape)
- +20 if `always` (enemyPresent)
- -100 if `enemies` is empty (noEnemy)
- curve `craft.odds` [0.4:-80, 0.5:0, 0.55:30, 0.7:70] (odds)
- curve `craft.hpFraction` [0.3:-50, 0.7:0] (damaged)
- curve `craft.energyFraction` [0.3:-80, 0.5:-45, 0.65:-15, 0.75:0] (energy)
- -25 if `craft.hasTask {task:fallBack}` (wasRetreating)

### `withdraw` Fall back
Category movement. Tasks: fallBack, engageTarget
- -100 if `craft.recharging` (mustRecharge)
- -100 if `craft.inDanger` (mustEscape)
- -100 if `enemies` is empty (noEnemy)
- curve `craft.odds` [0.3:100, 0.5:30, 0.55:0, 0.7:-60] (odds)
- curve `craft.hpFraction` [0.3:50, 0.7:0] (damaged)
- curve `craft.energyFraction` [0.3:80, 0.5:45, 0.65:15, 0.75:0] (energy)
- +10 per object in `enemiesShootingMe` (underFire)
- +15 if `craft.hasTask {task:fallBack}` (keepGoing)

### `stayTogether` Stay with group
Category movement. Tasks: moveWithGroup
- -100 if `craft.recharging` (mustRecharge)
- -100 if `craft.inDanger` (mustEscape)
- +50 if `enemies` is empty (quiet)
- -100 per object in `enemies` (contact)

### `supplyMarking` Supply: Marking
Category maintenance. Tasks: energyDeliveryMark
- curve `craft.allyNeed` [0:0, 1:60] (alliesNeed)
- -35 if `craft.allyInDeliveredZone` (recentDelivery)
- curve `craft.allyDeliveredBorderDistance` [1:-35, 400:0] (nearDelivery)
- curve `craft.energyFraction` [0.5:-70, 1:10] (energyReserve)

### `supplyRestock` Supply: Restock
Category maintenance. Tasks: seekRecharging, restockChargeUp
- curve `craft.energyFraction` [0.4:40, 1:-20] (energyReserve)
- -30 if `knownPowerDrawMarkers` is empty (noEnergyDraw)

### `supplyMission` Supply: Mission
Category maintenance. Tasks: moveToSupply, resupplyAllies, returnHome
- -80 if `NOT craft.hasAnySupply` (noSupply)
- +80 if `craft.hasSupplyZone` (placed)
- +80 if `craft.hasArrivedZone` (arrived)
- +80 if `craft.hasHomeMarker` (home)
- -100 if `craft.energyLowNotReturning` (energyLow)

### `supplyGeneratorMarking` Supply: Marking
Category maintenance. Tasks: powerDrawMark
- -100 if `craft.recharging` (mustRecharge)
- -100 if `craft.inDanger` (mustEscape)
- +40 if `powerDrawMarkers` is empty (noPowerDraw)

### `supplyGeneratorHanding` Supply: Handing
Category maintenance. Tasks: chargeUpAlly, enableConverters
- curve `lowPowerAllies` [50:40, 250:0] (lowPowerAlly)
- curve `craft.energyFraction` [0.6:0, 1:20] (energyHigh)
- -40 if `powerDrawMarkers` is empty (noPowerDraw)
- curve `craft.generation` [10:0, 100:100] (generationHigh)
- -45 if `craft.lowGeneration` (generationLow)

### `screenMovement` Screen
Category movement. Tasks: guardPosition
- -30 if `NOT craft.hasCoverZone` (noCoverZone)
- +25 if `craft.hasCoverZone` (coverZoneAssigned)
- -40 if `craft.enemyInRadius` (enemyDetected)

### `screenMarking` Mark covered zone
Category ordering. Tasks: placeCoverMarker
- -100 if `craft.recharging` (mustRecharge)
- -100 if `craft.inDanger` (mustEscape)
- +30 if `craft.hasGuardTarget` (highValueGuarding)

### `intercept` Intercept
Category aggression. Tasks: interceptionMarker, interceptionCourse, attackInterception
- -100 if `craft.recharging` (mustRecharge)
- -100 if `craft.inDanger` (mustEscape)
- curve `craft.interceptThreat` [0:0, 1:100] (enemiesApproaching)

### `skirmish` Skirmish
Category aggression. Tasks: holdStandoff, longShot
- -100 if `craft.recharging` (mustRecharge)
- -100 if `craft.inDanger` (mustEscape)
- +60 if `always` (enemyPresent)
- -100 if `enemies` is empty (noEnemy)

### `powerManagement` Power management
Category maintenance. Tasks: powerOff, drawEnergy, chargeUp
- curve `craft.energyFraction` [0.01:80, 0.33:0] (lowEnergy)
- +50 if `craft.powerOffWhileRecharging` (rechargeDrain)

### `detachmentMarking` Detachment: Marking
Category ordering. Tasks: placeAdvanceMarker, placeStandoffMarker
- curve `craft.energyFraction` [0.45:0, 1:20] (energyHigh)
- -100 if `craft.recharging` (mustRecharge)
- -100 if `craft.inDanger` (mustEscape)
- +50 if `always` (advanceDuty)
- -80 per object in `positionMarkers` (markerNearby)

### `detachmentMovement` Detachment: Movement
Category movement. Tasks: moveToPositionMarker
- curve `craft.energyFraction` [0.45:0, 1:20] (energyHigh)
- -100 if `craft.recharging` (mustRecharge)
- -100 if `craft.inDanger` (mustEscape)
- +30 if `always` (movementDuty)
- curve `craft.positionMarkerBorderDistance` [-300:-60, 0:-40, 100:-15, 300:0] (inPosition)

### `detachmentFire` Detachment: Fire
Category aggression. Tasks: detachmentAttack
- -100 if `craft.recharging` (mustRecharge)
- -100 if `craft.inDanger` (mustEscape)
- curve `enemies` [250:60, 500:30, 800:0] (enemyInReach)
- curve `craft.energyFraction` [0.3:-80, 0.5:-45, 0.65:-15, 0.75:0] (energy)
- -100 if `enemies` is empty (noEnemy)
- -100 if `craft.groups.allHaveTargets` (allHaveTargets)
- -60 if `craft.hasOrder {component:weaponGroup}` (attackingNow)

### `selfPreserveAdvanced` Self preserving: advanced (fills selfPreserve)
Category maintenance. Tasks: retreatFromDanger, retreatToRecharge, holdAndRecharge
- curve `craft.energyFraction` [0.01:25, 0.3:0] (lowEnergy)
- +55 if `craft.inDanger` (danger)
- -100 if `NOT craft.preservationNeeded` (noNeed)

### `engageAtRange` Engage at range (placeholder)
Category aggression. Tasks: none
- -100 if `always` (notImplemented)

### `closeIn` Close in (placeholder)
Category aggression. Tasks: none
- -100 if `always` (notImplemented)

### `huntDown` Hunt down
Category aggression. Tasks: huntEngageRange, huntAttack
- -100 if `craft.recharging` (mustRecharge)
- -100 if `craft.inDanger` (mustEscape)
- -100 if `enemies` is empty (noEnemy)
- bestOf `enemies`: (bestTarget)
  - curve `obj.shipCostRatio` [0.4:0, 3:40] × `craft.opportunism` (opportunity)
  - curve `obj.reachOvershoot` [0:0, 1:-50] (targetDistance)
  - curve `obj.killChance` [0:-20, 0.7:20] (killChance)
  - curve `obj.danger` [0:0, 1:-80] × `craft.caution` (huntDanger)
- +10 if `craft.shieldHigh` (shieldHigh)

## Appendix D: tasks

### `placeMarker` Place marker
Component `marker`, deadline default, replaces false. Factors:
- +10 if `always` (ready)
Action `placeMarker`

### `moveScout` Move scout
Component `hull`, deadline default, replaces false. Factors:
- -20 if `always` (laziness)
- +25 if `NOT craft.hasOrder {component:hull}` (notMoving)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToSampledPoint`
pointFactors:
- curve `enemies` [50:-20, 300:0] (distEnemy)
- curve `allies` [50:-100, 300:0] (distAlly)
- +50 if `allies` is empty within 200 u (noAllies200)
- curve `point.borderDistance` [0:-50, 500:0] (nearBorder)
- areaCurve `safeMarkers` [-400:-80, 0:-50, 1:-10, 300:0] (scoutedSafe)

### `keepRange` Keep range
Component `hull`, deadline default, replaces true. Factors:
- curve `craft.referenceTarget.relativeDistance` [0.4:100, 0.6:50, 0.8:0, 1:-50, 1.25:0, 1.5:50, 1.75:100] (currentRange)
- -100 if `NOT craft.referenceTarget.exists` (noReference)
- -20 if `craft.hasTask {task:keepRange}` (adjusting)
- -25 if `craft.inCover` (underCover)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToSampledPoint`
pointFactors:
- curve `point.relativeRange` [0.333:-60, 0.5:0, 1:60, 2:0, 3:-60] (distRel)
- -50 per object in `dangerZonesContainingPoint` (explosionZone)

### `attackTarget` Attack at preferred range
Component `weaponGroup`, deadline 120, replaces false, cancel: hitsByGroup 5, targetGone, targetOutsideRadius. Factors:
- -100 if `group.bestTargetOrdered` (alreadyOrdered)
- +50 if `NOT group.hasTarget` (noTarget)
- -100 if `craft.groups.allHaveTargets` (allHaveTargets)
- curve `group.hitChance` [0.01:100, 0.3:0] (hitChanceLow)
- -10 if `group.allFiring` (allFiring)
- curve `craft.energyFraction` [0.3:-60, 0.5:-35, 0.65:-10, 0.75:0] (energy)
- -100 if `NOT group.hasPoweredWeapon` (weaponsOff)
Action `attackTarget` (candidates enemiesInRadius)
candidateFactors:
- curve `obj.distance` [200:50, 1550:-100] (dist)
- `obj.hullCost` × 0.1 × `craft.opportunism` (value)
- curve `obj.hitChanceFromMe` [0.3:-50, 0.9:50] (hit)
- +25 if `obj.shotMeWithin {window:30}` (shootUs)
- +10 if `obj.shotAlliesWithin {window:30}` (shootAllies)
- -100 if `obj.alreadyTargeted` (alreadyTargeted)

### `engageTarget` Engage at preferred range
Component `weaponGroup`, deadline 120, replaces true, cancel: hitsByGroup 5, targetGone, targetOutsideRadius. Factors:
- -100 if `group.bestTargetOrdered` (alreadyOrdered)
- +50 if `NOT group.hasTarget` (noTarget)
- -20 if `group.hasTarget` (hasTarget)
- curve `group.betterTargetGap` [0:1, 100:40] (betterTarget)
- curve `craft.energyFraction` [0.3:-60, 0.5:-35, 0.65:-10, 0.75:0] (energy)
- -100 if `NOT group.hasPoweredWeapon` (weaponsOff)
Action `attackTarget` (candidates enemiesInRadius)
candidateFactors:
- curve `obj.distance` [200:50, 1200:-100] (dist)
- curve `obj.hpFraction` [0.2:60, 1:0] (weak)
- +30 if `obj.shotByAllies {window:30}` (focus)
- +20 if `obj.shotMeWithin {window:30}` (shootUs)
- curve `obj.hitChanceFromMe` [0.3:-30, 0.9:40] (hit)

### `takePosition` Take position
Component `hull`, deadline default, replaces true. Factors:
- curve `craft.focusRange` [0.4:60, 0.7:0, 1.25:0, 1.6:60] (range)
- -50 if `craft.hasTask {task:takePosition}` (moving)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToSampledPoint`
pointFactors:
- curve `point.focusRange` [0:-60, 0.5:0, 1:80, 2:30, 6:-60] (firing)
- curve `point.allyCentroidDistance` [200:20, 800:-30] (cohesion)
- -25 per object in `dangerZonesContainingPoint` (explosionZone)
- curve `point.borderDistance` [0:-50, 400:0] (nearBorder)

### `fallBack` Fall back
Component `hull`, deadline default, replaces true. Factors:
- +70 if `always` (needed)
- -100 if `craft.hasTask {task:fallBack}` (moving)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToSampledPoint`
pointFactors:
- curve `point.nearestEnemyDistance` [0:-100, 500:0, 1500:100] (away)
- curve `point.pathEnemyDistance` [0:-80, 450:0] (path)
- curve `point.allyCentroidDistance` [150:50, 1200:-30] (cohesion)
- -25 per object in `dangerZonesContainingPoint` (explosionZone)
- curve `point.borderDistance` [0:-50, 400:0] (nearBorder)

### `retreatFromDanger` Retreat from danger
Component `hull`, deadline default, replaces true. Factors:
- +100 if `craft.inDanger` (danger)
- -100 if `NOT craft.inDanger` (noDanger)
- -100 if `craft.hasTask {task:retreatFromDanger}` (moving)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToSampledPoint`
Scoring: same as `fallBack`.

### `retreatToRecharge` Retreat to recharge
Component `hull`, deadline default, replaces true, cancel: recharged. Factors:
- -100 if `NOT craft.recharging` (notRecharging)
- -100 if `craft.hasTask {task:retreatFromDanger}` (fleeing)
- +70 if `craft.enemyNear` (threat)
- -100 if `NOT craft.enemyNear` (safe)
- -100 if `craft.hasTask {task:retreatToRecharge}` (moving)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToSampledPoint`
Scoring: same as `fallBack`.

### `holdAndRecharge` Stand still and recharge
Component `hull`, deadline default, replaces true, cancel: recharged. Factors:
- -100 if `NOT craft.recharging` (notRecharging)
- -100 if `craft.hasTask {task:holdAndRecharge}` (already)
- +60 if `NOT craft.enemyNear` (safe)
- -100 if `craft.enemyNear` (threat)
- -45 if `craft.chargingUp` (unplugs)
Action `holdPosition`

### `moveWithGroup` Move with group
Component `hull`, deadline default, replaces true. Factors:
- +40 if `NOT craft.hasOrder {component:hull}` (idle)
- curve `craft.allyCentroidDistance` [350:0, 700:60] (strayed)
- -20 if `craft.hasTask {task:moveWithGroup}` (moving)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToSampledPoint`
pointFactors:
- curve `point.allyCentroidDistance` [250:60, 900:-60] (cohesion)
- curve `point.nearestAllyDistance` [50:-80, 200:0] (spacing)
- curve `point.rallyProgress` [-600:-40, 600:40] (rally)
- curve `point.borderDistance` [0:-50, 400:0] (nearBorder)

### `chargeUpAlly` Charge up ally
Component `weaponGroup`, deadline default, replaces true, cancel: targetGone, targetOutsideRadius. Factors:
- +10 if `always` (ready)
- -100 if `NOT group.hasConverter` (noConverter)
- -100 if `NOT group.hasPoweredWeapon` (weaponsOff)
- -100 if `group.bestTargetOrdered` (alreadyOrdered)
Action `attackTarget` (candidates chargeableAllies)
candidateFactors:
- -100 if `obj.outOfConverterRange` (outOfRange)
- curve `obj.distance` [120:1, 200:-50] (dist)
- curve `obj.energyMax` [0:0, 700:70] (capacity)
- curve `obj.energyFraction` [0:50, 0.7:0] (chargeLow)
- curve `obj.hullCost` [200:0, 5000:20] (value)

### `enableConverters` Enable Converters
Component `power`, deadline 10, replaces true. Factors:
- +80 if `craft.converterOff` (converterOff)
Action `switchRandomConverter`

### `powerDrawMark` Power draw mark
Component `marker`, deadline default, replaces false. Factors:
- -20 if `always` (laziness)
- +40 if `powerDrawMarkers` is empty (noPowerDraw)
Action `placePowerDrawMark`

### `placeCoverMarker` Place Cover marker
Component `marker`, deadline default, replaces false. Factors:
- +10 if `always` (ready)
Action `placeCoverMarker`
pointFactors:
- curve `point.guardTargetDistance` [1:50, 2200:0] (guardDistance)
- -55 if `point.inOtherGuardZone` (otherGuardZone)
- -15 if `point.inDangerZone` (dangerZone)
- curve `point.borderDistance` [1:-25, 300:0] (nearBorder)

### `guardPosition` Guard position
Component `hull`, deadline default, replaces true. Factors:
- +100 if `always` (ready)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToSampledPoint` (positiveOnly true)
pointFactors:
- +100 if `point.inOwnGuardZone` (inZone)
- curve `point.ownGuardZoneDistance` [1:99, 1100:0] (zoneDistance)
- curve `point.borderDistance` [1:-25, 300:0] (nearBorder)

### `interceptionMarker` Interception marker
Component `marker`, deadline default, replaces false. Factors:
- +40 if `always` (chosen)
- +40 if `NOT craft.hasInterceptMarker` (noMarker)
- -90 if `craft.hasYoungInterceptMarker` (markerYoung)
Action `placeInterceptionMarker`

### `interceptionCourse` Interception course
Component `hull`, deadline default, replaces true. Factors:
- -100 if `NOT craft.hasInterceptMarker` (noMarker)
- +40 if `craft.hasInterceptMarker` (markerExists)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToSampledPoint`
pointFactors:
- curve `point.interceptMarkerRange` [0:100, 1:0] (markerDistance)
- curve `point.interceptAssetDistance` [1:60, 2200:0] (assetDistance)

### `attackInterception` Attack: interception
Component `weaponGroup`, deadline 120, replaces false, cancel: targetGone, targetOutsideRadius. Factors:
- -100 if `group.bestTargetOrdered` (alreadyOrdered)
- -20 if `NOT craft.hasOrder {component:hull}` (notMoving)
- +80 if `craft.hasTask {task:interceptionCourse}` (courseActive)
- -100 if `NOT group.hasPoweredWeapon` (weaponsOff)
Action `attackTarget` (candidates enemiesInRadius)
candidateFactors:
- `obj.interceptValue` (interceptValue)

### `holdStandoff` Hold long range
Component `hull`, deadline default, replaces true. Factors:
- curve `craft.nearestEnemyStandoff` [0.7:100, 0.9:80, 0.95:0, 1.07:0, 1.25:60] (range)
- -10 if `craft.hasTask {task:holdStandoff}` (moving)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToSampledPoint`
pointFactors:
- curve `point.nearestEnemyStandoff` [0.3:-100, 0.7:-50, 1:100, 1.07:80, 1.15:0, 2:-60, 5:-100] (dist)
- curve `point.pathEnemyStandoff` [0:-80, 0.7:0] (path)
- curve `point.allyCentroidDistance` [200:15, 800:-20] (cohesion)
- -25 per object in `dangerZonesContainingPoint` (explosionZone)
- curve `point.borderDistance` [0:-90, 400:0] (nearBorder)

### `longShot` Long shot at preferred range
Component `weaponGroup`, deadline 120, replaces true, cancel: hitsByGroup 5, targetGone, targetOutsideRadius. Factors:
- -100 if `group.bestTargetOrdered` (alreadyOrdered)
- +75 if `NOT group.hasTarget` (noTarget)
- -20 if `group.hasTarget` (hasTarget)
- curve `group.betterTargetGap` [0:1, 100:40] (betterTarget)
- -100 if `NOT group.hasPoweredWeapon` (weaponsOff)
Action `attackTarget` (candidates enemiesInRadius)
candidateFactors:
- curve `obj.standoffRange` [0.5:40, 1.08:30, 1.5:-40, 3:-100] (reach)
- +20 if `obj.shotMeWithin {window:30}` (shootUs)
- +20 if `obj.shotByAllies {window:30}` (focus)
- curve `obj.hpFraction` [0.2:50, 1:0] (weak)

### `leaveScouted` Leave scouted area
Component `hull`, deadline default, replaces true. Factors:
- +50 if `craft.lingeringScouted` (linger)
- -100 if `NOT craft.lingeringScouted` (noLinger)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToSampledPoint`
Scoring: same as `moveScout`.

### `powerOff` Switch off idle parts
Component `power`, deadline 10, replaces true. Factors:
- +70 if `enemies` is empty (noEnemy)
- +60 if `craft.recharging` (recharging)
- -100 if `craft.enemyNear` (enemyNear)
- -100 if `craft.hasTask {task:powerOff}` (switching)
- -200 if `always` (debugReasons)
Action `switchComponent` (mode off)
candidateFactors:
- `obj.energyUpkeep` × 10 (upkeep)

### `drawEnergy` Draw energy
Component `hull`, deadline default, replaces true. Factors:
- curve `craft.powerSourceRange` [0:30, 1:0] (sourceClose)
- curve `craft.energyFraction` [0.5:10, 0.5:0] (powerLow)
- +10 if `craft.depleting` (depleting)
- -20 if `craft.hasOtherMove` (cancelsMove)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToPowerDraw`

### `chargeUp` Charge up
Component `hull`, deadline 60, replaces true, cancel: chargedTo98, chargeLost. Factors:
- +100 if `craft.gettingCharged` (gettingCharged)
- -100 if `NOT craft.inPowerArea` (outsideArea)
- -100 if `craft.chargingUp` (already)
Action `holdPosition`

### `restockChargeUp` Charge up
Component `hull`, deadline 60, replaces true, cancel: chargedTo98, chargeLost. Factors:
- +100 if `craft.gettingCharged` (gettingCharged)
- -100 if `NOT craft.inPowerArea` (outsideArea)
- -100 if `craft.chargingUp` (already)
Action `holdPosition`

### `seekRecharging` Seek Recharging (500u)
Component `hull`, deadline default, replaces true. Factors:
- +50 if `always` (chosen)
- -100 if `craft.inPowerArea` (alreadyInDrawZone)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToSampledPoint` (around {marker:powerDraw,radius:500}, minPointScore 0)
pointFactors:
- curve `point.powerDrawDistance` [1:30, 4000:-45], missing -45 (drawDistance)
- +75 if `point.inPowerDrawZone` (inDrawZone)

### `moveToSupply` Move to supply point
Component `hull`, deadline 600, replaces true. Factors:
- +100 if `craft.awayFromSupply` (notThere)
- -30 if `always` (base)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToSupplyZone`

### `returnHome` Return home
Component `hull`, deadline 600, replaces true. Factors:
- +100 if `craft.hasHomeMarker` (home)
- -200 if `craft.hasSupplyZone` (delivery)
- -200 if `craft.hasArrivedZone` (arrived)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToHomeMarker`

### `resupplyAllies` Resupply allies
Component `weaponGroup`, deadline default, replaces true, cancel: targetGone, targetOutsideRadius. Factors:
- -100 if `NOT craft.inArrivedZone` (outside)
- +100 if `craft.inArrivedZone` (inside)
- -100 if `NOT group.hasConverter` (noConverter)
- -100 if `NOT group.hasPoweredWeapon` (weaponsOff)
- -100 if `group.bestTargetOrdered` (alreadyOrdered)
Action `attackTarget` (candidates chargeableAllies)
Scoring: same as `chargeUpAlly`.

### `energyDeliveryMark` Mark supply zone (500u)
Component `marker`, deadline default, replaces false. Factors:
- +30 if `always` (chosen)
- -100 if `craft.hasSupplyZone` (alreadyPlaced)
Action `placeSupplyZone` (around {ally:needAlly,radius:500})
pointFactors:
- `point.enemyPressure` × -40 (enemies)
- curve `point.needAllyDistance` [0:50, 500:-20] (ally)
- curve `point.safeZoneDistance` [0:25, 300:0] (safe)
- -35 if `point.inDeliveredZone` (recentDelivery)
- curve `point.deliveredBorderDistance` [1:-35, 400:0] (nearDelivery)

### `placeAdvanceMarker` Place Take position marker (advance)
Component `marker`, deadline default, replaces false. Factors:
- +10 if `always` (ready)
- -80 per object in `positionMarkers` (markerNearby)
- curve `craft.odds` [0.6:-80, 0.75:0] (contact)
Action `placePositionMarker`
pointFactors:
- curve `point.advanceProgress` [-300:-80, 0:-20, 300:30, 600:60] (progress)
- curve `point.stepLength` [100:-30, 600:30, 1000:0, 1200:-40] (step)
- curve `point.focusRange` [0:-60, 0.5:-20, 0.9:15, 1:20, 1.5:5, 2:0] (pressIn)
- -25 per object in `dangerZonesContainingPoint` (explosionZone)
- curve `point.borderDistance` [0:-50, 400:0] (nearBorder)

### `placeStandoffMarker` Place Take position marker (standoff)
Component `marker`, deadline default, replaces false. Factors:
- +10 if `always` (ready)
- -80 per object in `positionMarkers` (markerNearby)
- -100 if `enemies` is empty (noEnemy)
- curve `craft.odds` [0.6:60, 0.75:0, 0.9:-60] (odds)
Action `placePositionMarker`
pointFactors:
- curve `point.focusRange` [0:-80, 0.5:-10, 0.9:60, 1:80, 1.3:40, 2:-20, 4:-80] (range)
- curve `point.allyCentroidDistance` [200:10, 800:-15] (cohesion)
- `point.enemyPressure` × -25 (crowd)
- curve `point.stepLength` [500:0, 800:0, 1200:-40] (step)
- -25 per object in `dangerZonesContainingPoint` (explosionZone)
- curve `point.borderDistance` [0:-50, 400:0] (nearBorder)

### `detachmentAttack` Attack at preferred range (Detachment)
Component `weaponGroup`, deadline 120, replaces false, cancel: targetGone, targetOutsideRadius. Factors:
- -100 if `group.bestTargetOrdered` (alreadyOrdered)
- +50 if `NOT group.hasTarget` (noTarget)
- -100 if `craft.groups.allHaveTargets` (allHaveTargets)
- curve `group.hitChance` [0.01:100, 0.3:0] (hitChanceLow)
- -10 if `group.allFiring` (allFiring)
- curve `craft.energyFraction` [0.3:-60, 0.5:-35, 0.65:-10, 0.75:0] (energy)
- -100 if `NOT group.hasPoweredWeapon` (weaponsOff)
Action `attackTarget` (candidates enemiesInRadius)
Scoring: same as `attackTarget`.

### `moveToPositionMarker` Move to Take position marker
Component `hull`, deadline default, replaces true. Factors:
- -100 if `NOT craft.hasPositionMarker` (noMarker)
- curve `craft.positionMarkerBorderDistance` [-300:-90, 0:-70, 100:-30, 300:20, 800:60] (inPosition)
- +25 if `NOT craft.hasOrder {component:hull}` (notMoving)
- -20 if `craft.hasOrder {component:hull}` (moving)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToSampledPoint` (around {marker:takePosition,radius:marker}, minPointScore 0)
pointFactors:
- areaCurve `positionMarkers` [-300:60, 0:30, 100:0, 400:-40] (markerArea)
- curve `point.nearestAllyDistance` [50:-80, 200:0] (spacing)
- `point.enemyPressure` × -25 (crowd)
- -25 per object in `dangerZonesContainingPoint` (explosionZone)
- curve `point.borderDistance` [0:-50, 400:0] (nearBorder)

### `huntEngageRange` Engage at preferred range (Hunt down)
Component `hull`, deadline 600, replaces true. Factors:
- +30 if `always` (chosen)
- -40 if `craft.hasTask {task:huntEngageRange}` (moving)
- -45 if `craft.chargingUp` (unplugs)
Action `moveToPreferredRange`

### `huntAttack` Attack target at distance (Hunt down)
Component `weaponGroup`, deadline 240, replaces true, cancel: targetGone, targetOutsideRadius. Factors:
- +20 if `always` (chosen)
- -100 if `NOT group.isArmed` (unarmed)
- -100 if `NOT group.hasPoweredWeapon` (weaponsOff)
- -100 if `group.orderedOnGoalTarget` (alreadyOrdered)
- -100 if `group.slowerGroupNotOnTarget` (slowerFirst)
Action `attackGoalTarget`

## Appendix E: inputs used by the definitions

Prefixes: `craft.` the thinking ship, `point.` a sampled point, `obj.` a target candidate, `group.` a weapon group.

- `always` (bool): always true
- `craft.allyCentroidDistance` (number): distance to the centre of the allies
- `craft.allyDeliveredBorderDistance` (number): distance from the centre of the chosen ally cluster (outside every Supply delivered marker) to the border of the closest one
- `craft.allyInDeliveredZone` (bool): the centre of the chosen ally cluster lies inside a Supply delivered marker area
- `craft.allyNeed` (number): energy missing in the chosen ally cluster (a centre ally plus every ally within its range), as a share of 80 % of own maximum
- `craft.authority` (number): authority of the craft
- `craft.awayFromSupply` (bool): has a supply marker and is not at its centre
- `craft.caution` (number): caution of the craft (0 to 3)
- `craft.chargingUp` (bool): a Charge up task is in place
- `craft.converterOff` (bool): an energy converter is present but switched off
- `craft.depleting` (bool): energy balance is not positive
- `craft.enemyInRadius` (bool): an enemy is inside the radius
- `craft.enemyNear` (bool): an enemy is too close to stand still
- `craft.energyFraction` (number): share of energy left
- `craft.energyLowNotReturning` (bool): energy is below 25 % and the craft is not on the way home (no home marker, or a delivery / arrived marker is still placed)
- `craft.focusRange` (number): distance to the focus enemy, in preferred ranges
- `craft.generation` (number): total energy generated per second by the craft's reactors
- `craft.gettingCharged` (bool): inside a power draw area and targeted by its generator
- `craft.groups.allHaveTargets` (bool): every weapon group has a target
- `craft.hasAnySupply` (bool): a delivery, arrived or Home (Supply mission) marker of this craft is on the map
- `craft.hasArrivedZone` (bool): an arrived supply marker of this craft is on the map
- `craft.hasCoverZone` (bool): this craft has a Cover marker of its own (a guard zone assigned to it)
- `craft.hasGuardTarget` (bool): a high value asset can be guarded: an allied craft above the high value threshold whose Cover markers are worth no more than its ship cost x overguarding
- `craft.hasHomeMarker` (bool): a Home (Supply mission) marker of this craft is on the map
- `craft.hasInterceptMarker` (bool): a live Interception marker of this side is assigned to the high value asset (whoever placed it)
- `craft.hasOrder` (bool): the craft already has an order
- `craft.hasOtherMove` (bool): another movement task would be cancelled
- `craft.hasPositionMarker` (bool): a live Take position marker of this side reaches into the radius (whoever placed it)
- `craft.hasSupplyZone` (bool): a Supply zone assigned to this craft is on the map
- `craft.hasTask` (bool): a given task is already queued
- `craft.hasYoungInterceptMarker` (bool): an Interception marker assigned to the asset was placed less than 90 s ago
- `craft.hpFraction` (number): share of hull points left
- `craft.inArrivedZone` (bool): inside its own arrived supply zone
- `craft.inCover` (bool): the craft is under cover
- `craft.inDanger` (bool): the craft is in imminent danger
- `craft.inPowerArea` (bool): inside a Power draw, Supply zone or Arrived supply area
- `craft.interceptThreat` (number): how close the approaching enemies are to the high value asset: 0 when the enemy closest to the asset is at the evaluation range, 1 when the enemy with the longest weapon range is at that range from the asset; 1 at once when an enemy at the border of the evaluation range has the range to attack the asset
- `craft.lingeringScouted` (bool): staying in an area already scouted
- `craft.lowGeneration` (bool): total energy generation is below the low-generation limit
- `craft.markerRecency` (number): time since this craft placed a marker, as a share of the fade time
- `craft.nearestEnemyStandoff` (number): distance to the nearest enemy, in standoff distances
- `craft.odds` (number): own side's share of the nearby fighting strength
- `craft.opportunism` (number): opportunism of the craft
- `craft.positionMarkerBorderDistance` (number): distance from the craft to the border of the nearest Take position marker (negative = inside)
- `craft.powerOffWhileRecharging` (bool): switching parts off is useful and the craft is recharging
- `craft.powerSourceRange` (number): distance to the nearest power draw area, as a share of 80 s of travel
- `craft.preservationNeeded` (bool): there is something to preserve against
- `craft.recharging` (bool): the craft is recharging
- `craft.referenceTarget.exists` (bool): there is a firing or aimed target in the radius
- `craft.referenceTarget.relativeDistance` (number): distance to the reference target, in preferred ranges
- `craft.shieldHigh` (bool): the shield is above 70 % of its maximum
- `group.allFiring` (bool): all weapons of the group are firing
- `group.bestTargetOrdered` (bool): the best target is already ordered
- `group.betterTargetGap` (number): points by which another enemy beats the current target
- `group.hasConverter` (bool): the weapon group is an energy converter
- `group.hasPoweredWeapon` (bool): a weapon of the group is switched on
- `group.hasTarget` (bool): the weapon group has a target
- `group.hitChance` (number): hit chance on the current target
- `group.isArmed` (bool): the weapon group has at least one real weapon (not an energy converter)
- `group.orderedOnGoalTarget` (bool): the group already targets the goal's target or has an order for it queued
- `group.slowerGroupNotOnTarget` (bool): another armed group with a longer aim time is not yet on the goal's target (slowest to aim are ordered first)
- `obj.alreadyTargeted` (bool): the group already targets or has queued the candidate
- `obj.danger` (number): danger from the enemies near the candidate: their damage before they fall to 20 % energy, from 30 % of our max shield (0) to 3 x our shield + hull (1)
- `obj.distance` (number): distance to the candidate
- `obj.energyFraction` (number): share of energy the candidate has left
- `obj.energyMax` (number): energy capacity of the candidate
- `obj.energyUpkeep` (number): energy the part uses per second
- `obj.hitChanceFromMe` (number): this weapon group's hit chance on the candidate
- `obj.hpFraction` (number): share of hull points the candidate has left
- `obj.hullCost` (number): cost of the candidate's hull
- `obj.interceptValue` (number): hit chance of the weakest weapon of the group x ship cost of the candidate x its maximum weapon range - its distance to the high value asset
- `obj.killChance` (number): estimated chance to destroy the candidate with every weapon of this craft in 180 s from the preferred range
- `obj.outOfConverterRange` (bool): the candidate is farther away than the largest Energy Converter range of the group
- `obj.reachOvershoot` (number): how far the candidate is beyond the longest weapon range of this craft, in half evaluation radii (0 = within reach)
- `obj.shipCostRatio` (number): ship cost of the candidate (hull and components) divided by the ship cost of this craft
- `obj.shotAlliesWithin` (bool): the candidate shot at an ally recently
- `obj.shotByAllies` (bool): allies fired at the candidate recently
- `obj.shotMeWithin` (bool): the candidate shot at this craft recently
- `obj.standoffRange` (number): distance to the candidate, in standoff distances
- `point.advanceProgress` (number): how much closer to the assumed enemy the point is than the craft (negative = further away)
- `point.allyCentroidDistance` (number): distance from the point to the centre of the allies
- `point.borderDistance` (number): distance from the point to the map border
- `point.deliveredBorderDistance` (number): distance from a point outside every Supply delivered marker to the border of the closest one
- `point.enemyPressure` (number): enemies near the point (each 0 at 600 u, 1 at 175 u)
- `point.focusRange` (number): distance from the point to the focus enemy, in preferred ranges
- `point.guardTargetDistance` (number): distance from the point to the high value asset being guarded
- `point.inDangerZone` (bool): the point lies inside the large danger zone of some craft
- `point.inDeliveredZone` (bool): the point lies inside a Supply delivered marker area (supply was recently delivered there)
- `point.inOtherGuardZone` (bool): the point lies inside a Cover marker area that is not assigned to this craft
- `point.inOwnGuardZone` (bool): the point lies inside this craft's own Cover marker area (its guard zone)
- `point.inPowerDrawZone` (bool): the point lies inside a Power draw marker area
- `point.interceptAssetDistance` (number): distance from the point to the high value asset
- `point.interceptMarkerRange` (number): distance from the point to the centre of the newest Interception marker, in own maximum weapon ranges
- `point.nearestAllyDistance` (number): distance from the point to the nearest ally
- `point.nearestEnemyDistance` (number): distance from the point to the nearest enemy
- `point.nearestEnemyStandoff` (number): distance from the point to the nearest enemy, in standoff distances
- `point.needAllyDistance` (number): distance from the point to the ally in need
- `point.ownGuardZoneDistance` (number): distance from the point to the border of this craft's own guard zone (no reading inside the zone or without one)
- `point.pathEnemyDistance` (number): closest the straight path to the point passes an enemy
- `point.pathEnemyStandoff` (number): closest the path passes an enemy, in standoff distances
- `point.powerDrawDistance` (number): distance from the point to the centre of the closest Power draw marker
- `point.rallyProgress` (number): how much closer to the rally point this point is
- `point.relativeRange` (number): distance from the point to the reference target, in preferred ranges
- `point.safeZoneDistance` (number): distance from the point to the nearest safe zone border
- `point.stepLength` (number): distance from the craft to the point

Query sets: `enemies`, `allies`, `safeMarkers`, `positionMarkers`, `lowPowerAllies`, `knownPowerDrawMarkers`, `powerDrawMarkers`, `enemiesShootingMe`, `dangerZonesContainingPoint`. `enemies`, `allies` are ships in the radius; `safeMarkers`, `positionMarkers` are known markers of type `scoutedSafe`, `takePosition`; `lowPowerAllies` are below 70 % energy; `powerDrawMarkers` are only those assigned to this ship, `knownPowerDrawMarkers` any; `enemiesShootingMe` shot this ship in the last 30 s; `dangerZonesContainingPoint` are other ships (either side) whose large danger zone holds the point.
