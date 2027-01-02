# AI decision system: Role → Goal → Task → Action

Read this before any work on roles or AI behaviour. To design a new role, also follow `NEW-ROLE.md`.

## 1. Scope and authority

This is the main document about how craft behave, and it has the **highest authority** on that subject. Where another document disagrees with it, including `docs/ed/DECISIONS.md` and `docs/documentation.md`, this one wins. Report the disagreement to the owner.

It states how behaviour is meant to work. The code and `sts/js/data/decisions.js` show what the game does now and hold every value. Where they differ from this document, report it; don't silently change either side.

## 2. Instructions for Claude

### Do not suggest these (owner's rule, D79)

> **1. No balance changes.** When working with the Role → Goal → Task → Action system, don't suggest balancing changes. If something is inconvenient to use, **this is by design**. The inconvenience is a balancing factor of its own: it keeps game objects from becoming too powerful. Deal with it by **designing better behaviour around it**.
>
> **2. No change to Intelligence or sampling points.** Don't suggest changing the number of sampling points or Intelligence points. Intelligence is a stat the player is meant to **pay for** to make their craft smarter. **Not every decision has to be ideal.**

### 2.1 How to work

* Read this document and `docs/ed/DECISIONS.md`, then only the source files the task needs (Appendix B).
* For an existing goal or task, read its data in `decisions.js`. Don't work from memory.
* Before inventing an input, set, action or cancel rule, look in `sts/js/sim/mind/catalogue.js`.

### 2.2 Rules

* **Behaviour comes from scoring.** What a craft chooses to do is decided by factor contributions. To discourage something, add or tune a factor. Don't write code that overrides the outcome.
* **All craft behaviour goes through Role → Goal → Task → Action.** No code may govern behaviour around it.
* **No private state may be added without the owner's permission.** Private state is anything a craft keeps for itself, outside markers, that can affect what it decides or does. Every decision to use it must be recorded: in the table of 2.5 and in `DECISIONS.md`.
* **A task ends only in these ways:**
  * through its own definition: a cancel rule, its deadline, its actions completing, or replacement by a newly decided task that has `replaces`;
  * through external activity: the craft or target is destroyed, a needed system is lost, the world cancels an action, the player cancels it or gives a manual order.
  
  Don't add other ways. A new end condition is a cancel rule listed in the task's data.
* Every number a role reads lives in data and is configurable (`DECISIONS.md` R1). Code in `sim/mind/` has no numeric literals other than 0, 1 and -1.
* No goal is compulsory, including Self preserving and Power management (D22).
* A new role is a separate `sts-role` file, not an addition to `decisions.js`.
* Don't retune existing roles to fit the motivation scale (9.4) without a separate decision.

### 2.3 Verifying a change

* `npm test`: all tests must pass. Test rules are in `docs/TESTING.md`.
* `node tools/role-fuzz.js [seed]`: after adding an input, set, action or cancel rule.
* Show that the behaviour works in the situations it was meant for. Passing tests don't show that.

### 2.4 Stop and ask when

* an exception to scoring or a new way of ending a task seems necessary;
* the work needs new code that wasn't approved;
* a new kind of measurement is required for the goal or its task;
* the intent of a goal or task is unclear, or two documents conflict.

### 2.5 Private state

| State (`craft.mind`) | Used for | Status |
|---|---|---|
| `recharging` | On at `energyRetreat`, off at `energyResume` (8) | **Approved by the owner; stays as it is** |
| `lastGoalId` | Focus: `craft.wasLastGoal` (3.4) | **Approved by the owner; stays as it is** |
| `lastContact` | Rally point of `point.rallyProgress` (Combat: Basic, Skirmisher) | **Not permitted** (D41). Combat: Vanguard no longer uses it (D42); what replaces it for the other two is open |
| `lastMarkAt` | `craft.markerRecency` | Exists; not yet reviewed by the owner |
| `assumedEnemyPos` | Combat: Detachment, where the enemy is assumed to be (D10) | Exists; not yet reviewed by the owner |
| `mission`, `supplyZoneId` | Supply: Delivery and the Supply zone it placed | Exists; not yet reviewed by the owner |

`craft.status.shots` (on the craft, not in `craft.mind`) holds who fired at the craft, with which weapon, its stats, and the hit chance and distance. It is used for the danger zones (10). **Approved by the owner** (D55).

`craft.status.hits` holds what hit the craft, for the Craft Console. **Requested by the owner** (D88).

`craft.status.tags` holds the craft's role tags (below). **Requested by the owner** (D58).

"Exists" is not permission to use a field for anything new.

### 2.6 Approval and reporting (D72)

`PROCEDURE.md` gives the steps. `SENSING.md` lists what a craft can know.

* No code may bypass the motivation system and govern a craft directly.
* **Stop and ask** before adding or changing: a measurement or the way it is calculated, a state record, or a rule in code (candidate set, filter, tie-break, planner, cancel rule, task side effect). After approval, record it in `DECISIONS.md`, then build.
* Every delivery reports **Please verify** (`PROCEDURE.md`).

## 3. Overview

### 3.1 The hierarchy

| Level | What it is | Chosen by |
|---|---|---|
| Role | A list of goals | Assigned to the craft |
| Goal | Why the craft acts. Has factors and a list of tasks | Highest score |
| Task | What it does. Has factors, a component, one planner and end conditions | Highest score within the winning goal |
| Action | A persistent order that drives a device | Ordered by the task |

### 3.2 From decision to device

The task's **planner** (the field `action` in the data) picks a point, target or parts. The task goes into the queue of its component (`hull`, `weaponGroup:Gn`, `marker`, `power`). The first task of a queue orders **actions**, which run every tick.

Weapons form groups (`G1`, `G2`, …): by default one each, or as set on the scenario ship; each Energy Converter is its own group. All weapons of a group follow the group's task; its hit chance is that of its best weapon. A `weaponGroup` task is scored once per group.

**Allies.** A weapon is never ordered onto a craft of its own side: `attackTarget` offers a weapon group no ally, so the task is not placed for it, whatever it scores (`DECISIONS.md` D49). Only an Energy Converter, a civilian device, acts on allies. Manual orders are not limited (D30).

**Damaged and Disabled allies** (also one that went on into Reactor Bloom) do not exist for supply (D50): they are left out of ally need, of its clusters and of the sets `chargeableAllies` and `lowPowerAllies`, and `targetGone` ends a transfer to an ally that becomes one. This holds for both supply roles.

### 3.3 Design philosophy

The purpose of this system is to make decisions that come from combinations of factors and their varying outputs. Goals and Tasks are both scored by evaluating factors, and the contributions of those factors are added together. No factor is required to be sufficient to decide anything by itself. A Goal or Task may be defined mainly by the output of a single factor, but that is a particular case and not the aim of the design.

A factor may stand in for something it does not measure completely. It takes a measurement that is quick to obtain and deterministic, and uses it as an approximation of a broader question. An incomplete factor is acceptable as long as what it measures, and what it leaves out, are understood.

For example, a factor that compares the strength of allies with the strength of enemies can use a simple base measurement, such as hull values. This gives only a very rough idea of the chances of winning, because an ally that exists is not necessarily contributing to the fight. Such a measurement can be refined by what affects the likelihood of a ship contributing. The current odds of winning calculation does this: it builds each ship's strength from the cost of its hull and installed parts together with its current energy, and weights allied and enemy totals by distance. Weighting by energy and distance is intended, because both affect how likely a ship is to contribute.

Cost is not a measure of firepower. A factor that measures weapon firepower must take weapon performance into account, not only price. It must also take into account that weapons of some classes or specializations are better against particular targets. Such a factor is separate from the strength estimate, in keeping with the principle of small factors.

Factors must be small and discrete, even if that leaves each of them incomplete. Do not build one large factor that tries to measure everything as precisely as possible, because a large factor is much harder to tune and debug.

When a decision needs to take more into account, prefer adding a small factor, or adjusting how existing factors are weighted, over making one factor more complex. Do not report a factor as defective only because it is an approximation.

### 3.4 User inputs: craft stats

The user shapes behaviour in two ways. The **role** sets what a craft can do: its goals and tasks. The **craft stats** set how it leans within them. Changing the stats is the main way for a user to tune a craft without changing its role. The craft keeps the same scope of goals and tasks, but may make different decisions in the same situation.

In general a stat acts on motivation as a multiplier or a flat addition to factor lines. No stat decides anything by itself: the result comes from the combination of factors and modifiers (3.3).

| Stat | What it determines |
|---|---|
| Opportunism | How dedicated the craft is to goals and tasks that can gain a strategic advantage |
| Aggression | How eager the craft is to attack enemies |
| Caution | How much the craft cares about staying alive, and whether it values that over other gains. It may scale the Self preserving score in the future |
| Focus | How likely the craft is to stay on its current goal and task |

**Stats can be 0.** A user can set aggression, opportunism and caution to 0.

Opportunism covers different kinds of actions, for example:

* targeting a higher-cost enemy, or even risking its own safety to deal with it;
* picking off damaged, unarmed or isolated enemies that can be targeted but are nobody's task;
* trying to bypass the enemy frontline to find and attack enemy logistic assets.

Stats work in combination. A craft with high opportunism, low aggression and high caution may prefer to hunt unarmed enemies over rushing a high-cost enemy that is covered by its allies.

#### Focus

In the future every role must have a factor for Focus. The starting assumption:

* the goal chosen in the previous thinking cycle gets a bonus, if its score was positive then;
* the bonus is 10 × Focus: 0 at Focus 0, +10 at Focus 1, +30 at Focus 3;
* a goal that was positive only through impulsiveness gets the bonus too, so it stays eligible until another goal beats it. This is by design.

Focus runs from 0 to 3 and, unlike the other stats, its **default is 0**. It can only add to the wish to stay on task: a user can reduce how much a craft wants to engage enemies or preserve itself, but not this.

How Focus keeps a craft on its current task is not defined yet and is specific to each task. Some tasks will have a flat addition scaled with Focus, others won't. It depends on how the goal is composed, and whether it is a complex goal with several competing tasks.

#### Rules for using stats

* At its default value (1, or 0 for Focus), a stat leaves the role behaving as designed. A multiplier is `scaleBy`. A flat addition is a `curveOf` factor on the stat that gives 0 at the default.
* A stat never scales a shut-off (9.4). Otherwise a low value would switch the shut-off off.
* A multiplier removes its line completely at 0. Check each scaled line at 0.3 and 2.5, not at the limits.

#### Responsiveness and Energy independence

Both run from 0 to 3 with a default of 1.

* **Responsiveness** scales how much the craft evaluates what is happening to its allies, mainly the weight of markers placed by allies and their impact on decisions, and how likely the craft is to cancel its current activity to help or assist them. Ending a task still follows 2.2.
* **Energy independence** scales how ready the craft is to separate from energy sources and stay on its own.

#### What the code does now

| Stat | Read by |
|---|---|
| Aggression | An "Aggression" line on Engage, Basic attack, Skirmish and Detachment: Fire: -20 at 0, 0 at 1, +30 at 3, at all times. On these goals `mustRecharge` and `mustEscape` are -130 |
| Caution | The danger line of Self preserving (55 × Caution, capped at 100). Also Hunt down (can't be chosen) |
| Opportunism | Target value in the target choice of Scout and Combat: Detachment. Also Hunt down |
| Focus | No existing role, by the owner's decision (`DECISIONS.md` D13) |
| Responsiveness | No existing role. Inputs `craft.responsiveness` |
| Energy independence | No existing role. Input `craft.energyIndependence` |

A newer role uses Focus with a goal factor: `flat`, input `craft.wasLastGoal`, value 10, `scaleBy` `craft.focus`. Check it against the goal's shut-offs: the bonus adds to the positives.

Several behaviours listed above have no factor yet, and may need new measurements (2.4).

At Caution 0 a craft in danger has nothing that makes Self preserving score, while goals with `mustEscape` stay shut off. It then often starts nothing new; running tasks continue.

## 4. Roles

* A role is a name, a list of goal ids, and optionally a `hint` and `needs` (`weapon`, `converter`). Its settings are in `roleParams`.
* In `decisions.js` a role's goals are listed in both `roles` and `roleGoals`; the two must match.
* A role is **ready** when every input, set, planner and cancel rule it names has code. Only ready roles can be chosen.
* A role change applies from the craft's next thinking cycle and leaves tasks, markers, energy and memory as they are (D27).
* Thinking cycle, decisions per cycle, intelligence, evaluation radius, task deadline, authority, caution, aggression and opportunism belong to the **craft**, not the role (D36, D13). For what the stats do, see 3.4.
* `idle` has no goals. `combatAdvanced` is on hold (D26).
* AI fleets draw roles from `roleWeights` in `data/catalog.js`.

### Role tags

A craft carries any number of tags, which say what it is to whoever asks (`mind.hasTag`, `tagsOf`, `addTag`, `removeTag`). A role lists its tags in `tags` (in `decisions.js` or the role file). Tags never expire.

| Role | Tags |
|---|---|
| Scout | scout, combat |
| Combat: Basic, Skirmisher, Combat: Detachment, Combat: Screening, Combat: Vanguard | combat |
| Combat: Artillery | combat, artillery |
| Supply: Generator | resource, generator |
| Supply: Delivery | supply |
| Idle | dev |

Each tag is stored with its source. A role change replaces the tags of source `role`, when the new role takes over (D27), and leaves the others, so that tags set by the player (lobby, not built) survive. Nothing adds or removes tags during a battle yet.

## 5. Goals

### 5.0 What a goal is (D71)

A **goal** is what the craft is currently trying to achieve: a whole type of behaviour under certain circumstances. A **task** is one thing done in service of that goal. A goal is self-sufficient: it holds every task needed to behave well while pursuing it, including movement, fire and markers.

**Persistence.** While the surroundings have not changed and the goal's success is not yet reached, the craft stays on that goal. It does not switch goals just to do something extra on the way.

**Where does a new behaviour go?** Ask: *while doing this, does the craft still want the current goal to succeed?*

| Answer | Put it | Example |
|---|---|---|
| Yes, it is something done on the way | A task **inside that goal** | Detachment taking a position also shoots: an attack task in the movement goal |
| Yes, it supports the mission | A task **inside the mission goal** | Supply: Delivery protects recharging allies: "Covering fire" in Supply: Mission |
| No, the craft gives the mission up for a different kind of behaviour | **A separate goal** with its own movement, fire and everything else | Delivery aborts and joins the fight as an attacker |

The same kind of action may therefore appear in several goals, each with its own factors (mission fire is not attack-goal fire).

**Inside a goal**, tasks compete for each decision. While the movement task is running, choosing it again scores low, so another task (such as attack) can win; the movement carries on.

**Don't** fix a missing behaviour by lowering the current goal's score so that another goal takes over.

The engine does not itself hold a craft on a goal: goals are scored afresh at every decision. Persistence comes from the goal's factors. A mechanism that forces it needs approval (2.6).

### 5.1 Scoring

* A goal's score is the sum of its factor lines plus impulsiveness, a random value within ±5.
* It is eligible only above `goalMinScore` (0). **A goal with nothing else in play is therefore eligible about half the time.** Every goal needs a clear reason to be above or below zero.
* The highest eligible goal wins. A total is not capped.
* A `bestOf` factor scores every ship in a set and adds the best one's lines. That ship is the **goal target**, used by the planner `attackGoalTarget`.
* Most shipped roles share `selfPreserve` and `powerManagement`. A role file cannot refer to them yet and must carry its own copies.

## 6. Tasks

### 6.1 Fields

`id`, `name`, `category`, `component`, `deadline` (seconds or `"default"`), `replaces`, `cancelWhen`, `factors`, `action`; optionally `override`, `referenceTarget`, `countsAs`.

### 6.2 Scoring and rejection

* A task's score is its own factors plus impulsiveness. It must be above `taskMinScore` (0). The goal's score is not added.
* The planner then chooses where or whom. Point and candidate scores don't add to the task score. A task that chooses among sample points is planned only when it is next in line by task score; if it then has no valid point, the next one takes its turn (D67). Such a task that was never in line has no points in the trace.
* With nothing to choose, the task is not placed.
* The highest placeable task wins.
* On the first decision of a cycle, if the winning goal has no placeable task, **no other goal is tried**. A goal that wins but cannot act costs the craft that decision.

### 6.3 Queues and replacement

* A new task with `replaces: true` removes every task in its component's queue. With `false` it waits behind them.
* Only the first task runs. One that the craft can't carry out for now stays queued and is retried.
* A replacing task that is chosen again and again restarts its own work. Common guards are a negative factor while the craft is already doing it, and a higher score only when something changed.

### 6.4 Ending

Section 2.2 lists the permitted ways. Cancel rules in the code: `hitsByGroup`, `targetGone`, `targetOutsideRadius`, `recharged`, `chargedTo98`, `chargeLost`. Deadlines and cancel rules are checked for queued tasks too, including on offline craft. A task with no action (holding) ends by cancel rules, deadline or replacement.

**Skirmisher, Hold long range** orders Keep distance on the enemy inside the evaluation radius that its candidate factor scores highest (closer scores more, D68), at "Standoff fraction" (0.87) of the longest mounted weapon range. The action follows that target until the task is replaced, reaches its deadline or the target is destroyed. The task's score uses the same standoff distance. Attack orders fire at "Fire range fraction" (0.92) of the longest mounted weapon range (D64). The shortest range is never used.

## 7. Actions

* Types: `move`, `jump` (placeholder), five `shoot` variants, `transfer`, `transferAmount`, `switchOn`, `switchOff`, `placeMarker`.
* One action per slot; a new one replaces the old. An identical one is kept, so weapon aim is not restarted.
* An action is removed when it completes, its task ends, or something external makes it impossible. It pauses while the craft is offline or the part is switched off.
* Manual orders in debug mode create the same actions and end the tasks of that component.

Full rules: `docs/ed/ACTIONS.md`.

## 8. The thinking cycle

1. Disabled, destroyed and offline craft don't think. A pending role change is applied first.
2. The recharging state is updated: on at `energyRetreat` (0.3) or below, off at `energyResume` (0.65) or above.
3. A snapshot is taken: ships and own-team markers within the evaluation radius, odds, imminent danger, and so on.
4. Every goal is scored, then the winner's tasks, then one task is placed.
5. With several decisions per cycle, this repeats on the new state. A later decision can fall back to the next eligible goal.

Ties are broken by a random draw. The simulation is seeded, so the same seed repeats the same battle.

**Odds of winning:** own side's share of total strength, only when an enemy is in the radius. A ship's strength is √(cost of hull and parts × energy value), weighted by distance. Offline ships count as zero.

## 9. Factors

### 9.1 Lines

A factor yields zero or more named lines. A list's score is the sum of its lines.

### 9.2 Kinds

| Kind | Gives |
|---|---|
| `flat` | A value if a yes/no input is true (or false, with `not`) |
| `curveOf` | A curve over one number |
| `valueFrom` | A number, scaled |
| `perObject` | A value for each object in a set |
| `countZero` | A value if a set is empty |
| `curve` | A curve over the distance to each object |
| `curveOfEach` | A curve over an input of each object |
| `areaCurve` | The strongest marker area only |
| `bestOf` | The lines of the best ship in a set; not nested |

Factors are used in four places: goals, tasks, point choice (`pointFactors`) and candidate choice (`candidateFactors`). What an input may look at depends on the place (see `catalogue.js`).

### 9.3 Curves, caps and weights

* A curve is a list of `[x, score]` points sorted by x, straight between them and flat beyond the ends.
* One factor is capped at ±100 (`maxFactor`). `bestOf` itself and the ids in `uncappedFactors` are exempt.
* `weight` multiplies after the cap, so it can exceed it. `scaleBy` multiplies by a number such as caution.
* `waivedWhen` names a yes/no input: while it is true, a factor whose sum is negative adds 0. The role files use it so that their Self preserving shut-offs do not hide a danger zone (D53).

### 9.4 Motivation scale

The owner chooses the word; Claude takes the number.

| Importance | Points | Meaning |
|---|---|---|
| Tie-break | 5–10 | Randomness can override it |
| Nudge | 15–20 | Matters when other things are equal |
| Strong | 25–35 | A normal reason to act |
| Major | 45–60 | Overrides normal duties |
| Critical | 70–100 | Survival level |
| Shut-off | −100 | Stops it, as long as the positives can't add up to near 100 |

How to apply it:

* **Goals** compete with all goals of the role, so they use this ladder. Fixed reference points: Self preserving gives 55 for imminent danger; Power management gives up to 80 for low energy.
* **Tasks** compete only within the winning goal. What matters is being above 0, and their order.
* **Point and candidate scores** are compared only with each other. Differences matter more than totals.
* A lead of more than 10 always wins. A smaller one can be flipped by randomness.
* **−100 is not a veto.** In imminent danger, Fall back can score −100 (danger) + 100 (odds) + 50 (shield) + 15 (already falling back) = 65, above Self preserving's 55.

The table is loosely based on current values. Existing roles don't follow it strictly.

### 9.5 Common shut-offs

Goals that must not act while recharging or in danger carry `mustRecharge` (`craft.recharging`, −100) and `mustEscape` (`craft.inDanger`, −100). Engage, Basic attack, Skirmish and Detachment: Fire use -130 for both, because Aggression adds to their positives (`DECISIONS.md` D13). Goals that need an enemy carry `noEnemy` (`countZero` of `enemies`, −100). Check each for every new goal; none is automatic.

## 10. Supporting systems

* **Craft values** (authority, caution, aggression, opportunism): 0 to 3, default 1, set per craft.
* **Danger zone:** the large explosion zone of another craft that was fired at in the last `dangerShotSeconds` (45 s), either side, hit or miss, a consumed Reactor Bloom ball included. Self preserving reacts to it with Avoid explosions (D53, D55), which flies to the sample point with the greatest summed distance from the centres of the zones that hold the craft, avoiding points that lead into another zone.
* **Reactor Bloom threat:** another craft's bloom (countdown or ball), shot at lately or not, whose large zone holds the craft or lies on its current path. It gives Self preserving +120 and dominates the escape point scores (100 x) (D56). It is separate from imminent danger and does not trigger `mustEscape`.
* **Imminent danger:** an enemy within the safe distance and own shield at or below the low-shield threshold. A craft without a shield is never in danger by this rule (D6).
* **Markers:** team-only points with a type, area and lifetime. They are how craft coordinate (see Markers below).

### Markers

Roles can place markers on the map. Markers are the main way for craft to communicate, coordinate and affect each other's motivation.

**Visibility and range**

* A craft sees only the markers of its own side. It can respond to them and can evaluate all of them on the map.
* A craft can sense a marker outside its evaluation radius: it identifies the general direction of the marker and projects it onto the border of the radius.
* A marker on craft (Team, Counted dead) has no location: its assignees carry it, and its side knows it at any distance.
* Every other marker has a location and a zone around it, and craft often interact with the zone. Many evaluations count a marker whose zone crosses the evaluation radius, not only one that lies inside it.

**Assignment and permissions**

* A marker can store data, and craft can be assigned to it. The craft that places it decides who is assigned.
* Many markers are self-assigned. Some also assign allies, or enemies (for example to mark them as higher priority targets). Enemies can't see these markers, so they don't interact with them.
* Only an assigned craft can modify a marker's state or data, or clear it. A craft that places a marker without assigning itself can't modify it later.
* A marker has a creator, mostly for the UI. Being the creator gives no permissions.

**Placing and clearing**

* A craft can place one marker per decision, so with one decision per thinking cycle it places at most one marker in that cycle.
* A craft can clear any marker it is assigned to, as many as it needs during a thinking cycle. Clearing is not a decision of its own: it is an action that can run alongside other decisions.

**When to place**

Even a craft that doesn't coordinate its own actions with allies should place markers for its activity, so that allies whose decisions depend on it can take it into account. Placing a marker spends a decision, so doing it during a battle may lower combat performance. Craft should generally place markers when the surroundings are calm and there is nothing better to do, or after the necessary tasks are assigned and being executed.

**Multi-step missions**

A mission that requires a craft to perform a sequence of actions must be implemented through markers:

* Each stage of the mission has its own marker.
* While a stage's marker exists, it must add to the motivation for that stage's action. Either the mission must then beat the other goals, or the marker must reduce the motivation of the other goals.
* In the second case, self-preservation remains in play. If the mission marker doesn't significantly penalise it, the craft can still abort the mission when necessary.

**Supply: Delivery under threat** (D66). Opportunism: how willing it is to start when the ally in need is in enemy weapon reach, and to stay committed to a supply point there while under fire. Caution: how strongly enemy reach counts against a zone point, and how readily "Taking fire" (fired at in the last `takingFireSeconds`) holds back a mission or aborts it. An abort removes the supply markers and flies home. Points are sampled once, within 900u of the ally, and the distance factor favours the closer ones (D70). Allies do not necessarily come to a far zone.

Supply: Delivery also has **Team up** (ordering). Goal: +35 while an ally tagged `generator` is intact and in no Team, at any distance; -100 otherwise; and -50 while the craft is in a Team with a generator that is not destroyed, so it does not start a second one. A Team left without a generator does not count. Task Job assignment: it takes the closest such generator, scores distance x that generator's authority (not capped), and puts a Team marker on it with both assigned (D58). Nothing else reads that marker yet.

**Closing in to charge** (D73). Supply: Handing (Generator) and Supply: Mission (Delivery) each have a task that keeps converter range of an ally that is just out of it. The task's candidate factors score the ally: its distance from the craft's station (steep), its missing charge, its ship cost and Opportunism. The station is the Arrived supply marker, else the own Power draw marker, else the craft. The best score (`craft.closeChargeWorth`) drives the task, and in Handing also adds to the goal. It is 0 while the craft is recharging, in danger, under fire, near an armed enemy, moving or already charging.

**Counted dead** (D83, D89, D90). A craft marks a Damaged or Disabled enemy for 1200 s with the task **Mark dead**, which competes on score and spends a decision. Its side then does not count it among the living enemies the factors read; danger zones still hold it. The mark is carried by the dead craft, which is its only assignee (D91). **The mark ends no task.** A craft attacking it goes on until the task ends as any attack task does, or until it decides on a new target: attack tasks score +30 while the group shoots a dead target, and a marked enemy scores -60 as a target. Attack goals still need a living enemy, so no new order is given when only marked ones are in sight.

**Ceasefire** (D84, D90). A task of Power management: while recharging, a weapon group with an attack task drops it. Only a group with a weapon actually shooting can choose it, and only then does the goal gain +50. Vanguard has its own copy; Artillery has none.

**Home marker of a moving generator** (D85). A Team generator that stands inside a Delivery's Home marker when it sets off is assigned to it, and clears it when Hop closer or Close in to charge takes it outside.

**Detachment fire on the way** (D74). Detachment: Movement holds its own attack task beside the move. It fires only from inside an enemy's weapon range.

Supply: Delivery is an example: markers define a multi-step mission that needs coordination between craft and a sequence of actions.

Supply: Generator's **Supply: Marking** also has: up to -60 near an enemy (full within the maximum weapon range of the closest armed enemy in the radius, 0 at 1.3 times that) and -25 while the craft is under way (D62).

Supply: Generator has one goal for changing position, **Assess Position** (ordering, D65), with two movement tasks. The goal assesses the situation: -20; an armed enemy in the radius +60 up to 1.3 x its longest weapon range, 0 from 1.6 x; +50 when closing in is wanted and nothing holds it. The two never add up, because an enemy within 1.6 x holds closing in.

* **Pull away from enemies** (placeable only with an armed enemy within 1.6 x): steps as far as the craft flies in one thinking cycle, clearing its Power draw marks. Points: out of enemy reach, away from enemies, the path not passing them, away from the map border, slightly toward allies.
* **Hop closer**: moves 400 to 600u toward the target, within 60 degrees of it, clearing the Power draw marks. Points: progress (10u = 1), +20 inside an asteroid field. Held by an enemy threat, a nearby ally low on energy or charging, being under way, recharging or danger.
  * The target is the visible ally group missing the most energy (supply and generator craft left out; at least "smallest ally need"). Without one, and with no enemy in sight, it is the last Arrived supply or Supply delivered marker of a Team partner, at any distance. Inside the radius it starts beyond the smaller of 2000u and 75% of the radius, and stops at the smaller of 1500u and 55%. A marker beyond the radius is only a sensed direction: there is no distance to check, and the craft hops that way while it senses it. Pull away counts only enemies inside the radius.
  * The hop places a self-assigned `closingIn` marker with its decision, the memory between the two distances; the hop that gets close enough removes it.
* Supply: Marking is held (-100) while a hop or a pull away is under way, so the Power draw mark is put down between them.

**Artillery and energy sources** (D82). An energy source is a craft with a `generator` or `supply` tag. Take firing position favours points near an allied one in the radius. Power management has Go recharge at a source: while one stands in a Power draw area or supply zone, the craft keeps 90u from it (Keep distance), and the sampled Go recharge is held.

**Not yet in the code**

New roles must follow the marker rules above. The legacy roles (those already in `decisions.js`) may stay as they are for testing purposes; their implementation differs from these rules for that reason.

* Distant markers are sensed (sets `distantMarkers`, `distantSafeMarkers`, `distantPositionMarkers`, `distantPowerDrawMarkers`: points on the radius border), but no existing role reads them.
* Assigned craft can clear and change markers (actions `clearMarker`, `modifyMarker`), but only the Generator's movement tasks order `clearMarker` (D61, D65), and nothing orders `modifyMarker` yet.
* Supply: Delivery places mission markers as part of movement tasks, without a separate decision.
* Combat: Screening uses a marker's creator to decide which cover zones are the craft's own.

If a new role needs behaviour that is missing from the code, stop and ask (2.4). Don't copy the legacy workaround.

### Craft values

Set per craft, saved in loadout and scenario files and unchanged by a role change. The data is `decisions.craftValues`. How caution, aggression, opportunism and focus shape decisions: 3.4.

| Value | Range | Default |
|---|---|---|
| Authority, Caution, Aggression, Opportunism | 0 to 3 | 1 |
| Focus | 0 to 3 | 0 |
| Responsiveness, Energy independence | 0 to 3 | 1 |
| Thinking cycle (s) | 0.1 to 600 | 15 |
| Decisions per cycle | 1 to 10 | 1 |
| Intelligence | 1 to 200 | 20 |
| Evaluation radius | 100 to 5000 | 1000 |
| Default task deadline (s) | 1 to 3600 | 450 |

A role change applies from the next thinking cycle. Craft switching other craft's roles needs authority at least 0.5 above the target's (`sim/mind/orders.js`); no role does this yet.

## 11. Extending

### 11.1 Overrides

Any number a role reads can be overridden per craft (`craft.config.roleConst`), edited in the lobby.

### 11.2 Role files

* Each role in the repository has two files, named by its role id:
  * role card: `docs/ai/roles/<roleId>.md`, the design in words (`NEW-ROLE.md`);
  * role file: `sts/roles/<roleId>.json`, the `sts-role` document.
* The game loads every role in `sts/roles/` at start, through `sts/js/data/role-files.js`. That script is generated: run `npm run roles` after adding, changing or removing a role file (`npm test` fails while it is out of date). The file name must be `<roleId>.json`.
* Other role files are loaded on the Constructor's Roles tab.
* Format `sts-role` version 1, at most 256 KB, self-contained: role, settings, and its own goals and tasks. Goal and task ids must differ from the game's. Unknown fields are refused. Format: top of `sim/role-library.js`.
* The Constructor's Roles tab copies, loads, edits, saves and downloads them.
* The library is kept in memory, so a role or edit saved on the Roles tab is gone after a reload; to keep it, download it into `sts/roles/` and run `npm run roles`. A loadout or scenario file that holds another version of a role in `sts/roles/` is refused. Loadout, scenario and battle data carry the added roles they use.
* AI fleets don't use added roles, those of `sts/roles/` included. AI fleet building is a placeholder (`DECISIONS.md` D40).
* Some inputs look for task ids. A task standing in for `chargeUp`, `restockChargeUp` or `drawEnergy` needs `countsAs`. `craft.hasTask` must name the file's own task id.

### 11.3 New code

A new input, set, planner or cancel rule needs a `catalogue.js` entry and registered code, then `node tools/role-fuzz.js`. A new file must also be added to `tools/load.js`, `sts/index.html` and `sts/tests.html`.

## 12. Debugging

* **Traces:** `craft.mind.traces` holds every goal and task score with its lines; `craft.mind.ended` holds how tasks ended.
* **In the game:** the Inspector shows goals, tasks, queues, sample points and past decisions. Debug mode adds role switching and cancelling.
* **Headless:** `require('./tools/load.js').load()`.
* **Audit:** `node tools/role-audit.js --role <id>` runs seeded battles and counts leads for `PROCEDURE.md`.

## 13. Limitations

* The Constructor can't edit cancel rules, add single tasks or create new goals and tasks.
* No `role-show` or `role-report` yet. `role-lab` (`ROLE-LAB.md`) scores only the winning goal's tasks.
* Role files can't share goals with the game.
* The validator doesn't warn about goals that win on randomness alone, shut-offs that can be outweighed, or dependence on a kind of ally.
* Behaviour can depend on fleet composition. In a small headless probe, Screening with no ally costly enough to guard rarely placed a task, because the cover marking goal kept winning on randomness.

## Appendix A. Roles

| Id | Name | Goals besides Self preserving and Power management |
|---|---|---|
| `scout` | Scout | scoutMovement, basicAttack, markerPlacement |
| `frontline` | Combat: Basic | engage, withdraw, stayTogether |
| `skirmisher` | Skirmisher | skirmish, stayTogether |
| `combatDetachment` | Combat: Detachment | detachmentMarking, detachmentMovement, detachmentFire |
| `supplyGenerator` | Supply: Generator | supplyGeneratorMarking, supplyGeneratorHanding, assessPosition |
| `supplyDelivery` | Supply: Delivery | supplyMarking, supplyMission, supplyRestock, teamUp |
| `combatScreening` | Combat: Screening | screenMovement, screenMarking, intercept |

| Id | What it is for |
|---|---|
| `scout` | Scouts ahead, marks safe places and attacks at its preferred range. |
| `frontline` | Fights at its preferred range when the odds are good, falls back when they are not. |
| `skirmisher` | Keeps the nearest enemy near the edge of its longest weapon range and takes long shots. |
| `combatDetachment` | Advances as a group from one marked position to the next and fires from there. |
| `supplyGenerator` | Marks a power draw area around itself, charges low allies and moves toward its Team's deliveries or away from enemies. |
| `supplyDelivery` | Flies to allies low on energy, charges them and returns to restock. |
| `combatScreening` | Guards a high value ally and moves to meet enemies before they can hit it. |

## Appendix B. Source files (`sts/js/`)

| File | Holds |
|---|---|
| `data/decisions.js` | Roles, goals, tasks, numbers (edited by hand) |
| `sim/mind/think.js` | Goal and task choice, trace |
| `sim/mind/core.js` | Factor kinds, caps, registries |
| `sim/mind/state.js` | Snapshot, odds |
| `sim/mind/tasks.js` | Queues, starting, ending |
| `sim/mind/plans-*.js` | Planners |
| `sim/mind/inputs-*.js`, `role-*.js` | Inputs and role-specific code |
| `sim/mind/config.js` | Per-craft numbers |
| `sim/mind/catalogue.js`, `validate.js` | Meaning of every name; data checks |
| `sim/actions.js` | Actions |
| `sim/role-library.js`, `role-draft.js`, `ui/constructorRoles.js` | Role files and editor |

Role files are in `sts/roles/`, role cards in `docs/ai/roles/` (11.2).
