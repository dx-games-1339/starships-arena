# Space Tactical Simulator — Game Design Documentation

File: `documentation.md` Document status: Design specification, revision 12 (see the revision log) Platform: Single-page web application Distribution: GitHub Pages Technology stack: TBD

# Revision Log

## Revision 13 (energy, the decision model and the current content; step S49, version 1.1.0)

Sections 1 to 8, 12 and 13 now describe the game as built. Three hulls (Firefly, Raptor, Bastion) replace the Firefly and Mole pair; the weapons and shields are the c1 and c2 sets; craft need energy (8.11, 8.12); behaviour is the decision model of section 7, which replaces targeting settings, movement settings and commands; distance accuracy is the linear curve of 8.5. The entries below are history: where one of them differs from the sections, the sections are right.

## Revision 12 (asteroids and ice, Constructor files, scenarios)

Added 9.9 (asteroid looks), 14 (Constructor file formats) and 15 (scenarios). 9.9 replaces the statements in Revision 10 and 9.4 that ships do not push asteroids. This revision covers only these subjects: other sections still describe orders, the Mole, the old weapons and no energy.

## Revision 11 (economy settled; AI opponent; headless runner, step 15)

**Prices (6.3) now follow one rule: every slot costs 30**, in the hull and in the equipment. Firefly hull 60 (2 slots), Mole hull 120 (4 slots), Small Cannon 30, Small Shield 30, Medium Cannon 60 (2 slots), Medium Shield 90 (3 slots). A fully equipped craft therefore costs 60 a slot and **equipment is exactly half of the cost**: ten Fireflies with a Small Cannon and a Small Shield cost **1,200**, five Moles with four slots of equipment cost **1,200** (the 6.2 targets). The Mole example is a Medium Cannon + a Small Cannon + a Small Shield (240); Medium Cannon + Medium Shield needs 5 slots and does not fit. The old prices (hulls 100 / 200, equipment 20 a slot) are in `docs/balance/prices-spec-6.3.json` (load it on the Game Balance screen to go back).

**AI opponent (1.3, 13 item 7):** a random fleet that fits the budget and a random, coherent set of orders, placed automatically (see `js/sim/ai.js`). **Headless runner:** `tools/balance.js` plays many battles without a screen (`random`, `duel`, `economy`).

## Revision 10 (environments: step 13 readings)

Default #13 is now fixed in data (`rules.environment` in `catalog.js`, `intensity` on gas areas in `maps.js`). A craft is inside an area while its **centre is within the circle** (edge included). Every area it is inside gives one **visibility multiplier** and they **stack by multiplication**: an asteroid field gives **x0.75**; a gas cloud gives **1 - intensity x 0.5** (intensity 0..1 per area, default 1; the shipped clouds use 0.8, 0.5 and 0.7). A multiplier below 1 is cover (less visibility, fewer hits, 8.6). Areas never block movement, targeting or shots. Rocks that a Reactor Bloom removes change the look only: the logical area keeps its multiplier. Looks (visual only): rocks glow (and cool down over 30 s, with a red halo) and play the weapon contact effects when shots pass through them or a small zone explosion reaches them, darken a little per hit, are shoved briefly by the large zone and come back, and **disintegrate** when a bloom removes them; gas clouds are drifting puffs that follow one shared wind (40 degrees, 6 u/s). Ships pushing asteroids and the shield flash on contact with an asteroid are **not** implemented (the step task skips pushing; the flash belongs to it).

## Revision 9 (Reactor Bloom lasts 30 s)

The Reactor Bloom is longer: the **active time is 15 s** (was 8 s) and the **consumption and charge together take another 15 s**, so the explosion comes **30 s** after the reactor hit (was 13.5 s). The visual split is 15 s bloom, 11 s consumption, 4 s charge. Everything else of Revision 8 stands. The blue ray of the shot that started the bloom now **grows** during the active time as in the visual demo (it lengthens, widens and brightens as the bloom intensifies), starting from the size of an ordinary damage ray. A craft that has been removed from the game no longer shows the highlight sweep. Read "13.5 s", "8 s" and "5.5 s" in 8.10.5, 8.10.6, 8.10.9 and the tables as 30 s, 15 s and 15 s.

## Revision 8 (Reactor Bloom: the craft is eliminated when the ball forms)

The 13.5 s of a Reactor Bloom are now two stages for the simulation, not one (8.10.5):

- **Active stage, the first 8 s after the reactor hit.** Unchanged: the spacecraft keeps all its systems (it moves, fires, deflects and is a valid target). The shot that started the bloom leaves a **blue ray** in the hull: it is the ordinary damage ray (the orange one of a Damaged or Disabled hull) along the shot line, in the bloom's colour. The blue marks which shot started the bloom.
- **Elimination, 8 s after the hit.** The reactor consumes the spacecraft. From that tick it is **destroyed**: it stops where it is, drops its destination, its targets and its aims, it no longer fires, its shield is gone, enemies can no longer target it and shots still in flight at it do nothing. It does **not** make an ordinary explosion (no fireball, no wreckage, no Damaged neighbours at this moment). What remains is a ball of light at the place where it stopped (visual only: the hull heats up and dissolves into it over 4 s, then it charges for 1.5 s).
- **Explosion, 13.5 s after the hit** (5.5 s after the elimination). The ball explodes: the Reactor Bloom explosion of 8.10.9, once, with its danger zones, centred where the craft stopped. It is blue, with a flat blue ring and a distortion shock wave, and it leaves no wreckage.

Consequences: the Reactor Bloom countdown to the **explosion** is still 13.5 s; the new parameter is the **active time** of 8 s (`rules.reactorBloom.active`). A craft that another Reactor Bloom explosion removes **before** the 8 s are over is removed and never explodes (as before). A craft that has already been consumed is no longer a craft: the small zone of another explosion does not remove it, and its ball still explodes on time. A craft's loss for the win condition counts from its elimination, not from the explosion. This replaces "keeps all its systems for the whole 13.5 s and is destroyed when the countdown ends" of Revision 2 and 5.

## Revision 7 (danger zone sizes)

The danger zones of 8.10.9 have fixed radii, set by the hull of the spacecraft that explodes: **Firefly small 100 units, large 250 units; Mole small 150 units, large 300 units.** This replaces the radii of Revision 6 (3 and 12 times the craft radius). What the zones do is unchanged. The visual reference still draws its own zones at the old proportions; the game uses these numbers.

## Revision 6 (new visual reference; danger zones)

The visual reference is now `docs/reference/scaling_arena_v12.html`. It replaces `scaling_arena_v11.html` with the authority given in Revision 3: visuals only.

**One change to the simulation, taken from the reference by decision: danger zones (new 8.10.9).**

- Every explosion has a **small** and a **large** danger zone around the exploding spacecraft: 3 and 12 times its craft radius.
- Small zone of an ordinary explosion (Destroyed): every other spacecraft in it becomes Damaged.
- Small zone of a Reactor Bloom explosion: every other spacecraft and every asteroid in it is removed from the game.
- Large zone of **both** kinds: the visibility and aiming time debuffs of 8.10.5.
- This replaces the Reactor Bloom explosion radius of 300 and the rule "the explosion does no damage". An ordinary explosion, which had no effect on its neighbours, now has both zones.

**Adopted from the new reference as visuals only** (no simulation effect): gas clouds with wind, the craft identification rays (one vertical coloured ray per craft), the ring reactions of the shields, the distance-based effect scale, the heating and pushing of asteroids by explosions, and the removal of fog.

**Not adopted:** the Accelerator Critical failure. Spacecraft have no accelerator, and no part of it is to be ported into the game. The Riptide and the beam weapons stay unused. The weapon statistics of the reference stay demo values (Revision 3).

## Revision 5 (behaviour layer; readings fixed while implementing step 10)

Sections 7, 8.2 and 9.2 are implemented as written. Where they were silent, these readings are in force (full list: `PLAN.md`, defaults #18 to #25):

- **Cover (7):** cover points are the asteroid fields of the map (gas clouds are not cover). Take Cover and Highlight Cover use the field nearest to the craft (distance to its edge); followers head for the point half a radius from its centre. A map with no asteroid field has no cover: Take Cover stands idle, Highlight Cover names a random point within 5% of the diagonal around the issuer.
- **Commands (7):** one live command per issuer and kind; allies only; a craft never follows its own command; a command is gone exactly 180 s after it was issued; the commands of an issuer that is later Damaged, Disabled or destroyed stay until they expire; a target command whose target is destroyed is skipped (the next-highest authority is used). Highlight Target names the target of the issuer's first weapon that has one; Highlight Aggression names the closest enemy with a weapon aimed at the issuer, looked up at the issuer's thinking tick.
- **Thinking cycles (7):** each craft's first cycle starts 0.1 to 15 s after the battle begins (random per craft), then every 15 s. A craft in a jump does not think, a Damaged, Disabled or destroyed craft does not think, a burning craft does. When a craft thinks it selects a target for each weapon, then its movement, then its command, in that order. An idle task brakes the craft to a stop.
- **Charge (7):** moves towards the target of its shortest-range weapon and stops at 0.5 x that weapon's preferred range; a craft with no weapon picks a target itself and stops 150 units away.
- **Allow jumps (7, 9.2):** every craft has an on / off option "Allow jumps" in the fleet lobby (default on). When off, the craft always uses Direct Movement, even where a jump would be faster. It is part of the craft's fixed configuration.
- **Time scales (3.6):** the combat screen offers 0.5x, 1x, 2x and 5x; 5x is the top speed.
- **Jump (9.2):** only an intact craft jumps. The craft stops at once, drops its targets and aim, idles for the preparation time and then flies at the jump speed with no acceleration. A shot fired at a jumping craft is a huge miss (no hit roll, it lands 300 to 700 units away); shots already in flight at it become huge misses when the jump starts; so a jumping craft is never hit. A craft that is somehow made Damaged, Disabled or Destroyed mid-jump stops where it is.

## Revision 4 (hit location, outcomes and the Disabled state; readings fixed while implementing step 9)

- **Two-stage hit resolution (new 8.10.8, 8.10.4 to 8.10.6):** a hit that gets past the shield (or hits an unshielded craft) first lands on a **part** of the spacecraft: the hull or the reactor (more parts can be added later). A numeric composition model decides which one: every part owns an interval of a number line whose length is its size, and one roll picks the interval. A weapon may enlarge the interval of a part with an aim multiplier (Medium Cannon: reactor 1.75). Only then is the outcome decided.
- **Reactor hit:** always starts the Reactor Bloom (100%, no roll). **Hull hit:** one roll on the existing impact-ratio table, whose outcomes are now **Damaged, Disabled, Destroyed**. The Reactor Bloom column of the old table was renamed **Disabled**; the numbers did not change.
- **New condition Disabled (8.10.5):** all systems are off: engines, weapons and the shield. Damaged keeps its shield. Condition order: intact < Damaged < Disabled < Reactor Bloom < Destroyed (a craft only ever gets worse).
- **Reactor Bloom takes no system away (8.10.5):** a spacecraft in a bloom countdown keeps its engines, weapons and shield for the first 8 s and is then consumed by its reactor (Revision 8; originally it kept them for the whole 13.5 s). This replaces the earlier "immobilized" rule. A craft that was already Damaged or Disabled keeps the systems it already had off; the bloom gives nothing back.
- **Hits on a craft in bloom (8.10.6):** no outcome, but the hit location is still rolled so that the view can show where it landed (a reactor hit shows the reactor penetration ray).
- **Shield (8.9.8, 8.9.9):** a Disabled craft's shield is offline for good: it takes no hits, draws no roll and does not regenerate, and its state is frozen. A Damaged craft's shield works as before.
- **Hull size (4.2) is not hull integrity:** hull size only says how often the hull is the part that is hit; integrity stays static and only feeds the impact ratio.
- **Reactor Bloom debuffs (8.10.5), reading fixed in step 9:** the explosion applies them once, at the moment it goes off, to every spacecraft that is not destroyed within 300 units, of any faction. The exploding craft is destroyed by the explosion and gets none; nothing nearby changes while the countdown runs. The explosion itself does no damage. (Radius and damage rule replaced by Revision 6, danger zones.) Visibility x1.5 lasts 15 s; aiming time x1.25 lasts 10 s and also stretches the remaining time of aims already in progress once. Debuffs of several explosions stack multiplicatively.
- **When the rolls are made:** the hit roll when the shot is fired; the shield roll, the location roll and the outcome roll when the projectile arrives, in that order and only when needed (with the impact, preferred range and shooter distance of the moment of firing).

## Revision 3 (visual authority of the reference arena)

A reference visual implementation, `docs/reference/scaling_arena_v12.html` (named `scaling_arena_v11.html` until Revision 6), now has higher authority than this document on everything visual. This document still governs the simulation logic. Corrections:

- **Ship models and sizes:** craft are generated cuboid hulls (the reference's "Craft Generation" formulas 1 and 2), drawn at class diameters Corvette 6, Frigate 11.2, Cruiser 20.8, Battleship 38.7, Dreadnought 72 units. Firefly is a Corvette and Mole a Frigate. Map sizes and all simulation numbers in this document are unchanged.
- **Camera and view:** a perspective camera with Tactical, Engagement, Free flight and whole-map views replaces any top-down or orthographic description. Craft are shown with ring beacons and labels instead of level-of-detail markers.
- **Effects:** shields, projectiles, damage, destruction, wreckage, the lens distortion and the Reactor Bloom sequence follow the reference. The Small Cannon is drawn as the reference's small cannon and the Medium Cannon as its Heavy plasma weapon.
- Where the reference's weapon mechanics (hit chances, volleys, speeds) differ from this document, this document wins; the reference supplies only the look.

## Revision 2

**Hull damage model replaced (section 8.10 rewritten).**

- Hull Integrity is a static value. A hit never reduces it.
- Integrity now only decides the chances of the possible outcomes of a hit that gets through the shield. The larger the impact of the weapon compared with the hull's integrity, the more likely the spacecraft is lost outright; weak weapons mostly immobilize it and need follow-up hits.
- Firefly hit by a Small Cannon: 70% Damaged, 20% Reactor Bloom, 10% Destroyed. Firefly hit by a Medium Cannon: 45% Damaged, 30% Reactor Bloom, 25% Destroyed. The Mole's chances follow from the same table (8.10.4).
- Removed: the Disassembled outcome, the impact-ratio bands (1.0 / 1.25 / 1.75), Effective Impact (the ±10% randomization), Remaining Hull Integrity and Cumulative Hull Damage.
- No weapon or hull statistic had to change: the table is anchored at the two Firefly ratios that the existing statistics produce (110 / 100 = 1.10 and 240 / 100 = 2.40). Weapon Impact also drives the shield formulas of section 8.9, so changing it would have moved the shield balance as well.

**Earlier corrections now written into the text:**

- A Damaged spacecraft cannot aim or fire, and is drawn like a destroyed one (8.10.5).
- The Reactor Bloom countdown is 13.5 seconds, following the visual demo's sequence, instead of 5 seconds (8.10.5).

**Earlier corrections still only recorded in `PLAN.md`** (they are not yet written into the text below and take precedence over it):

- Where the visual demo and this document disagree on visual effects, the demo wins. This document still governs the simulation logic.
- Visibility penalties from weapon fire stack per shot: ten Small Cannon shots multiply visibility by 1.2^10, and each stack runs on its own clock (section 8.8.2 describes one penalty per weapon).

Other sections changed in revision 2: 4.2 (note on static integrity), 12 (summary table) and 13 (outstanding decisions).

# 1. Project Overview

## 1.1. Game Concept

Space Tactical Simulator is a turn-free tactical battle game. Players prepare a fleet and then watch it fight.

Each craft is a hull (8 parts of this document call it a spacecraft or ship) with equipment and a **role**. Fleets are bought with a points budget. In battle every craft decides for itself what to do (section 7). Craft need **energy** to fire, to keep shields up and to move the larger hulls (8.11).

## 1.2. Core Gameplay Principles

- Decisions are made before the battle: hulls, equipment, roles, craft values and placement.
- The battle is autonomous. The only exception is **debug mode** (Settings, on by default), which lets a watcher give commands and change roles (3.6).
- Visuals show what the simulation calculated; they never decide it.
- The same seed and the same fleets give the same battle.

## 1.3. Game Mode

The initial implementation supports local multiplayer and AI opponents.

The game must support matches involving multiple players using the same local machine.

Each player independently configures and deploys their fleet.

Online multiplayer is not part of the initial implementation specification.

# 2. Technology Stack

The technology stack has not yet been defined.

Placeholder — To be completed later.

The application must operate as a single-page web application and be hosted through a GitHub repository using GitHub Pages.

The architecture should support:

- Running directly through a browser.
- Static hosting.
- No mandatory backend server.
- Local execution of game simulation logic.
- Separation of simulation logic and visual representation.
- Future expansion of game mechanics and content.

# 3. Application Structure

## 3.1. Main Menu

1. Launch Match.
2. Launch Demo: a ready-made battle on a small map.
3. Play scenario (section 15).
4. Game Balance: download, upload or reset the balance numbers.
5. Constructor: build ships, maps, scenarios and roles (sections 14 and 15).
6. Settings.
7. Glossary (placeholder).
8. 3D Testing Scene (placeholder).

### 3.1.1. Settings

The Settings screen has a Back button, which returns to the Main Menu, and these options. A change applies at once and is remembered in the browser.

- **Debug** (checkbox, on by default). In debug mode the player can affect craft behaviour during a match: give commands and change roles (3.6).

- **Max FPS** (30, 45, 60 or no cap). The frame rate cap of every animated view. Until the player picks one: 45, or 30 on a touch device.
- **Display map grid** (checkbox, off by default). Shows the floor, border, grid and distance labels on the battle map (deployment and combat). When off, there is no floor and combat shows no deployment zones (deployment keeps them, as craft are placed inside). Each border line appears, half transparent, only while a craft is within 100 units of it or the camera is within 250 units of it, camera height included.

## 3.2. Coming Soon Sections

The Glossary and the 3D Testing Scene open placeholder screens that say Coming Soon.

## 3.3. Match Configuration

The player chooses the opponent (**local multiplayer**, two players on one device, or **the computer**), the fleet budget (100 to 5,000 points in steps of 100, default 1,000) and a map.

## 3.4. Fleet Lobby

Each player in turn buys up to 10 craft within the budget, fits equipment into their slots and gives each craft a role and craft values (7.1). Unspent points are not carried over. The lobby warns when a craft lacks something its role needs (a weapon, a converter or a shield). It also has a role editor for each craft's role numbers.

The computer opponent builds its fleet from the same rules. It gives a craft a reactor and a battery when it can pay for them and a weapon, and draws roles for the most expensive craft and about a third of the others; the rest get Combat: Basic. Its authority values run from 1 (cheapest craft) to 3 (most expensive).

## 3.5. Match Deployment

Each player places their fleet inside their deployment zone. In local multiplayer the players do this one after the other. The computer places its own fleet.

## 3.6. Autonomous Combat

The battle runs on a fixed tick of 0.1 s and can be paused or sped up (0.5, 1, 2, 5×). The screen offers an inspector for each craft (its energy, state, actions and the trace of its decisions), a log and optional overlays.

With debug mode on, a watcher can order actions on a craft (move, attack, transfer energy, switch parts, place a marker) and change its role (7.8).

A battle ends when at most one side has a craft that is not destroyed (that side wins; none is a draw), or in a stalemate draw when no surviving craft has both a weapon and working weapon systems. Shots in flight and Reactor Blooms are resolved first. A match that lasts 25 minutes is meant to be a draw. **Only the headless runner applies this limit today; the game screen has none.**

## 3.7. Menu and Game Navigation Flow

The following chart maps the menu and match progression described in this
specification. The Glossary and 3D Testing Scene remain placeholder
screens displaying `Coming Soon`. The chart does not introduce a post-match
results screen because one is not specified elsewhere in this document.

```mermaid
flowchart TD
    MAIN["Main Menu"]

    MAIN -->|Launch Match| CONFIG["Match Configuration"]
    MAIN -->|Launch Demo| DEMO["Demo battle"]
    MAIN -->|Glossary| GLOSSARY["Glossary — Coming Soon"]
    MAIN -->|3D Testing Scene| TEST["3D Testing Scene — Coming Soon"]
    MAIN -->|Settings| PREFS["Settings"]
    PREFS -->|Back| MAIN

    DEMO -->|Back| MAIN
    GLOSSARY -->|Back| MAIN
    TEST -->|Back| MAIN

    CONFIG --> MAP["Select Battlefield"]
    MAP --> OPP["Configure Opponents"]
    OPP --> BUDGET["Set Match Budget"]
    BUDGET --> LOBBY["Fleet Lobby"]

    LOBBY --> HULL["Purchase Spacecraft Hulls"]
    HULL --> EQUIP["Assign Equipment"]
    EQUIP --> SETTINGS["Choose Roles and Craft Values"]
    SETTINGS --> REVIEW["Review Fleet"]
    REVIEW -->|Continue editing| HULL
    REVIEW -->|Launch Match| DEPLOY["Match Deployment"]
    LOBBY -->|Exit| MAIN

    DEPLOY --> PLACE["Current Player Positions Fleet"]
    PLACE --> READY{"Player presses READY?"}
    READY -->|No| PLACE
    READY -->|Yes, players remain| NEXT["Next Local Player Deploys"]
    NEXT --> PLACE
    READY -->|Yes, all players ready| COMBAT["Autonomous Combat"]
    COMBAT --> OBSERVE["Observe Combat and Outcome"]
```

### Navigation notes

- The Main Menu provides the options listed in Section 3.1.
- Launch Match opens Match Configuration, where the battlefield, opponents,
  and budget are configured.
- Completing configuration leads to the Fleet Lobby.
- The Fleet Lobby supports purchasing hulls, assigning equipment,
  configuring spacecraft, reviewing the fleet, exiting to the Main Menu,
  and launching the match.
- Launching the match opens Match Deployment.
- In local multiplayer, players deploy in sequence. Each player presses
  READY before the next player deploys. Combat begins when every player is
  READY.
- Combat is autonomous. Players observe the simulation and its outcome;
  direct spacecraft commands are unavailable during combat, except for the
  controls of debug mode (3.1.1).
- The Glossary and 3D Testing Scene open placeholder screens. Play scenario,
  Game Balance and Constructor are reached from the Main Menu and are not in
  the chart.

# 4. Fleet Construction

## 4.1. General Rules

A hull has exterior and interior slots, a cost, hull integrity, basic visibility, an energy capacity, an upkeep for moving and a movement speed. Hulls generate no energy of their own.

## 4.2. Initial Hull Types

| Statistic | Firefly | Raptor | Bastion |
| --- | --- | --- | --- |
| Cost | 100 | 200 | 600 |
| Exterior / interior slots | 2 / 4 | 4 / 5 | 7 / 8 |
| Hull integrity (static, 8.10.2) | 100 | 200 | 300 |
| Basic visibility | 1,000 | 1,700 | 5,200 |
| Energy capacity | 100 | 130 | 140 |
| Energy per second while moving | 0 | 0.15 | 0.2 |
| Seconds to cross the map diagonal | 300 | 360 | 400 |
| Jump range (share of the diagonal) | 0.2 | 0.3 | 0.4 |
| Jump preparation (s) | 45 | 80 | 120 |
| Hit location sizes: hull / reactor | 200 / 50 | 300 / 50 | 500 / 80 |
| Danger zone radius: small / large | 100 / 250 | 150 / 300 | 200 / 350 |

The Constructor can also define custom hulls for scenarios (sections 14 and 15).

# 5. Equipment System

## 5.1. Equipment Slots

Weapons and the Energy Converter may sit in exterior or interior slots. Shields, reactors and batteries need interior slots. One item is never split between the two. The game places items itself and refuses a set that does not fit.

## 5.2. Weapons

| Statistic | C1 Cannon | C1 Medium Cannon | C1 Large Cannon | C2 Small Cannon | C2 Medium Cannon | C2 Large Cannon |
| --- | --- | --- | --- | --- | --- | --- |
| Slots / cost | 1 / 30 | 1 / 60 | 1 / 50 | 1 / 60 | 1 / 80 | 1 / 120 |
| Impact | 25 | 90 | 110 | 100 | 560 | 1100 |
| Aim time (s, ±25%) | 10 | 10 | 20 | 3 | 20 | 25 |
| Cooldown (s) | 20 | 25 | 50 | 10 | 50 | 90 |
| Preferred / maximum range | 200 / 450 | 150 / 600 | 350 / 700 | 150 / 350 | 350 / 750 | 500 / 900 |
| Preferred target visibility | 2,000 | 3,400 | 3,400 | 3,100 | 8,700 | 10,000 |
| Visibility increase per shot | 20% | 40% | 60% | 20% | 40% | 60% |
| Energy per shot | 16 | 24 | 90 | 70 | 400 | 900 |
| Upkeep per second | 0.05 | 0.05 | 0.05 | 0.1 | 0.2 | 0.2 |

## 5.3. Shields

| Statistic | C1 Shield | C2 Shield |
| --- | --- | --- |
| Slots / cost | 2 / 40 | 5 / 300 |
| Strength | 40 | 250 |
| Integrity | 120 | 600 |
| Upkeep per second | 0.15 | 0.1 |
| Extra per second while recharging | 0.1 | 0.1 |

A craft may carry several shields (8.9.2).

## 5.4. Reactors, Batteries and Devices

| Item | Slots | Cost | Adds capacity | Generates per second |
| --- | --- | --- | --- | --- |
| C1 Reactor | 1 | 20 | 5 | 0.35 |
| C1 Battery | 1 | 20 | 100 | 0 |
| C2 Reactor | 4 | 800 | 0 | 4 |
| C2 Battery | 3 | 40 | 1,200 | 0 |
| Medium Battery Array | 4 | 100 | 1,600 | 0 |

**Energy Converter:** 2 slots, cost 40. It gives this craft's energy to another craft (8.12).

# 6. Economy and Pricing

## 6.1. Player Budget

The default budget is 1,000 points; the match setup can change it (3.3). A fleet holds at most 10 craft.

## 6.2. Pricing

A craft costs its hull plus every installed part. The prices are in the tables of 4.2 and section 5 and can be changed on the Game Balance screen. Whether they are well balanced is an open point (section 13).

# 7. Spacecraft Configuration and Decision Model

## 7.1. Roles and Craft Values

A craft is configured with one **role** and a set of **craft values**. There are no separate targeting, movement or command settings.

| Craft value | Range | Default |
| --- | --- | --- |
| Authority | 0 to 3 | 1 |
| Caution | 0 to 3 | 1 |
| Aggression | 0 to 3 | 1 |
| Opportunism | 0 to 3 | 1 |
| Thinking cycle (s) | 0.1 to 600 | 15 |
| Decisions per cycle | 1 to 10 | 1 |
| Intelligence | 1 to 200 | 20 |
| Evaluation radius | 100 to 5000 | 1000 |
| Default task deadline (s) | 1 to 3600 | 60 |

Not every value is offered on every screen. Every number a role reads can also be changed for one craft in the role editor.

## 7.2. What a Craft Knows

A craft judges the craft and its own side's markers within its **evaluation radius**. Inside that radius it reads their true positions and state; there is no fog of war. Its estimate of the **odds** is its own side's strength against the enemy's, weighted by distance (full weight to 400 units, 0.25 from 1200). The strength of a craft is the square root of (its total cost × an energy share that is 0 at 20% energy or less and 1 at 50% or more). An offline craft has strength 0.

## 7.3. Thinking Cycles

Each craft thinks every *thinking cycle* (default 15 s), starting at a random offset. Disabled, offline and destroyed craft do not think; Damaged and jumping craft do. A task a craft cannot carry out yet stays queued.

In one decision the craft:

1. Scores every **goal** of its role as the sum of its factors plus a random impulse of up to ±5. Only a goal above 0 is eligible.
2. Takes the highest scoring goal and scores its **tasks** the same way. A task must score above 0 on its own factors. A task that finds nothing to act on loses 100 points.
3. Places the best task. If the winning goal has none, the first decision of a cycle does not try another goal. Ties are drawn at random.

A **factor** is one named reason with a value: a fixed number when a condition holds, or a number read from a curve. A factor can be capped at 100. Points to move to, and targets to attack, are chosen by their own factors. With more than one *decision per cycle*, each later decision sees the earlier ones and repeats none.

## 7.4. Tasks, Slots and Queues

Tasks are held per **component**: engines, marker, power and each weapon group. Only the first task of a queue runs. A task either replaces the others of its component or waits behind them. It ends at its deadline (default 60 s), by a cancel rule, or when its actions end.

## 7.5. Actions

Devices act only on **actions**: engines (move; a jump order exists but is always refused), each weapon (shoot, shoot a number of times, until a number of hits, until destroyed, or at a minimum hit chance), each converter (transfer), power (switch parts) and the marker. One action per device; a new one replaces the old and an identical one is kept. A manual command ends the tasks of that component.

## 7.6. Shared Goals

Every role except Idle has these two:

| Goal | Tasks | What the goal weighs |
| --- | --- | --- |
| Self preserving | Retreat from danger; Retreat to recharge; Stand still and recharge | Energy needs recharging; In imminent danger; Nothing to preserve against |
| Power management | Switch off idle parts; Draw energy; Charge up | Energy needs recharging; Parts drain the energy being recharged |

A craft starts **recharging** at 30% energy or less and stops at 65%. It is **in danger** when an enemy is within 700 units and its shield is at 30% or less.

## 7.7. Roles

Seven roles play by themselves, plus **Idle**. **Combat: Advanced** is unfinished and cannot be chosen. The exact numbers are in `sts/js/data/decisions.js` and can be viewed on the Constructor's Roles tab, where a role can also be copied, changed and saved as a new role.

### Scout

Scouts ahead, marks safe places and attacks at its preferred range.

| Goal | Tasks | What the goal weighs |
| --- | --- | --- |
| Scout movement | Move scout; Leave scouted area | Energy high; Needs to recharge; Must escape danger; Staying in a scouted area; Already moving; Scout duty; Attacking currently |
| Basic attack | Keep range; Attack at preferred range | Needs to recharge; Must escape danger; Enemy in range; Own energy; No enemy present |
| Marker placement | Place marker | Energy high; Needs to recharge; Must escape danger; Already moving; Marked location recently; Authority; Enemy in sight, area not safe |

It also has the two shared goals.

### Combat: Basic

Fights at its preferred range when the odds are good, falls back when they are not. Needs: weapon.

| Goal | Tasks | What the goal weighs |
| --- | --- | --- |
| Engage | Engage at preferred range; Take position | Needs to recharge; Must escape danger; Enemy present; No enemy present; Odds of winning; Own shield; Have no shield; Own energy; Falling back now |
| Fall back | Fall back; Engage at preferred range | Needs to recharge; Must escape danger; No enemy present; Odds of winning; Own shield; Have no shield; Low energy; Enemy shooting at us; Already falling back |
| Stay with group | Move with group | Needs to recharge; Must escape danger; No enemy present; Enemy present |

It also has the two shared goals.

### Skirmisher

Keeps enemies near the edge of its shortest weapon range and takes long shots from there. Needs: weapon.

| Goal | Tasks | What the goal weighs |
| --- | --- | --- |
| Skirmish | Hold long range; Long shot at preferred range | Needs to recharge; Must escape danger; Enemy present; No enemy present |
| Stay with group | Move with group | Needs to recharge; Must escape danger; No enemy present; Enemy present |

It also has the two shared goals.

### Combat: Detachment

Advances as a group from one marked position to the next and fires from there. Needs: weapon.

| Goal | Tasks | What the goal weighs |
| --- | --- | --- |
| Detachment: Marking | Place Take position marker (advance); Place Take position marker (standoff) | Energy high; Needs to recharge; Must escape danger; Advance duty; A live Take position marker is nearby |
| Detachment: Movement | Move to Take position marker | Energy high; Needs to recharge; Must escape danger; Movement duty; Already in position |
| Detachment: Fire | Attack at preferred range (Detachment) | Needs to recharge; Must escape danger; Enemy within weapon reach; Own energy; No enemy present; All weapons have targets; An attack order is running |

It also has the two shared goals.

### Supply: Generator

Marks a power draw area around itself and charges low allies with its Energy Converters. Needs: converter.

| Goal | Tasks | What the goal weighs |
| --- | --- | --- |
| Supply: Marking | Power draw mark | Needs to recharge; Must escape danger; No power draw location |
| Supply: Handing | Charge up ally; Enable Converters | Low power ally nearby; Energy high; No power draw marker; Generation high; Generation low |

It also has the two shared goals.

### Supply: Delivery

Marks a supply zone near allies low on energy, flies there, charges them and returns to restock. Needs: converter.

| Goal | Tasks | What the goal weighs |
| --- | --- | --- |
| Supply: Marking | Mark supply zone (500u) | Allies need charging; Supply recently delivered at the cluster; Supply recently delivered close to the cluster; Energy reserve |
| Supply: Mission | Move to supply point; Resupply allies; Return home | No supply marker placed; Supply marker placed; Arrived supply marker placed; Home (Supply mission) marker placed; Energy below 25% (not on the way home) |
| Supply: Restock | Seek Recharging (500u); Charge up | Energy reserve; No energy draw zones |

It also has the two shared goals.

### Combat: Screening

Guards a high value ally from a cover zone and moves to meet enemies before they can hit it. Needs: weapon.

| Goal | Tasks | What the goal weighs |
| --- | --- | --- |
| Screen | Guard position | No cover zone; Cover zone assigned; Enemy detected |
| Mark covered zone | Place Cover marker | Needs to recharge; Must escape danger; High value asset guarding |
| Intercept | Interception marker; Interception course; Attack: interception | Needs to recharge; Must escape danger; Enemies approaching |

It also has the two shared goals.

### Idle

Does nothing by itself; command it in debug mode.

It has no goals. It acts only on commands.

## 7.8. Markers, Role Changes and Authority

**Markers** are points that a team shares. Types in use: Scouted: safe, Power draw, Supply zone, Arrived supply zone, Home (Supply mission), Supply delivered, Cover, Interception, Take position. A marker has a range and a lifetime.

A craft's role can be changed during a battle; it takes over at the craft's next thinking cycle and leaves tasks, energy and markers as they are. The rule for one craft ordering another (same team, issuer online, at least 0.5 more authority, target within its evaluation radius) exists, but **no role gives such orders yet**. The only way to change a role in a game is the debug mode list.

# 8. Combat System

## 8.1. General Combat Principles

Combat is autonomous (section 7); debug mode is the exception (3.6). All results are calculated by the simulation, and the visuals show them: a projectile that hits connects with its target.

## 8.2. Weapon Targeting and Aiming

Each weapon aims and fires on its own, so one craft can fire at several targets. A weapon holds fire while the target is out of its maximum range, beyond an ordered holding distance, below an ordered hit chance, or while the craft has less energy than the shot costs. It does not work while its craft is Damaged, Disabled, offline or jumping, or while it is switched off or being switched.

### Initial Aiming

A new target needs an aiming period: the weapon's aim time (5.2), randomized by ±25%. Going offline loses the aim but keeps the target.

### Consecutive Shots

Once a weapon has aimed at a target:

- Consecutive shots at that target do not require additional aiming.
- The weapon can hold fire after completing its aiming process.
- The weapon must complete its cooldown after firing.

### Changing Targets

Selecting a new target requires a new aiming process.

Each weapon maintains its own targeting and aiming state.

## 8.3. Weapon Cooldown

After firing, a weapon waits for its cooldown (5.2). There is no ammunition, but every shot costs energy.

## 8.4. Weapon Effective Range

Each weapon has a preferred and a maximum range (5.2). It cannot fire beyond the maximum.

## 8.5. Distance-Based Weapon Accuracy

With D the distance, P the preferred range and M the maximum range:

- D ≤ P: Pd = 100%.
- P < D ≤ M: Pd = 100 × (M − D) / (M − P).
- D > M: Pd = 0%.

## 8.6. Visibility-Based Weapon Accuracy

Pv = 100 × MIN(1, V / Vp), where V is the target's visibility and Vp the weapon's preferred target visibility (5.2).

## 8.7. Final Weapon Accuracy

The hit chance is the **lower** of the distance accuracy (8.5) and the visibility accuracy (8.6).

## 8.8. Visibility System

### 8.8.1. Basic Visibility

Each hull has a basic visibility (4.2). Modifiers change it.

### 8.8.2. Visibility Increase from Weapon Fire

Firing a weapon increases the visibility of the firing spacecraft.

The size of the penalty is the weapon's visibility increase (5.2). It holds for 10 seconds and then decays over 20 seconds.

After firing:

1. Every shot adds its own penalty at once.
2. Each penalty holds at full strength for 10 seconds.
3. It then decays over 20 seconds and is gone 30 seconds after its shot.

Penalties stack per shot, not per weapon, and each runs on its own clock.

### 8.8.3. Multiplicative Visibility Stacking

Visibility penalties use multiplicative stacking.

Formula:

V = V0 × PRODUCT(1 + Di)

Where:

- V = Current visibility.
- V0 = Base visibility.
- Di = Individual active visibility debuff, expressed as a decimal.

Two simultaneous 20% debuffs produce:

1,000 × 1.2 × 1.2 = 1,440.

This represents a 44% increase in visibility.

Each active debuff multiplies the spacecraft's visibility independently.

## 8.9. Shield System

### 8.9.1. Shield Characteristics

Shields provide spacecraft with a chance to deflect incoming shots before they damage the hull.

Each shield has:

- Shield Strength.
- Shield Integrity.
- Deflection Degradation.

### 8.9.2. Shield Statistics and Several Shields

The statistics are in 5.3. The switched-on shields of a craft work as **one pool**. With n shields every statistic is multiplied by MAX(0, 1 − 0.2 × (n − 1)): integrity is the reduced sum, strength is the reduced strength of the strongest, and recharge is n times the reduced rate. A shield that is switched off leaves the pool and charge above the new capacity is lost.

### 8.9.3. Shield Deflection Probability

The initial design target is approximately 90% deflection probability when incoming weapon Impact equals Shield Strength, at a relatively safe distance.

Penetration probability is calculated using:

P = 10 + 100 × (I / S - 1) + Degradation Penalty

Where:

- I = Weapon Impact.
- S = Shield Strength.

Degradation penalties:

| Previous Successful Deflections | Penalty |
| --- | --- |
| 0 | 0 |
| 1 | 30 |
| 2 | 60 |
| 3 or more | 90 |

All values are expressed in percentage points.

### 8.9.4. Distance Influence

Shots from close range are harder to deflect. With D the distance and R the weapon's preferred range:

Distance Penalty = 30 × MAX(0, 1 − D / (0.75 × R))

### 8.9.5. Final Shield Penetration Formula

P = MIN(95, MAX(5, 10 + 100 × (I / S − 1) + Degradation Penalty) + Distance Penalty)

I is weapon impact and S shield strength.

### 8.9.6. Shield Penetration Examples

Fresh shield, no distance penalty:

| Weapon | C1 Shield (40) | C2 Shield (250) |
| --- | --- | --- |
| C1 Cannon (25) | 5% | 5% |
| C1 Medium Cannon (90) | 95% | 5% |
| C1 Large Cannon (110) | 95% | 5% |
| C2 Small Cannon (100) | 95% | 5% |
| C2 Medium Cannon (560) | 95% | 95% |
| C2 Large Cannon (1100) | 95% | 95% |

### 8.9.7. Shield Integrity Degradation

Every projectile that reaches a shield reduces its Integrity.

For a successful deflection:

Integrity Loss = Weapon Impact × 0.25 × (Weapon Impact / Shield Strength)

For a penetrating projectile:

Integrity Loss = Weapon Impact × 0.50 × (Weapon Impact / Shield Strength)

Integrity cannot fall below zero.

Larger weapons cause more shield degradation, even when successfully deflected.

### 8.9.8. Shield Depletion

When Integrity reaches zero:

- The shield becomes depleted.
- Further shots cannot be deflected.
- Subsequent projectiles proceed to hit location (8.10.8).

A shield that loses its final Integrity points after successfully deflecting a shot still deflects that particular shot.

It becomes depleted for subsequent shots.

The shield of a Damaged spacecraft keeps working. The shield of a Disabled spacecraft is offline (8.10.5): projectiles that hit a Disabled spacecraft do not meet a shield at all and proceed directly to hit location.

### 8.9.9. Shield Regeneration

Shields can regenerate lost Integrity over time, provided the spacecraft has not received any incoming hits for a specified period.

Regeneration rules:

- Shield regeneration begins after 30 consecutive seconds without receiving a hit.
- Shield Integrity regenerates at 1 unit per second per shield, reduced for several shields (8.9.2). Recharging costs energy (5.3); an offline craft's shield does not work or recharge.
- Regeneration continues until the shield reaches its maximum Shield Integrity.
- Any incoming hit immediately interrupts regeneration and resets the 30-second waiting period.
- Successfully deflected projectiles also count as incoming hits and reset the waiting period.
- Penetrating projectiles reset the waiting period as well.
- A depleted shield can fully regenerate using the same rules.
- A Damaged spacecraft's shield regenerates as usual. The shield of a Disabled spacecraft is offline for good: it does not regenerate and its Integrity and deflection counter stay as they were. A destroyed spacecraft does not regenerate.

Regeneration parameters:

| Parameter | Value |
| --- | --- |
| Time Without Incoming Hits | 30 seconds |
| Regeneration Rate | 1 Integrity / second |
| C1 Shield Maximum Integrity | 120 |
| C2 Shield Maximum Integrity | 600 |
| Regeneration While Under Fire | Disabled |
| Regeneration After Depletion | Enabled |

Regeneration must use the simulation clock rather than visual effects timing.

Important: Shield regeneration restores Shield Integrity only. The successful-deflection degradation counter remains unchanged, so a regenerated shield does not automatically regain its original deflection probability.

## 8.10. Hull Damage and Destruction

### 8.10.1. Hull and Weapon Statistics

Hull integrity is in 4.2 and weapon impact in 5.2.

### 8.10.2. Hull Integrity Is Static

Hull Integrity is a fixed statistic of the hull. It never decreases, whatever happens to the spacecraft. A hit does not subtract damage from it, and nothing in the game repairs it.

Hull Integrity has one purpose: it is compared with the Weapon Impact of a projectile that gets through the shield, to decide how likely each possible outcome is (8.10.4).

The condition of a spacecraft is tracked as a state (intact, Damaged, Disabled, Reactor Bloom countdown, Destroyed) and not as a number of hit points.

### 8.10.3. Impact Ratio

Impact Ratio = Weapon Impact / Hull Integrity

Both values are the nominal statistics. The ±10% Effective Impact randomization of the earlier draft no longer exists. The variation between identical hits comes from the outcome roll described in 8.10.4. The shield formulas of section 8.9 use Weapon Impact as before.

A ratio of 1 means the weapon's impact equals the hull's integrity. The higher the ratio, the more the weapon overpowers the hull.

### 8.10.4. Outcome Chances

When a projectile penetrates the shield, or the spacecraft has no working shield, it first has a **hit location** (8.10.8): the hull or the reactor. This table is used for **hull** hits only. A hit on the hull has exactly one of three outcomes: Damaged, Disabled or Destroyed. (A hit on the reactor needs no table: it always starts the Reactor Bloom, see 8.10.8.)

The chances depend only on the Impact Ratio. The higher the ratio, the more likely the spacecraft is put out of action (Disabled) or destroyed and the less likely it is merely Damaged.

Reference points:

| Impact Ratio | Damaged | Disabled | Destroyed | Source of the point |
| --- | --- | --- | --- | --- |
| 0.00 | 100% | 0% | 0% | Fixed reference point |
| 1.10 | 70% | 20% | 10% | Fixed reference point |
| 2.40 | 45% | 30% | 25% | Fixed reference point |
| 4.00 | 20% | 35% | 45% | Fixed reference point |

Calculation:

- Between two neighbouring reference points, each chance changes in a straight line with the Impact Ratio (linear interpolation).
- Above the last reference point, the chances of the last reference point apply.
- The three chances always add up to 100%.

Chances of a hull hit:

| Hull | Weapon | Impact Ratio | Damaged | Disabled | Destroyed |
| --- | --- | --- | --- | --- | --- |
| Firefly | C1 Cannon | 0.25 | 93.2% | 4.5% | 2.3% |
| Firefly | C1 Medium Cannon | 0.90 | 75.5% | 16.4% | 8.2% |
| Firefly | C1 Large Cannon | 1.10 | 70% | 20% | 10% |
| Firefly | C2 Small Cannon | 1.00 | 72.7% | 18.2% | 9.1% |
| Firefly | C2 Medium Cannon | 5.60 | 20% | 35% | 45% |
| Firefly | C2 Large Cannon | 11.00 | 20% | 35% | 45% |
| Raptor | C1 Cannon | 0.13 | 96.6% | 2.3% | 1.1% |
| Raptor | C1 Medium Cannon | 0.45 | 87.7% | 8.2% | 4.1% |
| Raptor | C1 Large Cannon | 0.55 | 85% | 10% | 5% |
| Raptor | C2 Small Cannon | 0.50 | 86.4% | 9.1% | 4.5% |
| Raptor | C2 Medium Cannon | 2.80 | 38.8% | 31.3% | 30% |
| Raptor | C2 Large Cannon | 5.50 | 20% | 35% | 45% |
| Bastion | C1 Cannon | 0.08 | 97.7% | 1.5% | 0.8% |
| Bastion | C1 Medium Cannon | 0.30 | 91.8% | 5.5% | 2.7% |
| Bastion | C1 Large Cannon | 0.37 | 90% | 6.7% | 3.3% |
| Bastion | C2 Small Cannon | 0.33 | 90.9% | 6.1% | 3% |
| Bastion | C2 Medium Cannon | 1.87 | 55.3% | 25.9% | 18.8% |
| Bastion | C2 Large Cannon | 3.67 | 25.2% | 34% | 40.8% |

The combined chances per penetrating hit (location and outcome together) are in 8.10.8.

If a weapon's Impact or a hull's Integrity is changed, the chances move along the reference points automatically.

Resolution:

- One random number between 0 (included) and 1 (excluded) is drawn for every penetrating projectile that lands on the hull of a spacecraft that is not in a Reactor Bloom countdown.
- If it is below the Damaged chance, the outcome is Damaged.
- Otherwise, if it is below the Damaged chance plus the Disabled chance, the outcome is Disabled.
- Otherwise the outcome is Destroyed.

### 8.10.5. Consequences of a Successful Hit

A spacecraft only ever gets worse: intact, then Damaged, then Disabled, then Reactor Bloom, then Destroyed. An outcome that would leave the spacecraft in the same or a better condition changes nothing.

Damaged

Characteristics:

- The spacecraft is immobilized.
- The spacecraft cannot aim or fire.
- Its shield remains operational: it deflects, wears down and regenerates as before.
- The spacecraft is not destroyed.
- Its Hull Integrity is unchanged.
- The spacecraft is drawn like a destroyed spacecraft.
- The spacecraft remains a valid enemy target.

Disabled

Characteristics:

- All systems of the spacecraft are off: engines, weapons and the shield.
- It is immobilized and cannot aim or fire.
- Its shield is offline for good: it takes no hits, does not deflect and does not regenerate (nothing repairs it). Every projectile that hits a Disabled spacecraft reaches its hit location.
- The spacecraft is not destroyed. Its Hull Integrity is unchanged.
- The spacecraft is drawn like a destroyed spacecraft.
- The spacecraft remains a valid enemy target.

Destroyed

Characteristics:

- The spacecraft is immediately destroyed.
- The spacecraft explodes.
- The explosion has a small and a large danger zone (8.10.9).
- An explosion and fire visual effect is generated.
- The spacecraft is considered destroyed by the simulation.

Reactor Bloom

Characteristics:

- The spacecraft suffers a critical reactor-related event. It is caused only by a hit on the reactor, with 100% probability (8.10.8).
- The spacecraft enters a delayed destruction state.
- A reactor explosion occurs after a predefined period. Nothing can prevent or delay it, except that the small danger zone of another Reactor Bloom explosion removes the spacecraft first, if the reactor has not consumed it yet (8.10.9).
- The explosion has a small and a large danger zone (8.10.9).
- The spacecraft keeps all its systems for the **active time** (15 s): it can move, it can still fire, and its shield stays operational.
- When the active time ends the reactor **consumes** the spacecraft (Revision 8): it is eliminated at that moment. It becomes Destroyed (everything off, it stops, forgets its destination, targets and aims, is no valid target), without an explosion of its own. What is left is a ball of energy that does nothing in the game until it explodes when the countdown ends (the Reactor Bloom explosion, 8.10.9, centred where the craft stopped).
- A spacecraft that was already Damaged or Disabled when the reactor was hit keeps the systems it had: they stay off. The bloom does not repair or restore anything, so such a spacecraft burns immobile and unarmed (and, if it was Disabled, without a shield) until the reactor consumes it.

Reactor Bloom parameters:

| Parameter | Value |
| --- | --- |
| Time Until Explosion | 30 seconds |
| Active Time (until the spacecraft is consumed and eliminated) | 15 seconds |

The last 15 seconds are the ball of energy alone.

What the explosion does to its surroundings is defined in 8.10.9.

### 8.10.6. Repeated Hits

Every projectile that penetrates the shield, or finds no working shield, first rolls its hit location (8.10.8). The rolls are independent and the chances are the same whatever the spacecraft's condition.

- A hit on the **reactor** starts the Reactor Bloom countdown of an intact, Damaged or Disabled spacecraft (a Reactor Bloom is worse than both).
- A hit on the **hull** rolls the outcome table of 8.10.4:
  - An intact spacecraft becomes Damaged or Disabled, or is Destroyed.
  - A Damaged spacecraft rolls again. If the result is Damaged, nothing changes and the shot is effectively wasted. Disabled disables it. Destroyed destroys it.
  - A Disabled spacecraft rolls again. Only Destroyed changes anything.
- A spacecraft in a Reactor Bloom countdown receives no further outcome from hits and the countdown is neither shortened nor extended. Its hit location is still rolled, for the visual effects only. Once it has been consumed (15 s after the hit) it is destroyed and hits do nothing.
- A Damaged or Disabled spacecraft is not more vulnerable than an intact one at the hull stage. A Disabled spacecraft is more exposed overall, because its shield is offline and every hit reaches its hit location.

This means that a weapon that is weak against a hull usually leaves it Damaged and needs several hits before a final blow lands. A strong weapon is likely to finish the spacecraft with a single hit.

Combined chances per penetrating hit on an intact craft without shield (location and outcome together):

| Hull | Weapon | Damaged | Disabled | Destroyed | Reactor Bloom | Average penetrating hits until lost |
| --- | --- | --- | --- | --- | --- | --- |
| Firefly | C1 Cannon | 74.5% | 3.6% | 1.8% | 20% | 4.6 |
| Firefly | C1 Medium Cannon | 60.4% | 13.1% | 6.5% | 20% | 3.8 |
| Firefly | C1 Large Cannon | 56% | 16% | 8% | 20% | 3.6 |
| Firefly | C2 Small Cannon | 58.2% | 14.5% | 7.3% | 20% | 3.7 |
| Firefly | C2 Medium Cannon | 16% | 28% | 36% | 20% | 1.8 |
| Firefly | C2 Large Cannon | 16% | 28% | 36% | 20% | 1.8 |
| Raptor | C1 Cannon | 82.8% | 1.9% | 1% | 14.3% | 6.6 |
| Raptor | C1 Medium Cannon | 75.2% | 7% | 3.5% | 14.3% | 5.6 |
| Raptor | C1 Large Cannon | 72.9% | 8.6% | 4.3% | 14.3% | 5.4 |
| Raptor | C2 Small Cannon | 74% | 7.8% | 3.9% | 14.3% | 5.5 |
| Raptor | C2 Medium Cannon | 33.2% | 26.8% | 25.7% | 14.3% | 2.5 |
| Raptor | C2 Large Cannon | 17.1% | 30% | 38.6% | 14.3% | 1.9 |
| Bastion | C1 Cannon | 84.2% | 1.3% | 0.7% | 13.8% | 6.9 |
| Bastion | C1 Medium Cannon | 79.2% | 4.7% | 2.4% | 13.8% | 6.2 |
| Bastion | C1 Large Cannon | 77.6% | 5.7% | 2.9% | 13.8% | 6.0 |
| Bastion | C2 Small Cannon | 78.4% | 5.2% | 2.6% | 13.8% | 6.1 |
| Bastion | C2 Medium Cannon | 47.6% | 22.3% | 16.2% | 13.8% | 3.3 |
| Bastion | C2 Large Cannon | 21.7% | 29.3% | 35.2% | 13.8% | 2.0 |

"Lost" counts only Destroyed and Reactor Bloom.

### 8.10.7. Enemy Knowledge of Damaged and Disabled Targets

Enemy spacecraft must not automatically know the internal state of opposing spacecraft.

Damaged and Disabled spacecraft remain valid targets.

Enemy spacecraft continue targeting these ships because they cannot reliably determine that the target has already been immobilized.

Consequently:

- Enemy spacecraft may continue aiming at Damaged and Disabled targets.
- Enemy spacecraft may continue firing at Damaged and Disabled targets.
- Additional shots may be wasted on already immobilized spacecraft.
- Spacecraft in a Reactor Bloom countdown may continue receiving incoming fire until the reactor consumes them (15 s after the hit). (During that time a spacecraft in a Reactor Bloom countdown is not immobilized: it keeps all its systems.) After that it is destroyed and is no longer a target.

This behavior is intentional.

### 8.10.8. Hit Location (Craft Composition)

A projectile that penetrates the shield, or finds no working shield, lands on one part of the spacecraft before any outcome is decided. Each spacecraft has a composition: a list of parts, the hull first. The parts of the initial hulls are the hull and the reactor.

Each part has a **size**. Every part owns an interval of a number line: the first interval starts at 0, and each following interval starts where the previous one ends. The length of an interval is the size of its part, multiplied by the weapon's **aim multiplier** for that part (1 if the weapon has none). One random roll between 0 (excluded) and the total length (included) picks the interval, and so the part that was hit. A roll exactly on the boundary between two intervals belongs to the lower part. The chance of a part is the length of its interval divided by the total length.

Properties:

- Adding a part does not change the sizes of the others. It enlarges the total length, so the chance of every earlier part shrinks by the same factor and the new part takes the difference.
- A multiplier raises the chance of one part and lowers the chances of all the others. It scales the interval, not the percentage: a part with 20% and a multiplier of 1.75 goes to 30.43%, not to 35%.
- If all multipliers are 1, the weapon does not matter for the hit location.
- The aim multiplier affects only the hit location. It does not change the chance to hit the spacecraft, the shield stage or the outcome chances.

Example 1 (hull size 200, reactor size 50). The hull owns the interval (0, 200], the reactor owns (200, 250], the total is 250: hull 80%, reactor 20%. A roll of 200 hits the hull, a roll of 200.0001 hits the reactor.

Example 2 (the same spacecraft, a weapon with an aim multiplier of 2.5 on the reactor). The reactor has an effective size of 125: the hull owns (0, 200], the reactor (200, 325], the total is 325: hull 61.54%, reactor 38.46%.

Hit location chances. No weapon in the game has an aim multiplier at present.

| Hull | Hull interval | Reactor interval | Total | Hull chance | Reactor chance |
| --- | --- | --- | --- | --- | --- |
| Firefly | (0, 200] | (200, 250] | 250 | 80% | 20% |
| Raptor | (0, 300] | (300, 350] | 350 | 85.7% | 14.3% |
| Bastion | (0, 500] | (500, 580] | 580 | 86.2% | 13.8% |

Outcome by location:

- **Reactor hit:** always starts the Reactor Bloom, with a probability of 100%. No outcome roll is made, and neither the weapon's impact nor the hull's integrity plays any part: any penetrating hit that lands on the reactor starts the bloom, even from the weakest weapon. If the spacecraft is intact, Damaged or Disabled, the 30 second countdown starts. If it is already in a countdown, nothing changes (8.10.6).
- **Hull hit:** one outcome roll on the table of 8.10.4 (Damaged, Disabled or Destroyed), unless the spacecraft is already in a Reactor Bloom countdown.

The order of the random numbers for one arriving projectile is: shield roll (only if the shield is online and has Integrity left), hit location roll (always, also for a spacecraft in a countdown, so that the view knows where it landed), outcome roll (only for a hull hit on an intact, Damaged or Disabled spacecraft).

### 8.10.9. Danger Zones

A spacecraft explodes in one of two ways: an **ordinary explosion**, when a hull hit destroys it, or a **Reactor Bloom explosion**, when the countdown ends (the spacecraft itself was eliminated 15 s earlier; the explosion is that of its ball of energy, centred where it stopped). Either way the explosion has two danger zones, circles centred on the exploding spacecraft.

| Parameter | Value |
| --- | --- |
| Small / large zone radius, exploding Firefly | 100 / 250 units |
| Small / large zone radius, exploding Raptor | 150 / 300 units |
| Small / large zone radius, exploding Bastion | 200 / 350 units |
| Visibility Increase (large zone) | 50% |
| Visibility Debuff Duration | 15 seconds |
| Weapon Aiming Time Increase (large zone) | 25% |
| Aiming Debuff Duration | 10 seconds |

The radii depend only on the hull of the exploding spacecraft. An object is inside a zone when the distance from the centre of the explosion to the object's centre, minus the object's own radius (for a spacecraft, the radius of its model), is not larger than the zone radius: touching counts. Both zones act once, at the moment of the explosion, on spacecraft of every faction. The large zone includes the small one.

| | Ordinary explosion | Reactor Bloom explosion |
| --- | --- | --- |
| Small zone, spacecraft | Becomes Damaged | Removed from the game |
| Small zone, asteroids | No game effect (they heat up, visual only) | Removed from the game |
| Large zone, spacecraft | Debuffs | Debuffs |
| Large zone, asteroids | No game effect (they are pushed, visual only) | No game effect (they are pushed, visual only) |

**Small zone of an ordinary explosion.** Every other spacecraft in it becomes Damaged (8.10.5), with or without a shield: the shield does not protect against an explosion and loses no Integrity. No roll is made. A spacecraft only ever gets worse, so a Damaged or Disabled spacecraft does not change, and a spacecraft in a Reactor Bloom countdown stays in it with the systems it has.

**Small zone of a Reactor Bloom explosion.** Every other spacecraft in it is removed from the game at once, whatever its condition. It counts as destroyed. It has no explosion of its own, so it has no danger zones and there is no chain reaction; a countdown it was in ends without an explosion. A spacecraft that the reactor has already consumed is destroyed and is not removed again; its ball still explodes when its own countdown ends. It disintegrates visually and then disappears. Every asteroid in the zone is removed for good.

**Large zone.** Every spacecraft in it that is not destroyed gets the debuffs. The visibility increase multiplies with the other visibility modifiers (8.8.3). Aims that are already in progress have their remaining time increased by the same 25% once; aims started during the debuff duration are rolled with the increase. The debuffs of several explosions stack multiplicatively.

**Asteroid fields.** Removing asteroids does not change the logical area of an asteroid field (9.4): its visibility modifiers and its cover stay as they were.

Danger zones also act on a spacecraft that is jumping (the protection of 9.2 is against shots); a jumping spacecraft that becomes Damaged stops where it is.

## 8.11. Energy

Capacity is the hull's capacity plus its batteries and reactors. Generation comes only from reactors. A craft starts full.

Once every second a craft gains its generation and pays its **upkeep**: every switched-on weapon and shield, the hull's moving cost while it has a destination, and the recharge cost of a shield that is recharging. A shot costs its energy at once, and a weapon waits until the craft can pay.

A craft that cannot pay its upkeep goes **offline** for 30 seconds. While offline it does not move, fire, think, transfer energy or use its shield, pays nothing and keeps generating. It keeps its destination and its weapons' targets.

**Switching parts** off (or on) takes 10 seconds. A part being switched does not work. A switched-off part pays no upkeep. No role switches idle parts off, because that task can never score high enough (a kept demo behaviour), so in practice parts are switched off only by a debug command. The one thing a role switches on by itself is a supply craft's converter.

## 8.12. Energy Converter

A converter moves energy from its craft to one other craft: it aims for 20 s, then moves 10 energy per second while the target is within 130 units. Nothing is lost on the way. It keeps **no reserve** for its own craft. It halts when the target is full, or leaves the range after the transfer has started. It does not work while its craft's weapons are off or the craft is offline.

A craft **draws power** by waiting in a marked area where a supply craft can feed it.

# 9. Map Design and Environmental Conditions

## 9.1. General Map Characteristics

All maps represent open space environments.

The battlefield is a two-dimensional flat plane where spacecraft operate using X-Y coordinates.

Maps do not implement line-of-sight mechanics or physical visibility obstruction.

All spacecraft can theoretically detect and target other spacecraft regardless of intervening objects or environmental features, subject to their visibility statistics and weapon accuracy calculations.

The following principles apply:

- There are no line-of-sight restrictions.
- Physical objects do not block weapon targeting.
- Asteroids and debris do not block projectiles.
- Environmental conditions can modify spacecraft statistics, primarily visibility.
- Missed projectiles may visually travel above or below the battlefield plane, but this has no effect on simulation logic.

The visual representation may introduce additional depth to spacecraft, environmental objects, and projectiles, but this depth must not influence movement, targeting, collision resolution, or combat calculations.

## 9.2. Coordinate System and Movement

The battlefield uses a two-dimensional coordinate system.

Each spacecraft has an X-Y position.

Spacecraft movement is calculated using these coordinates.

There is no gameplay-related vertical movement.

The visual representation may introduce additional depth to spacecraft, environmental objects, and projectiles, but this depth must not influence movement, targeting, collision resolution, or combat calculations.

Missed projectiles can visually deviate above or below their intended targets to create more dynamic combat effects.

These deviations are purely visual and do not represent an additional movement dimension.

### Direct Movement

Direct Movement is the standard movement mode. A craft accelerates to its hull's direct speed (map diagonal / crossing time, 4.2) and brakes to stop on its destination. While moving it can aim and fire. A hull with a moving upkeep pays it while it has a destination.

### Jump

Jump is a long-range movement mode. A craft selects a destination point, stops, and remains idle during jump preparation. When preparation finishes, it rapidly travels towards the destination.

During both preparation and jump movement:

- The craft cannot target anything.
- The craft drops any existing target and aiming activity.
- The craft cannot aim or fire.
- Incoming enemy shots against a jumping craft are always considered huge misses.

After reaching its destination, the craft resumes normal operation. A jump can be initiated again after completion without a cooldown, provided the destination is valid and within range.

### Jump Statistics

Jump range and preparation time per hull are in 4.2. A jumping craft flies at 0.5 of the map diagonal per second. No craft can jump at present (see below).

### Choosing a Movement Type

**Jumping is not available in the game.** The rules above are implemented in the simulation (`sim/jump.js`), but no role orders a jump and the jump action is refused. All movement in a battle is Direct Movement.

## 9.3. Environmental Condition Types

The initial game version contains two environmental condition types:

1. Asteroid Fields.
2. Gas Clouds.

Environmental conditions are defined as logical areas using battlefield coordinates.

Each condition occupies a predefined region of the map and applies its associated effects to spacecraft operating within that region.

Environmental effects are calculated by the simulation rather than inferred from visual object collisions.

A spacecraft receives the applicable environmental modifiers based on its current coordinates.

## 9.4. Asteroid Fields

**Implemented in step 13 (revision 10):** visibility x0.75 inside the circle; looks: heat glow, scorch, visual impulse, disintegration when a bloom removes rocks (view only). Since revision 12 ships push rocks as a look only (9.9); the shield flash is not implemented.

Asteroid fields are areas containing clusters of small asteroid objects.

These clusters visually indicate regions where environmental modifiers are active.

Asteroid fields can provide buffs and other tactical advantages, primarily affecting spacecraft visibility.

### Asteroid Field Characteristics

- Asteroid fields are defined by logical coordinate areas.
- Asteroid objects visually represent the affected area.
- Asteroid fields can contain multiple individual objects.
- Individual asteroids can be removed for good by a Reactor Bloom explosion (8.10.9); the logical area is unaffected.
- Asteroid clusters may have different sizes and densities.
- Asteroid fields can provide visibility-related buffs.
- Asteroid fields can provide environmental cover through their visibility modifiers.
- Asteroid fields do not block projectiles.
- Asteroid fields do not obstruct targeting or detection through physical occlusion.

### Vertical Placement

Asteroids can be positioned visually above or below the battlefield plane.

Their visual height does not affect the logical X-Y area occupied by the asteroid field.

Asteroid height is purely visual and must not introduce additional gameplay dimensions.

### Spacecraft Interaction

Spacecraft travelling through asteroid fields interact with nearby asteroid objects visually.

When a spacecraft approaches or passes through an asteroid:

- The asteroid is pushed away from the spacecraft.
- The asteroid receives a visual movement impulse.
- The asteroid can continue drifting after being displaced.

If the spacecraft is equipped with a shield, contact with an asteroid must generate a visual shield flash.

The shield flash is purely visual and does not consume Shield Integrity, affect Shield Strength, or trigger combat damage calculations.

Asteroid displacement must not affect the spacecraft's movement or combat calculations.

## 9.5. Gas Clouds

**Implemented in step 13 (revision 10):** visibility x(1 - intensity x 0.5) inside the circle, stacking with other areas by multiplication; the cloud is drawn as puffs drifting with one shared wind.

Gas clouds are environmental areas that modify spacecraft visibility.

Most maps are expected to contain gas clouds covering either the entire battlefield or selected portions of it.

Gas clouds can have varying intensity.

Their intensity determines the strength of their visibility modification.

### Gas Cloud Characteristics

- Gas clouds are defined by logical coordinate areas.
- Each gas cloud has an intensity value.
- Different areas of a map can have different gas cloud intensities.
- Gas clouds modify the visibility of spacecraft operating within them.
- Gas clouds can cover the entire battlefield or only selected regions.
- Gas clouds are visually represented through environmental effects.

### Visibility Modification

Gas cloud intensity determines the visibility modifier applied to spacecraft.

The exact visibility modification formula and intensity ranges will be defined during environmental balancing.

The visibility modifier must integrate with the existing spacecraft visibility calculation and weapon accuracy formulas.

Gas clouds do not block projectiles or prevent targeting.

Their influence is limited to logical visibility modification and corresponding visual representation.

## 9.6. Environmental Effect Evaluation

**Decided in step 13 (revision 10, default #13):** the evaluation is `sim/environment.js`: the multipliers of all areas containing the craft's centre are passed to `rules.visibility` through the `visibilityMultipliers` hook of `weapons.js`; numbers are data (`rules.environment`).

Environmental effects are evaluated using spacecraft coordinates.

The simulation checks whether a spacecraft is currently located within an environmental condition area.

When a spacecraft enters or exits an affected area, the corresponding environmental modifiers must be updated.

Environmental modifiers must be applied independently of visual object positions and rendering.

The system must support multiple environmental conditions affecting the same spacecraft simultaneously.

The modifiers of overlapping areas multiply.

## 9.7. Background and Visual Environment

All maps use a completely black space background.

The background must be plain black.

There must be:

- No visible stars.
- No planets.
- No distant celestial objects.
- No background nebulae.
- No decorative space scenery.

The visual environment is intentionally minimal.

The primary visual elements are:

- Spacecraft.
- Projectiles.
- Explosions.
- Asteroid fields.
- Gas clouds.
- Combat-related visual effects.

The absence of background scenery ensures that spacecraft and combat effects remain the primary focus of the battlefield.

## 9.8. Simulation and Visual Separation

Map geometry, environmental effects, and visual representations must remain logically separated.

The simulation uses coordinate-defined areas and numerical modifiers to determine environmental effects.

Visual objects only represent these areas and interactions.

For example:

- An asteroid field applies its visibility modifiers through its logical area definition, not through individual asteroid collisions.
- A gas cloud modifies visibility through its coordinate-defined intensity, not through visual particle density.
- An asteroid being pushed by a spacecraft does not modify the asteroid field's logical area.
- A shield flash caused by asteroid contact does not represent actual shield damage.
- Projectile trajectories and combat outcomes remain governed by the combat simulation rather than physical visual collisions.

Visual effects must never independently determine environmental or combat outcomes.

## 9.9. Asteroids and Ice Asteroids (looks)

Every battle draws its asteroid fields with rock and ice asteroids in four size classes (S, M, L, X: 2 to 4, 4 to 7, 7 to 11 and 11 to 16 map units). These are looks only: the rules of an area are those of 9.4, whatever its rocks do.

- A shot passing through a rock heats it, scorches it or both, depending on its size; ice gives off vapour and shards instead.
- An explosion throws nearby rocks outward. A Reactor Bloom explosion also disintegrates the rocks in its small danger zone (8.10.9).
- A ship passing through shoves rocks aside. They drift back, unless the field is set not to return them.

The built-in maps hold up to 2,713 rocks (Asteroid Field); the demo map holds 376. Look settings are `view.asteroids` in the effects section of the Game Balance file. Rock counts are in the map data, not in that file.

A **square field** is drawn square, but its rules use the circle that fits inside it. A **flying field** appears after its delay and moves towards its destination, where it stops, or flies on and off the map. While it moves, the circle it covers gives the same visibility modifier as a fixed field.

# 10\. User Interface Specifications

Placeholder — To be completed later.

The exact user interface specifications have not yet been defined.

# 11\. Future Development

The following areas are intentionally left for future specification:

- Additional spacecraft hull types.
- Additional weapons.
- Additional shield types.
- The Combat: Advanced role.
- Orders between craft.
- Additional environmental conditions.
- Map-specific balancing.
- Economy balancing.
- Detailed visual effects.
- Demo implementation.
- Glossary implementation.
- 3D testing scene implementation.

# 12\. Initial Balancing Parameters Summary

Hulls: 4.2. Equipment: section 5. Shield formulas: 8.9. Outcome chances: 8.10.

| Parameter | Value |
| --- | --- |
| Default budget | 1,000 |
| Maximum fleet size | 10 |
| Shield recharge delay | 30 s |
| Shield recharge rate | 1 per second per shield |
| Reactor Bloom: countdown / active time | 30 s / 15 s |
| Offline time | 30 s |
| Power switch time | 10 s |
| Thinking cycle (default) | 15 s |
| Task deadline (default) | 60 s |
| Evaluation radius (default) | 1,000 |

# 13\. Outstanding Design Decisions

The owner's open questions are listed in `docs/ed/DECISIONS.md`, section C, with what the game does meanwhile. Balance findings and proposals are in `docs/ed/BALANCE-NOTES.md`. Main open points:

1. Balance: most computer against computer matches reach 25 minutes without a winner.
2. The time limit is not built into the game screen.
3. Role-switching orders between craft.
4. Hull outcome chances above an impact ratio of 2.40 rest on a placeholder point at 4.00, which the c2 cannons now reach.
5. Whether Damaged craft should be more vulnerable, whether a bloom can be ended early by a hull hit, and whether enemies react to a bloom.
6. Whether Damaged and Disabled craft should look different from destroyed ones.
7. Exact user interface specification.

# 14\. Constructor File Formats

A Constructor file is JSON with `format: "sts-construct"`, `version: 2`, a `type` and a `name` (at most 60 characters). The screens refuse files over 1 MB. The reader is `js/sim/blueprint.js`: it checks every value and drops keys it does not know. There is no conversion of older loadout or scenario files (only version 1 ship files are still read).

| `type` | Contents |
|---|---|
| `ship`, `object` | `blocks`: 1 to 200 shapes (`shape`: cube, thruster or triangle; centre `x y z`; size `w h l`), optional `color`, and for cubes `overlap`, `light`, `opacity`. +Z is the nose, +Y is up. |
| `map` | `width`, `height` (500 to 20,000), `sides: 2`, two deployment `zones` (centre `x y`, size `w h`), up to 200 `items`. Origin bottom-left; `level` is the height above the map plane. |
| `loadout` | Hull numbers (`slots { exterior, interior }`, `cost`, `integrity`, `visibility`, `crossingTime`, `energyMax`, `moveUpkeep`, `hullSize`, `reactorSize`, `dangerSmall`, `dangerLarge`), size class `cls`, `blocks`, `equipment` (component ids that fit the slots), `config { role }`. |
| `scenario` | A whole `map` file and up to 100 `ships`. |

A role file (`format: "sts-role"`) from the Constructor's Roles tab holds one edited role; `js/sim/mind/validate.js` checks it.

Map item kinds are `field` (asteroids, round or square, with their size, height and ice settings), `gas`, `object` (a single placed asteroid: rock, ice or glow), `flyby` (flying field), `explosion` (Reactor Bloom) and `wave` (force wave). The last three are timed: they start after `delay` seconds.

# 15\. Scenarios

A scenario is a battle set up by hand, on the Constructor's Scenario tab: a map (a default map, the one on the Maps tab, or a file) and ships on two sides. The map is locked on that tab. **Play scenario** (on the tab, or from the main menu with a file) starts the battle at once, without match setup, budget or deployment. `js/sim/scenario.js` turns the file into a battle.

- A ship is a Firefly, Raptor or Bastion, or `custom` with its `loadout` inside the scenario file. Each has `team` (0 = side A, 1 = side B), `x`, `y`, `heading` in degrees, `equipment` and `config { role }`. Equipment left out means a c1 cannon, shield, reactor and battery; a role left out means Scout.
- Each side needs at least one ship. A ship's or loadout's `config` may hold `authority`, `caution`, `aggression` and `opportunism` (each 0 to 3; left out means 1).
- Only roles that are ready can be chosen. At present these are Scout, Combat: Basic, Skirmisher, Combat: Detachment, Combat: Screening, Supply: Generator, Supply: Delivery and Idle (does nothing by itself; command it in debug mode). Combat: Advanced is work in progress and is not being added for now.
- Fields, gas clouds and flying fields change visibility. Reactor Bloom and force wave items are looks only: no damage and no push on ships.
- Placed objects are left out of the battle.

End of document.
