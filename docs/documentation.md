# Space Tactical Simulator — Game Design Documentation

File: `documentation.md` Document status: Design specification, revision 14 Platform: Single-page web application Distribution: GitHub Pages Technology stack: TBD

**Craft behaviour (the AI) is described in its own document, [`docs/ai/AI.md`](ai/AI.md).** That document has the highest authority on behaviour. Section 7 here gives only the general idea.

**Visuals:** `docs/reference/scaling_arena_.html` has higher authority than this document on everything visual, and none on simulation: its weapon statistics, hit rolls, speeds and timings are not the game's.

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
2. Launch Demo: a ready-made battle (the scenario "STEGADONS2", `sts/js/data/demo-scenario.js`). It opens in the Tactical view from a set camera position (`STS.demo.CAMERA`, `sts/js/sim/demo.js`).
3. Play scenario (section 15).
4. Game Balance: edit, download, upload or reset the balance numbers. The screen has a header with the file actions, a list of items by category, and a details panel that edits every value of the selected item (ids and types are fixed). Edits take effect on Apply, which reloads the game. For a weapon, the name stays at the top of the panel with five read-only figures worked out from its values: ipE (impact / (shot energy + charge time × charge energy rate), without upkeep), ipSe (impact / cooldown: per second at preferred range, without aim time), ipSl (impact / slots) ipC (ipSe / cost) and score (ipE × ipSe × ipSl × ipC, from the unrounded figures). A figure with a divisor of 0 shows a dash, and so does score then.
5. Constructor: build ships, maps, scenarios and roles (sections 14 and 15).
6. Settings.
7. Glossary (placeholder).
8. 3D Testing Scene (placeholder).

Launch Match, Glossary and 3D Testing Scene are under construction: they are greyed out and cannot be chosen unless **Options under construction** is checked in Settings.

### 3.1.1. Settings

The Settings screen has a Back button, which returns to the Main Menu, and these options. A change applies at once and is remembered in the browser.

- **Options under construction** (checkbox, off by default). Enables the main menu options Launch Match, Glossary and 3D Testing Scene.

- **Debug** (checkbox, on by default). In debug mode the player can affect craft behaviour during a match: give commands and change roles (3.6).

- **Max FPS** (30, 45, 60 or no cap). The frame rate cap of every animated view. Until the player picks one: 45, or 30 on a touch device.
- **Randomized hull seed** (checkbox, off by default). Each craft in a battle gets a hull model from a random seed instead of the hull's standard one. The seeds come from the battle's seed, so Restart keeps the shapes. Looks only: deployment spacing and blast reach still use the standard model. Ships from loadout files keep their own shape.
- **Smooth edges during effects** (checkbox, on by default). Keeps anti-aliasing while distortion or bloom is drawn, so the picture does not change when an effect ends. Off saves GPU time and memory on slower devices. No effect where the screen itself is drawn without anti-aliasing (high-DPI). Takes effect when a battle or preview is next opened.
- **Display map grid** (checkbox, off by default). Shows the floor, border, grid and distance labels on the battle map (deployment and combat). When off, there is no floor and combat shows no deployment zones (deployment keeps them, as craft are placed inside). Each border line appears, half transparent, only while a craft is within 100 units of it or the camera is within 250 units of it, camera height included.
- **Asteroid edge light** (checkbox, on by default). Lit edges and a weak fill light on rock asteroids (9.9). Takes effect when a battle scene is next opened.
- **Asteroid halos** (checkbox, on by default). A soft glow behind rock asteroids when the camera looks towards their sun (9.9). Takes effect when a battle scene is next opened.
- **Edge light opacity** (0 to 100%, 100% until changed), **Edge fade distance** (200), **Edge fade minimum distance** (50) and **Edge fade minimum opacity** (25%): the asteroid outlines and their fade near the camera (9.9).
- **Halo opacity** (0 to 100%, 35% until changed; 0% draws no halos) and **Halo size** (0.5 to 2 times, 1.1).
- **Ship circle opacity** (0 to 100%, 25% until changed). Every ship has a team-coloured circle lying flat, 22 units under the plane the craft move in (`view.ringDrop`). At 0% it is hidden; the white circle of the chosen ship stays.

**Team colours.** Each team has four colours: main, offset1, offset2 and secondary. Team 1 has the main colour `#4fb8ff`, team 2 `#26d99c`. The other three are derived from the main colour by the same differences in hue, saturation and lightness (limited to 0 to 100%) as `#46b99c`, `#07f88f` and `#15ea54` have from `#26d99c` (`teamShades` in `js/data/catalog.js`). Engine trails: when a match starts, a Supply: Generator or Supply: Delivery craft takes the secondary colour; every other craft takes main (50%), offset1 (25%) or offset2 (25%). The draw uses the battle's seed but not the simulation's random stream, so Restart keeps the colours. A later change of role does not change them.

## 3.2. Coming Soon Sections

The Glossary and the 3D Testing Scene open placeholder screens that say Coming Soon.

## 3.3. Match Configuration

The player chooses the opponent (**local multiplayer**, two players on one device, or **the computer**), the fleet budget (100 to 5,000 points in steps of 100, default 1,000) and a map.

## 3.4. Fleet Lobby

Each player in turn buys up to 10 craft within the budget, fits equipment into their slots and gives each craft a role and craft values (7). Unspent points are not carried over. The lobby warns when a craft lacks something its role needs (a weapon, a converter or a shield). It also has a role editor for each craft's role numbers.

The computer opponent builds its fleet from the same rules. It gives a craft a reactor and a battery when it can pay for them and a weapon, and draws roles for the most expensive craft and about a third of the others; the rest get Combat: Basic. Its authority values run from 1 (cheapest craft) to 3 (most expensive).

## 3.5. Match Deployment

Each player places their fleet inside their deployment zone. In local multiplayer the players do this one after the other. The computer places its own fleet.

## 3.6. Autonomous Combat

The battle runs on a fixed tick of 0.1 s and can be paused or sped up (0.5, 1, 2, 5×). The screen offers an inspector for each craft (its energy, state, actions and the trace of its decisions), a log and optional overlays.

The latest (or chosen past) decision is shown as three short lines: the goal, the task with its weapon group, and the target (or point, marker or parts). The tasks that were not chosen are folded under **not chosen**. Each row of the decision history is one line. A weapon's task queue is headed by its group and weapon, for example `G1 · C1 Small Cannon`. The log has its own tab.

A **fleet roster** over the left side of the map lists every craft of both fleets with its id, hull, condition and small energy and shield bars. Choosing a row chooses the craft, the same as the inspector list or a click on the map; pointing at a row (mouse or keyboard) rings the craft on the map. It starts folded.

On the battle screen only the chosen craft carries its label (name, shield, condition, energy).

**Camera readout.** A thin line in the top right corner of the header shows where the camera is and where it looks: X and Y on the map (scenario file units), H (height above the map), Yaw (0 = map north, positive turns left), Tilt (degrees below the horizon, 90 = straight down), Roll (always 0, the camera never rolls) and the vertical FOV. A click copies it as one line of JSON, with the name of the view. On narrow screens it wraps to two lines.

**Small screens** (up to 700 px wide or 520 px tall). The craft console and the inspector are one sheet with the tabs Vitals, Weapons, Build, Decision and Log, closed until asked for. It takes at most 45% of the battle area from the bottom; on a phone held sideways it stands at the right side with 45% of the width. It lies on the map, which keeps its size. The fleet roster is a drawer that starts closed and shuts when a craft is chosen. The header is shortened.

**Carried craft.** A craft aboard is not drawn. Its carrier reads `Carrying N`, counting every depth. A hangar has a card among the weapon groups and two linked tiles (HGR) in the craft console. Their popup stays open when clicked and holds the order list and the cargo, with what carried carriers hold indented under them. Choosing a craft in the cargo, the roster or the dropdown opens its console, with a path bar back through the carriers. The roster reads `Aboard <carrier>`. In debug mode a craft aboard has a Power button.

**Wrecks.** A click or tap on wreckage chooses that craft: the console shows its hull, statistics and equipment, and a ring marks it. A craft still flying or a marker label wins over a wreck. A right click or long press on a wreck counts as empty space. A craft consumed by its reactor or removed by a bloom leaves nothing to click; the dropdown and the roster still choose it.

With debug mode on, a watcher can order actions on a craft (move, attack, transfer energy, switch parts, place a marker, take craft in, deploy them) and change its role.

A battle ends when at most one side has a surviving craft (that side wins; none is a draw), or in a stalemate draw when no surviving craft has both a weapon and working weapon systems. A craft survives if it is not destroyed and, if it is carried, every carrier around it is on its own side and able to work again (not Damaged, Disabled or destroyed). Shots in flight and Reactor Blooms are resolved first. A match that lasts 25 minutes is meant to be a draw. **Only the headless runner applies this limit today; the game screen has none.**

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
| Speed (units per second, the same on every map) | 16.7 | 13 | 10 |
| Jump range (share of the diagonal) | 0.2 | 0.3 | 0.4 |
| Jump preparation (s) | 45 | 80 | 120 |
| Hit location sizes: hull / reactor | 200 / 50 | 300 / 50 | 500 / 80 |
| Danger zone radius: small / large | 100 / 250 | 150 / 300 | 200 / 350 |

The Constructor can also define custom hulls for scenarios (sections 14 and 15).

# 5. Equipment System

## 5.1. Equipment Slots

Weapons and the Energy Converter may sit in exterior or interior slots. Shields, reactors and batteries need interior slots. None of these is ever split between the two. The one exception is the Hangar (8.13), which always takes 3 exterior and 4 interior slots, with no substitution. The game places items itself and refuses a set that does not fit.

## 5.2. Weapons

**Weapon codes.** The craft console tiles name a weapon by its class, a dash and the capital first letter of its subclass: `C1-S`, `C1-M`, `C1-L`, `C2-S`, `C2-M`, `C2-L`. If a new subclass starts with letters an earlier one (catalog order) already uses, it takes more letters in lower case (a `Siege` subclass would be `C1-Si`). The rule is `STS.rules.weaponCode`, so a new weapon needs no code of its own.

| Statistic | C1 Small Cannon | C1 Medium Cannon | C1 Large Cannon | C2 Small Cannon | C2 Medium Cannon | C2 Large Cannon |
| --- | --- | --- | --- | --- | --- | --- |
| Slots / cost | 1 / 30 | 1 / 60 | 1 / 50 | 1 / 60 | 1 / 80 | 1 / 250 |
| Impact | 25 | 90 | 110 | 100 | 560 | 700 |
| Aim time (s, ±25%) | 10 | 10 | 20 | 3 | 20 | 20 |
| Cooldown (s) | 20 | 25 | 50 | 10 | 50 | 70 |
| Charge time (s) / charge energy | 0 | 0 | 4 / 0 | 0 | 0 | 12 / 10 per s |
| Shot speed, base (min to max), u/s | 200 (150 to 350) | 260 (150 to 350) | 500 (300 to 800) | 200 (150 to 350) | 200 (150 to 350) | 0: at once (laser beam) |
| Preferred / maximum range | 200 / 450 | 150 / 600 | 350 / 700 | 150 / 350 | 350 / 750 | 500 / 1,700 |
| Preferred target visibility | 2,000 | 3,400 | 3,400 | 3,100 | 8,700 | 11,000 |
| Visibility points per shot | 100 | 200 | 350 | 200 | 500 | 3,500 |
| Energy per shot | 16 | 24 | 90 | 70 | 400 | 480 |
| Upkeep per second | 0.05 | 0.05 | 0.05 | 0.1 | 0.2 | 0.2 |

## 5.3. Shields

| Statistic | C1 Shield | C2 Shield |
| --- | --- | --- |
| Slots / cost | 2 / 40 | 5 / 300 |
| Integrity | 120 | 600 |
| Upkeep per second | 0.15 | 0.1 |
| Extra per second while recharging | 0.1 | 0.1 |

A craft may carry several shields (8.9.2).

## 5.4. Reactors, Batteries and Devices

| Item | Slots | Cost | Adds capacity | Generates per second |
| --- | --- | --- | --- | --- |
| C1 Reactor | 1 | 20 | 5 | 0.35 |
| C1 Battery | 1 | 20 | 100 | 0 |
| C2 Reactor | 4 | 800 | 10 | 4 |
| C2 Battery | 3 | 40 | 600 | 0 |

**Energy Converter:** 2 slots, cost 40. It gives this craft's energy to another craft (8.12).

**Hangar:** 3 exterior and 4 interior slots, cost 150. It takes craft in, carries them and lets them out (8.13). A Raptor has room for one, a Bastion for two, a Firefly for none. A hangar starts a battle empty.

# 6. Economy and Pricing

## 6.1. Player Budget

The default budget is 1,000 points; the match setup can change it (3.3). A fleet holds at most 10 craft.

## 6.2. Pricing

A craft costs its hull plus every installed part. The prices are in the tables of 4.2 and section 5 and can be changed on the Game Balance screen.

Each weapon has a projectile look and a **logical shot speed** (`speedBase`, units per second): 200 (C1 Medium Cannon 260, C1 Large Cannon 500; the C2 Large Cannon and the C2 Pulse Laser 0, which means at once: the shot hits in the tick it is fired, after every weapon has had its turn). It alone decides when a shot hits and the simulation applies the result. The **drawn flight** belongs to the projectile: its flight speed, changed so that the shot is on screen 0.6 to 3.5 s but never outside the projectile's minimum and maximum (0 = none). The drawn shot flies one straight line (leading a moving craft) at one speed; shields and hulls never stop, slow or bend it. Shield reactions appear as it crosses the shield; hull contact effects, damage rays and explosions, and the craft's changed look, as it crosses the hull surface; exit effects as it leaves the hull. If the drawn flight is the faster one, the shot leaves the muzzle later, so that the result is there when it touches (the preview knows the result at once and fires without this wait). K override and K max are also the projectile's, and apply to everything it shows.

**Laser beams** (a projectile's core type). No core flies. The whole ray is there when the shot is fired and fades over the beam fade-out time (2.2 s); the travel effects are laid along it, strongest at the muzzle, and dissipate at their own pace. **Travel effects length** ends them short of the ray's end, at that share of the distance to the target (0.5 = halfway, 0 = the whole beam); the ray itself is not shortened. The shield holding ends it on the sphere; a hit that does not overpenetrate ends it at the hull; one that does goes on, and contact and exit play together. A miss ends on the first asteroid on its line, which gets the contact effect and disintegrates; a hit disintegrates or breaks the asteroids on its way as the projectile says and goes on. This is the picture only.

# 7. Spacecraft Configuration and Behaviour

A craft is configured with its hull, equipment, one **role** and a few **craft values** such as authority, caution, aggression, opportunism, focus, responsiveness, energy independence and minimum energy to fire (8.11).

In battle each craft acts on its own. From time to time it weighs what is going on around it and picks what matters most to it, then something to do about that. Its role decides what it cares about, so fleets behave differently depending on the roles chosen. Nothing is fully certain: several considerations add up, with a little chance. Allies coordinate through markers on the map.

How this works is described only in [`docs/ai/AI.md`](ai/AI.md).

# 8. Combat System

## 8.1. General Combat Principles

Combat is autonomous (section 7); debug mode is the exception (3.6). All results are calculated by the simulation, and the visuals show them: a projectile that hits connects with its target.

## 8.2. Weapon Targeting and Aiming

Each weapon aims and fires on its own, so one craft can fire at several targets. A weapon holds fire while the target is out of its maximum range, beyond an ordered holding distance, below an ordered hit chance, or while the craft has less energy than the shot costs (for a weapon with a charge time: the whole charge plus the shot, to start the charge). It does not work while its craft is Damaged, Disabled, offline or jumping, or while it is switched off or being switched.

### Initial Aiming

A new target needs an aiming period: the weapon's aim time (5.2), randomized by ±25%. Going offline loses the aim but keeps the target.

### Charging

A weapon may have a **charge time** and a **charge energy rate** (energy per second). The C1 Large Cannon and the C2 Pulse Laser have a charge time of 4 s and a charge energy rate of 0, so their charge costs nothing and only delays the shot. The C2 Large Cannon has a charge time of 12 s at 10 energy a second, 120 energy for the whole charge. Both are 0 on every other weapon.

- Charging starts when the aim is finished and nothing holds the shot. It needs the energy for the whole charge plus the shot.
- It lasts exactly the charge time, with no random variation.
- Charge energy is used while charging and is never refunded.
- The charge is cancelled if the target is changed or lost, the craft goes offline or starts a jump, the weapon is switched off, the craft's weapons are lost (Damaged, Disabled, destroyed), or the energy runs out.
- When the charge ends, the hold checks run again. If one fails, the charge is lost.
- A lost charge is tried again from the next simulation tick if nothing holds the shot.
- The hit roll, shot energy, visibility gain and cooldown apply when the shot leaves.

The weapon panel shows a charging weapon with the time left and a bar that fills. Its stats show the charge time and charge energy. The combat log records the start and the loss of a charge. For the AI, a charging weapon counts as firing.

### Consecutive Shots

Once a weapon has aimed at a target:

- Consecutive shots at that target do not require additional aiming. A weapon with a charge time charges before every shot.
- The weapon can hold fire after completing its aiming process.
- The weapon must complete its cooldown after firing.

### Changing Targets

Selecting a new target requires a new aiming process. A weapon that is cooling down aims at the new target while the cooldown runs on.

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

Every shot adds a flat number of visibility points to the firing spacecraft when the shot leaves (`visibilityGain` of the weapon, 5.2). The points add up: each shot adds its own fixed number on top of what is there.

| Weapon | C1 Small | C1 Medium | C1 Large | C2 Small | C2 Medium | C2 Large |
| --- | --- | --- | --- | --- | --- | --- |
| Points per shot | 100 | 200 | 350 | 200 | 500 | 3,500 |

The extra points fade in steps while the spacecraft does nothing that increases its visibility:

| Quiet time since the last gain | Extra points left |
| --- | --- |
| under 90 s | all |
| 90 s | 50% |
| 135 s (45 s later) | 25% |
| 155 s (20 s later) | 12.5% |
| 175 s (20 s later) | none: visibility is back to its base value |

Any new gain adds its points to what is left at that moment and starts the schedule again from 90 s. Numbers: `rules.visibilityDecay`.

**Visibility-increasing actions.** Firing a weapon is currently the only one. More will be added later. Every such action must add its points through `STS.sim.addVisibility(world, craft, points)`, which also restarts the quiet time. Multipliers from explosions and environments are not actions of the spacecraft: they add no points and do not restart the quiet time.

### 8.8.3. Visibility Formula

V = (V0 + E) × M1 × M2 × ...

- V = Current visibility.
- V0 = Base visibility.
- E = Extra points left (8.8.2).
- Mi = Each active multiplier (Reactor Bloom explosion, asteroid field, gas cloud).

## 8.9. Shield System

### 8.9.1. Shield Characteristics

Shields provide spacecraft with a chance to deflect incoming shots before they damage the hull.

Each shield has:

- Shield Integrity.

### 8.9.2. Shield Statistics and Several Shields

The statistics are in 5.3. The switched-on shields of a craft work as **one pool**. With n shields every statistic is multiplied by MAX(0, 1 − 0.2 × (n − 1)): integrity is the reduced sum and recharge is n times the reduced rate. A shield that is switched off leaves the pool and charge above the new capacity is lost.

### 8.9.3. Shield Penetration

A shield has one statistic for combat: its **capacity** (also called shield points or Integrity). There is no Shield Strength, no degradation from earlier deflections and no distance influence.

The **safe level** is 70% of the shield's capacity (420 for a 600 shield; `rules.shield.safeFraction`).

- A shot that leaves the shield at or above the safe level is always deflected.
- A shot that starts above the safe level and crosses it: Leftover = Impact − (Integrity − Safe Level), and P = 100 × Leftover / (Safe Level × 3).
- A shot that starts at or below the safe level: P = 100 × Impact / (Integrity × 3).
- Integrity is the value at the moment of the hit, before this shot is subtracted. A chance below 1% counts as 0. P never exceeds 100%.

| 600 shield | Impact | Penetration chance | Capacity after |
| --- | --- | --- | --- |
| 600 | 25 | 0% | 575 |
| 430 | 25 | 1.2% (15 / 1260) | 405 |
| 405 | 90 | 7.4% (90 / 1215) | 315 |

### 8.9.7. Shield Integrity Loss

Every projectile that reaches a shield reduces its Integrity by the weapon's Impact, whether it is deflected or penetrates. Integrity cannot fall below zero.

### 8.9.8. Shield Depletion

When Integrity reaches zero:

- The shield becomes depleted.
- Further shots cannot be deflected.
- Subsequent projectiles proceed to hit location (8.10.8).

A shield that loses its final Integrity points while successfully deflecting a shot still deflects that particular shot.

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
- A Damaged spacecraft's shield regenerates as usual. The shield of a Disabled spacecraft is offline for good: it does not regenerate and its Integrity stays as it was. A destroyed spacecraft does not regenerate.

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

Regeneration restores Shield Integrity, and with it the protection that goes with that level.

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
| Firefly | C1 Small Cannon | 0.25 | 93.2% | 4.5% | 2.3% |
| Firefly | C1 Medium Cannon | 0.90 | 75.5% | 16.4% | 8.2% |
| Firefly | C1 Large Cannon | 1.10 | 70% | 20% | 10% |
| Firefly | C2 Small Cannon | 1.00 | 72.7% | 18.2% | 9.1% |
| Firefly | C2 Medium Cannon | 5.60 | 20% | 35% | 45% |
| Firefly | C2 Large Cannon | 7.00 | 20% | 35% | 45% |
| Raptor | C1 Small Cannon | 0.13 | 96.6% | 2.3% | 1.1% |
| Raptor | C1 Medium Cannon | 0.45 | 87.7% | 8.2% | 4.1% |
| Raptor | C1 Large Cannon | 0.55 | 85% | 10% | 5% |
| Raptor | C2 Small Cannon | 0.50 | 86.4% | 9.1% | 4.5% |
| Raptor | C2 Medium Cannon | 2.80 | 38.8% | 31.3% | 30% |
| Raptor | C2 Large Cannon | 3.50 | 27.8% | 33.4% | 38.8% |
| Bastion | C1 Small Cannon | 0.08 | 97.7% | 1.5% | 0.8% |
| Bastion | C1 Medium Cannon | 0.30 | 91.8% | 5.5% | 2.7% |
| Bastion | C1 Large Cannon | 0.37 | 90% | 6.7% | 3.3% |
| Bastion | C2 Small Cannon | 0.33 | 90.9% | 6.1% | 3% |
| Bastion | C2 Medium Cannon | 1.87 | 55.3% | 25.9% | 18.8% |
| Bastion | C2 Large Cannon | 2.33 | 46.3% | 29.5% | 24.2% |

The combined chances per penetrating hit (location and outcome together) are in 8.10.8.

If a weapon's Impact or a hull's Integrity is changed, the chances move along the reference points automatically.

Resolution:

- One random number between 0 (included) and 1 (excluded) is drawn for every penetrating projectile that lands on the hull of a spacecraft that is not destroyed (also one in a Reactor Bloom countdown, 8.10.6).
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
- A reactor explosion occurs after a predefined period. Nothing can delay it. It is prevented only if the spacecraft is destroyed before the reactor consumes it: by a hull hit (8.10.6), or by the small danger zone of another Reactor Bloom explosion (8.10.9).
- The explosion has a small and a large danger zone (8.10.9).
- The bloom itself takes no system away during the **active time** (25 s): the spacecraft can move and fire, and its shield stays operational, unless a hull hit takes them (8.10.6).
- When the active time ends the reactor **consumes** the spacecraft: it is eliminated at that moment. It becomes Destroyed (everything off, it stops, forgets its destination, targets and aims, is no valid target), without an explosion of its own. What is left is a ball of energy that does nothing in the game until it explodes when the countdown ends (the Reactor Bloom explosion, 8.10.9, centred where the craft stopped).
- A spacecraft that was already Damaged or Disabled when the reactor was hit keeps the systems it had: they stay off. The bloom does not repair or restore anything, so such a spacecraft burns immobile and unarmed (and, if it was Disabled, without a shield) until the reactor consumes it.

Reactor Bloom parameters:

| Parameter | Value |
| --- | --- |
| Time Until Explosion | 40 seconds |
| Active Time (until the spacecraft is consumed and eliminated) | 25 seconds |

The last 15 seconds are the ball of energy alone (11 s of consumption, then 4 s of charge).

These times come from the Game Balance effects settings `bloom.bloomTime` (25 s), `consumeTime` (11 s) and `chargeTime` (4 s), taken as they are: the active time is `bloomTime`, the time until explosion is the sum of the three.

What the explosion does to its surroundings is defined in 8.10.9.

### 8.10.6. Repeated Hits

Every projectile that penetrates the shield, or finds no working shield, first rolls its hit location (8.10.8). The rolls are independent and the chances are the same whatever the spacecraft's condition.

- A hit on the **reactor** starts the Reactor Bloom countdown of an intact, Damaged or Disabled spacecraft (a Reactor Bloom is worse than both).
- A hit on the **hull** rolls the outcome table of 8.10.4:
  - An intact spacecraft becomes Damaged or Disabled, or is Destroyed.
  - A Damaged spacecraft rolls again. If the result is Damaged, nothing changes and the shot is effectively wasted. Disabled disables it. Destroyed destroys it.
  - A Disabled spacecraft rolls again. Only Destroyed changes anything.
- A spacecraft in a Reactor Bloom countdown can still be Damaged or Disabled by a hull hit, on top of the bloom, with the consequences of 8.10.5: it stops and cannot fire, and a Disabled one also loses its shield. It only gets worse. A Destroyed result destroys it as usual, with an ordinary explosion, and the bloom ends with it: there is no bloom explosion. A reactor hit changes nothing. Otherwise the countdown is neither shortened nor extended. Once it has been consumed (25 s after the hit) it is destroyed and hits do nothing.
- A Damaged or Disabled spacecraft is not more vulnerable than an intact one at the hull stage. A Disabled spacecraft is more exposed overall, because its shield is offline and every hit reaches its hit location.

This means that a weapon that is weak against a hull usually leaves it Damaged and needs several hits before a final blow lands. A strong weapon is likely to finish the spacecraft with a single hit.

Combined chances per penetrating hit on an intact craft without shield (location and outcome together):

| Hull | Weapon | Damaged | Disabled | Destroyed | Reactor Bloom | Average penetrating hits until lost |
| --- | --- | --- | --- | --- | --- | --- |
| Firefly | C1 Small Cannon | 74.5% | 3.6% | 1.8% | 20% | 4.6 |
| Firefly | C1 Medium Cannon | 60.4% | 13.1% | 6.5% | 20% | 3.8 |
| Firefly | C1 Large Cannon | 56% | 16% | 8% | 20% | 3.6 |
| Firefly | C2 Small Cannon | 58.2% | 14.5% | 7.3% | 20% | 3.7 |
| Firefly | C2 Medium Cannon | 16% | 28% | 36% | 20% | 1.8 |
| Firefly | C2 Large Cannon | 16% | 28% | 36% | 20% | 1.8 |
| Raptor | C1 Small Cannon | 82.8% | 1.9% | 1% | 14.3% | 6.6 |
| Raptor | C1 Medium Cannon | 75.2% | 7% | 3.5% | 14.3% | 5.6 |
| Raptor | C1 Large Cannon | 72.9% | 8.6% | 4.3% | 14.3% | 5.4 |
| Raptor | C2 Small Cannon | 74% | 7.8% | 3.9% | 14.3% | 5.5 |
| Raptor | C2 Medium Cannon | 33.2% | 26.8% | 25.7% | 14.3% | 2.5 |
| Raptor | C2 Large Cannon | 23.8% | 28.7% | 33.2% | 14.3% | 2.1 |
| Bastion | C1 Small Cannon | 84.2% | 1.3% | 0.7% | 13.8% | 6.9 |
| Bastion | C1 Medium Cannon | 79.2% | 4.7% | 2.4% | 13.8% | 6.2 |
| Bastion | C1 Large Cannon | 77.6% | 5.7% | 2.9% | 13.8% | 6.0 |
| Bastion | C2 Small Cannon | 78.4% | 5.2% | 2.6% | 13.8% | 6.1 |
| Bastion | C2 Medium Cannon | 47.6% | 22.3% | 16.2% | 13.8% | 3.3 |
| Bastion | C2 Large Cannon | 39.9% | 25.4% | 20.9% | 13.8% | 2.9 |

"Lost" counts only Destroyed and Reactor Bloom.

### 8.10.7. Enemy Knowledge of Damaged and Disabled Targets

Enemy spacecraft must not automatically know the internal state of opposing spacecraft.

Damaged and Disabled spacecraft remain valid targets.

Enemy spacecraft continue targeting these ships because they cannot reliably determine that the target has already been immobilized.

Consequently:

- Enemy spacecraft may continue aiming at Damaged and Disabled targets.
- Enemy spacecraft may continue firing at Damaged and Disabled targets.
- Additional shots may be wasted on already immobilized spacecraft.
- Spacecraft in a Reactor Bloom countdown may continue receiving incoming fire until the reactor consumes them (25 s after the hit). (During that time a spacecraft in a Reactor Bloom countdown is not immobilized: it keeps all its systems until a hull hit takes them away.) After that it is destroyed and is no longer a target.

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

- **Reactor hit:** always starts the Reactor Bloom, with a probability of 100%. No outcome roll is made, and neither the weapon's impact nor the hull's integrity plays any part: any penetrating hit that lands on the reactor starts the bloom, even from the weakest weapon. If the spacecraft is intact, Damaged or Disabled, the 40 second countdown starts. If it is already in a countdown, a reactor hit changes nothing (8.10.6).
- **Hull hit:** one outcome roll on the table of 8.10.4 (Damaged, Disabled or Destroyed). This applies in a Reactor Bloom countdown too (8.10.6).

The order of the random numbers for one arriving projectile is: shield roll (only if the shield is online and has Integrity left), hit location roll (always, also for a spacecraft in a countdown, so that the view knows where it landed), outcome roll (only for a hull hit on a spacecraft that is not destroyed).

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
| Small zone, asteroids | No game effect (rock heats up, visual only) | Removed from the game |
| Large zone, spacecraft | Debuffs | Debuffs |
| Large zone, asteroids | No game effect (they are pushed, visual only) | No game effect (they are pushed, visual only) |

**Small zone of an ordinary explosion.** Every other spacecraft in it becomes Damaged (8.10.5), with or without a shield: the shield does not protect against an explosion and loses no Integrity. No roll is made. A spacecraft only ever gets worse, so a Damaged or Disabled spacecraft does not change, and a spacecraft in a Reactor Bloom countdown is Damaged too, and stays in its countdown.

**Small zone of a Reactor Bloom explosion.** Every other spacecraft in it is removed from the game at once, whatever its condition. It counts as destroyed. It has no explosion of its own, so it has no danger zones and there is no chain reaction; a countdown it was in ends without an explosion. A spacecraft that the reactor has already consumed is destroyed and is not removed again; its ball still explodes when its own countdown ends. It disintegrates visually and then disappears. Every asteroid in the zone is removed for good.

**Large zone.** Every spacecraft in it that is not destroyed gets the debuffs. The visibility increase multiplies with the other visibility modifiers (8.8.3). Aims that are already in progress have their remaining time increased by the same 25% once; aims started during the debuff duration are rolled with the increase. The debuffs of several explosions stack multiplicatively.

**Asteroid fields.** Removing asteroids does not change the logical area of an asteroid field (9.4): its visibility modifiers and its cover stay as they were.

Danger zones also act on a spacecraft that is jumping (the protection of 9.2 is against shots); a jumping spacecraft that becomes Damaged stops where it is.

### 8.10.10. Overpenetration

Every hit that gets past the shield is checked: if Weapon Impact / Hull Integrity is greater than 0.12 (`rules.overpenetrationRatio`), the projectile passes through the spacecraft, leaves it on the far side and flies on. At 0.12 or less it stops inside: there is no exit effect or exit mark.

On screen, a projectile that flies on (after overpenetrating, or because it missed) travels at full strength up to the weapon's maximum range from where it was fired, then a further share of that range (the projectile’s Fly-past properties: 10 to 40% by default, 40 to 65% for C3 Artillery; picked at random for each shot) while it fades out entirely. Its trail does not fade with it: each part of the ribbon lasts for the fade time of its ribbon effect (9.9), and only the stretch laid during the fade is weaker, narrowing to a point where the shot ended. A shot that goes through a target beyond the maximum range starts to fade there. This is visual only.

No roll is made. Overpenetration does not change the outcome of the hit (8.10.4), and the projectile cannot hit anything else after it leaves.

## 8.11. Energy

Capacity is the hull's capacity plus its batteries and reactors. Generation comes only from reactors. A craft starts full.

Once every second a craft gains its generation and pays its **upkeep**: every switched-on weapon and shield, the hull's moving cost while it has a destination, and the recharge cost of a shield that is recharging. A hangar has no upkeep; it pays only while it works (8.13). A shot costs its energy at once, and a weapon waits until the craft can pay.

**Ceasefire level.** Each craft has the setting "Minimum energy to fire", a share of its energy capacity (0 to 100%, 13% by default), set with the other craft values (7). A weapon holds a shot that would leave less than that ("Hold: low energy"); it keeps its aim and fires once the energy allows. For a weapon with a charge time, the charge and the shot together must stay above the level for the charge to start. Manual and AI orders are both affected; Energy Converters are not. The player will set the level in the lobby (not built yet).

A craft that cannot pay its upkeep goes **offline** for 30 seconds. While offline it does not move, fire, think, transfer energy or use its shield, pays nothing and keeps generating. It keeps its destination and its weapons' targets.

**Switching parts** off (or on) takes 10 seconds. A part being switched does not work. A switched-off part pays no upkeep. No role switches idle parts off, because that task can never score high enough (a kept demo behaviour), so in practice parts are switched off only by a debug command. The one thing a role switches on by itself is a supply craft's converter.

## 8.12. Energy Converter

A converter moves energy from its craft to one other craft: it aims for 20 s, then moves 10 energy per second while the target is within 130 units. Nothing is lost on the way. It keeps **no reserve** for its own craft. It halts when the target is full, or leaves the range after the transfer has started. A craft acting on its own never picks a target farther than 3 times the range (390 units). It does not work while its craft's weapons are off or the craft is offline.

A craft **draws power** by waiting in a marked area where a supply craft can feed it.

## 8.13. Hangar and Carried Craft

| Statistic | Hangar |
| --- | --- |
| Range | 50 units plus the radius of the craft moved |
| Deployment speed (points per cycle) | 100 |
| Space (hull points) | 1,000 |
| Cycle | 10 s |
| Energy per second while working | 1 |

These are on the Game Balance screen under Civilian devices.

### 8.13.1. Orders

Hangar orders are given by the player in debug mode. No role uses a hangar yet. A hangar runs one order at a time, with an ordered list of craft.

- **Take in** targets craft, of either side. A craft cannot take itself in, and a wreck or a craft consumed by its reactor cannot be taken in.
- **Deploy** targets craft in this hangar and one position on the map, where the whole list is released.

The same order given again adds to the list; points and the running cycle stay. The newest deploy position counts for the whole list. The other order replaces the running one, and every point is lost. The player can reorder and remove entries while the order runs: reordering keeps the points, removing an entry loses its points, and removing the last one ends the order. The order ends by itself when its list is empty.

### 8.13.2. Cycle and Points

- A hangar works, and uses energy, only while a listed craft is in range and can be moved. A new full cycle starts when that becomes so.
- For Take in, range is measured to the craft; for Deploy, to the deploy position. A position outside the hangar's range is accepted and the order waits. A position outside the map is refused.
- At the end of a cycle the hangar hands out its deployment speed along the list: the first valid craft gets what it still needs, and the rest passes to the next.
- A craft is moved when its points reach its hull integrity. With a deployment speed of 700, two Bastions (300 each) and a Firefly (100) all move in one cycle.
- A craft too big for the free space is skipped, wherever it stands in the list, and stays listed.
- A craft out of range is ignored and loses its points. Without energy, switched off or offline, all points are lost; the order stays.
- Each hangar keeps its own points and space. The first hangar to complete a craft gets it; the others drop it from their lists.
- Nothing resists being taken in: enemies and shields have no effect.

A hangar is a switchable part (8.11). It stops as soon as a switch starts.

### 8.13.3. Targets Follow the Carrier

When a craft is taken in, whatever was working on it switches to the carrier and keeps its progress, whatever the teams are: weapons (order, aim time spent, charge, cooldown, the order's limits and counts), Energy Converters (aim and the amount already given), Keep distance orders, and the AI's tasks that target it. Only targeting is passed on: the craft taken in keeps its state, so every marker it carries or that is about it (Team, Counted dead, Cover, Interception) stays with it. Range, hit chance and energy are then measured against the carrier. Nothing switches back on release.

- A carrier cannot target itself: its own orders, weapons and converters on the craft end instead.
- A converter that had already finished its transfer ends as completed and does not follow.
- Shots already in flight at the craft miss.

### 8.13.4. Aboard

- A craft uses space equal to its own hull integrity, whatever it carries.
- A carried craft stops: its orders, tasks, targets, movement, jump and hangar orders end. It does not move or think.
- It keeps its energy, parts, shield, cooldowns, own markers and its own cargo. It still generates energy and pays upkeep, but nothing for moving. It can only switch parts on and off. A damaged craft's shield still recharges; a disabled one's does not.
- It cannot be targeted, is not touched by explosions and does not collide with anything.
- Carriers nest without limit. A carried carrier cannot use its hangar.
- A released craft appears at the deploy position, at rest, with the carrier's heading. Craft on the same spot push apart.

### 8.13.5. Harm to the Carrier

- A **Damaged or Disabled** carrier ends its hangar orders and keeps what it carries locked in for the rest of the battle. The craft inside carry on as before, and a Reactor Bloom inside keeps counting down.
- An **offline** or switched-off carrier keeps the order and loses the points.
- A **destroyed** carrier takes everything inside with it, at any depth. The lost craft count as destroyed and have no explosions of their own.
- A **Reactor Bloom inside** keeps counting down. When the carried craft is consumed (25 s after the hit), the outermost carrier disintegrates into that craft's bloom, with no explosion of its own, and everything inside it is lost. The ball of energy is where the carrier was and explodes with the carried craft's danger zones. Releasing the blooming craft in time saves the carrier. If the carrier and its cargo are due at the same moment, the carrier's own bloom counts; of two craft inside, the first in battle order.

A battle is not decided while a carried bloom or its ball is still to come.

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

A missed projectile looks for something to hit. Each weapon casts its `miss rays` in a cone (`miss spread cone`, half-angle) around the line to where the target will be, drops every ray that touches the target's hull or raised shield, and flies the one crossing the most asteroids and wreckage pieces. When no ray is left, or miss rays is 0, the projectile flies to the simulation's own miss point. A huge miss (jumping target) is not redirected. This is visual only. Each weapon also has a `K override` and a `K max` for the distance scale of its effects (0 = use the global settings). All four are in the Game Balance screen under Weapons.

These deviations are purely visual and do not represent an additional movement dimension.

### Direct Movement

Direct Movement is the standard movement mode. A craft accelerates (1.67 u/s², every hull) to its hull's speed (4.2; map units per second, the same on every map) and brakes to stop on its destination. While moving it can aim and fire. A hull with a moving upkeep pays it while it has a destination.

A craft flies along its heading and turns gradually. Each hull has a **turn time** (default 8 s, every hull): the seconds a 180° turn takes, at a constant turn rate. A craft cannot turn while standing: given a destination, it accelerates forwards and turns at the same time. While it is turning, not yet on a straight line to its destination, it slows (at its normal acceleration) to 50% of its top speed, and further where needed for its turning circle to reach a close destination. A turn that would leave the map slides along the edge.

### Jump

Jump is a long-range movement mode. A craft selects a destination point, stops, and remains idle during jump preparation. When preparation finishes, it rapidly travels towards the destination.

During both preparation and jump movement:

- The craft cannot target anything.
- The craft drops any existing target and aiming activity.
- The craft cannot aim or fire.
- Incoming enemy shots against a jumping craft are always considered huge misses.

After reaching its destination, the craft resumes normal operation. A jump can be initiated again after completion without a cooldown, provided the destination is valid and within range.

### Jump Statistics

Jump range and preparation time per hull are in 4.2. A jumping craft flies at 2,500 units per second. No craft can jump at present (see below).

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

visibility x0.75 inside the circle; looks: heat glow, scorch, visual impulse, disintegration when a bloom removes rocks (view only). Also, ships push rocks as a look only (9.9); the shield flash is not implemented.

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
- An ice asteroid hit by a shot always breaks into fragments by the impact of the weapon (9.9, Ice asteroids hit). It has no contact or exit effect. Visual only; the field's logical area is unaffected.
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

The shield flash is purely visual and does not consume Shield Integrity, or trigger combat damage calculations.

Asteroid displacement must not affect the spacecraft's movement or combat calculations.

## 9.5. Gas Clouds

visibility x(1 - intensity x 0.5) inside the circle, stacking with other areas by multiplication; the cloud is drawn as puffs drifting with one shared wind.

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

The evaluation is `sim/environment.js`: the multipliers of all areas containing the craft's centre are passed to `rules.visibility` through the `visibilityMultipliers` hook of `weapons.js`; numbers are data (`rules.environment`).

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

Smoke looks as in the reference arena: ragged, turning puffs with swirling motion that stay twice their weapon's stated lifetime. Every smoke emitter is scaled by `view.smoke.scale` (1.6: puff sizes and distances), and puffs alone by `view.smoke.puffSize` (1.65). Its settings are `view.smoke` in the effects section of the Game Balance file. It is visual only.

**Tactical info** (UI effects; off): every craft that is not destroyed gets a ray 450 u high, which replaces its identification ray. Above its tip, in small text without a background (75% of the size of the arrows' distance text): hull name and total cost with components, current role, visibility and current energy. Where these blocks would cover each other, the higher one moves up. On a computer (not a touch device), holding Space on the battle screen shows Tactical info until the key is released; the saved setting does not change. Space is left to text fields and to controls reached with Tab.

**Targeting arrows** (UI effects and Settings; on, opacity 0.25): every craft of both sides has an arrow to its destination (blue; green on a resupply mission) with the arrival countdown above and the distance below, and one to the enemy it attacks (red) with the hit chance above and the distance below. With several weapons aimed, only the most expensive one has an arrow. The texts along an arrow have no dark backing. While a Combat: Detachment craft is inspected, all Take position markers of its side are shown.

**Ship circles** (UI effects, on). Switches the team circles off. The circle of the chosen ship stays.

**Status text** (UI effects, on). Thin, half-transparent grey, just under the hull of every craft, chosen or not: `Damaged` or `Disabled`, and `Energy X%` while energy is below 35% of capacity.

**Numbers on the map.** The energy percentage of the status text and the texts along the targeting arrows are renewed once a second of real time.

**Destroyed and consumed craft.** A destroyed craft, and a craft in a Reactor Bloom from its accumulation phase on (the reactor has consumed it), has no circle, label, status text, ring, arrow or candidate score. During the first phase of a bloom it keeps them.

**Status bars (deprecated).** The energy and shield bars under craft on the battlefield have been removed and are not to be used. The label of the chosen craft gives id, shield, condition, jump, energy (percent) and offline.

**Reactor Bloom ray.** When the reactor consumes the craft, the blue damage ray fades out over 3 seconds (`view.bloom.rayFade`) until fully transparent, and is then removed.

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

**Effect scale.** Two scales grow with the camera distance (`view.kappa`). Particle K (2 to 3) sets the size of particles and smoke. Effect K (0.8 to 6) sets how far and fast they travel: shield particles, rock vapour, disintegration dust, pieces and sparks, and wreck embers. A particle takes the K of the moment it appears. The travel (speed, distance, scatter, lift, drift, spread at birth) of muzzle, entry and exit smoke, on craft and rocks, scales with particle K, like its size. Exit spark bursts travel by particle K.

**Pre-launch.** The phase starts `preLead` seconds before the shot (at the charge start if the charge is shorter, at the shot for a weapon without a charge) and lasts `preLead` seconds, so it can run on after the shot. Delays count from its start. An effect that has started plays out; only the loss of the craft ends it. A lost charge stops effects that have not started yet.

**Distortion spheres in flight** (travel effects). Each has an **edge softness** (the outer share of the radius over which the bending fades out; 0 = hard rim). Both sit on the flying shot, placed like its halo (an offset toward the head), bend the picture behind them, and are removed when the shot ends. **Static**: one sphere of a fixed radius; it fades with the shot near maximum range. **Expanding**: a new sphere every spawn interval, growing to its maximum radius while it fades, as the Riptide's charging heat waves do; all move with the shot. The **C3 Artillery** projectile is the Large Cannon projectile with both. No weapon uses it yet.

**Preview asteroid fields** (Fire tab of the projectile constructor). Three fields with the Map tab's field settings, plus **Enabled** (field 1 only at the start: 550 rocks, no ice) and **Distance from target** (field centre, in units from the target towards the shooter; negative is behind the target; 400 at the start). Each view places them from its own target. Shots mark and pierce the rocks as in battle. The settings are kept until the page is reloaded.

**Smoke lighting** (a travel effect, drawn by the smoke shader). Brightens the smoke around a flying shot and nothing else: colour, intensity, radius and flicker. Every standard projectile but the Small Cannon has one, in its halo colour. Launch and travel effects cast no real light on craft or rocks: the flash is the launch halo alone.

**Expanding distortion spheres** can also be a launch, contact or exit effect: a set number of them, one per spawn interval, each where it appeared. **Smoke** has a **fade-in** time and a **placed** motion: the puff appears where free flight would have ended and drifts away from the start.

**Aiming laser** (a pre-launch effect). A thin, half-transparent ray from the muzzle. Lasers on the same target do not add up their opacity: where rays overlap, only the strongest shows. It never stops moving. In the **seek** phase it goes through a number of points: it sets off fast, slows down as it nears a point, and leaves for the next one at once; the points lie off the target, inside the weapon's miss cone (its miss spread, as a half-angle). The seek ends with the ray on the target. The rest of the charge is **aim adjustment**: the ray makes small moves about the target and is on it again at the shot. Its opacity and width stay the same for the whole charge. After the shot it fades out, still moving; a cancelled charge removes it at once. It ends at the target's hull, or well past the target when off it, and passes through shields. It is a look only: it does not change where the shot goes or whether it hits. The Large Cannon projectile (C1 Large Cannon) seeks 5 points for 2.2 s, adjusts for 1.8 s and fades in 0.75 s; its flying halo is red. The preview has its own **Charge time** field, which shows the projectile's pre-launch length until a value is typed; empty it to follow the projectile again.

**Light rays** (pre-launch, launch, contact, exit). Rays laid out in a cone about a direction, each with a glare at its root; they extend, then fade. In the pre-launch phase, a fading time of 0 keeps them until the charge ends.

**Expanding rings** (launch, travel, contact, exit). A shock ring that widens and thins, square to the shot or the surface, or facing the camera. In travel, a ring can repeat by distance flown and move with the shot. No effect of a projectile casts a point light.

**Accumulation ball** (pre-launch). A ball, or the projectile's core, grows from its start size to full size over the charge while its colour goes from cold to hot. A core forms behind the muzzle, and the charge's halos and inflow centre on it.

**Inflow particles** (pre-launch, travel, contact, exit). Particles stream in towards a point and spiral into it. Before launch they run until the charge ends, in travel until the shot ends (moving with it, unless that is off), at a hit for their duration. Before launch, **Speed ramp-up** makes them faster as the phase goes on: the inward speed rises evenly from its set value to that many times it at the end of the phase, for new particles and those already in flight (1 = off). At most 120 particles per effect are made in one frame.

**Lightning arcs** (pre-launch, travel). Bursts of jagged, flickering arcs and thin side tendrils about a centre, with an optional flash. Before launch they sit at the muzzle (or the forming core), reach further and flicker faster as the charge goes on; in travel they ride on the shot and end with it. One view holds at most 84 arcs at once. With reduced motion there are half as many, they change shape at most about three times a second and do not blink off between bursts.

**Heat-wave lens spheres** (pre-launch). Spheres that bend the picture behind them, started at an interval, growing to their full radius as they fade. They follow the charge's centre; when the charge ends, those already started stay where they are and finish. One view holds at most 24 at once (the lens pass draws 40 spheres, blasts first). With reduced motion the distortion is half as strong. When the renderer lowers its quality far enough to switch the lens pass off, they are not seen; without the post-processing scripts a faint shell is drawn instead.

**Limits and quality.** A phase holds at most 16 effects, and every setting has limits. One view holds at most 160 rays, 60 rings, 84 lightning arcs and 24 lens spheres at once; further ones are not drawn. In battle, a slow frame rate lowers the quality: fewer particles, rays, rings, arcs and lens spheres, a lower drawing resolution, and no lens distortion from "low". A single frame over 250 ms is taken for a stall (a tab switch) and ignored; eight in a row lower the quality one level at once.

**Panel and views** (Constructor > Projectiles). The panel has three tabs: Projectile (default: selection, properties and the five phases, one setting per line as in Scaling Arena), Effect (placeholder for Reactor Bloom and destruction explosions) and Fire (firing, outcome, playback, weapon stats). Explanations are tooltips. Each of the four views has a dropdown: 100, 250, 500, 800, 1500, 2000 or 2500 u, over the target's shoulder, or a free camera flown as in the battle.

**Preview defaults and K scaling** (Fire tab). The outcome starts as Entry and exit, with the target shield on. K (effects), K_max (effects), K (particles) and K_max (particles) change the effect scale in the preview only, for every projectile, until reload. K above 0 fixes the scale at every distance. K_max replaces both the projectile's K max and the global maximum (`view.kappa.max`, `maxP`). 0 returns a field to the value in force without it.

**Weapon stats in the preview** (Fire tab). Custom stats (logical speed, range, charge time) are the default; a weapon of the game can be chosen instead. They are kept until reload.

**Preview** (Constructor > Projectiles). The preview always draws at full quality; its four views have smaller particle pools than a battle. A `hole` effect is not seen in it, because the preview's target is never Damaged or Disabled.

**Riptide and Hydra.** Two standard projectiles taken from Scaling Arena: **'Riptide' Accelerator** and **'Hydra' Accelerator**. No weapon uses them by default. A weapon takes one through its **Projectile** setting in Game Balance. Their pre-launch phase lasts 11 s; with a shorter **charge time** it runs on after the shot.

**Managing projectiles** (Constructor > Projectiles). A new projectile starts from a template, a duplicate from the chosen one. Its id is made from its first name and stays when it is renamed. Custom projectiles can be renamed and deleted; a weapon that used a deleted one is drawn as Small Cannon. A standard projectile can be tuned and reset, but not renamed or deleted. The fixed properties (core, light, visual strength, flight speed and limits, K override and K max) are edited there. Changes last until the page is reloaded. Changing a setting never fires the preview.

**Group settings** (Constructor > Projectiles, inside each phase). Hue shift, saturation, brightness, motion speed, frequency, particle and smoke speed, size, opacity and amount for every effect of that phase at once, with a reset. They are laid over the effects’ own values, which stay as they are, and are saved and exported with the projectile. Properties are not affected, damage marks keep their colour and size, and asteroid impacts are drawn without them.

**Export and import.** Export JSON (above the panel tabs, beside Fire) writes `projectiles.json` with every new and changed projectile. Import reads that file, or a Scaling Arena export with phases. It deletes nothing and asks before overwriting a changed projectile. Changes to projectiles are kept in memory only and are gone after a reload.

**Launch effects** are the `halo`, `particles`, `smoke` and `multismoke` effects of the launch phase of the projectile named like the weapon's look (`sts/projectiles/`, or the one changed since the page was loaded). Flashes use effect K for size and offset. Particles use particle K for size, start scatter, sideways scatter, lift and a speed given as u/s × κ; the distance to a target is not scaled. Smoke speed is stored in u/s; smoke puffs take particle K for their size and travel, the target distance included. The multi-emitter lays all its puffs along rays in a cone at once and then lets them drift.

**Travel effects** are the `halo` and `ribbon` effects of the travel phase of the same projectile. A halo rides on the shot: size and offset use effect K, its opacity follows the shot's fade, and it can start late, pulse or mix in the shooter's colour. A ribbon starts `tail` × effect K behind the nose; its width uses effect K, each part lasts for the fade time, and it is never longer than the maximum length in view widths. A projectile can hold several of each. `particles` and `smoke` in the travel phase are left behind the shot: `rate` a second from the start delay, at the place of the nose, until the shot ends. The core and the light of the shot are fixed properties of the same projectile.

**Contact and exit effects** are the `halo`, `particles`, `smoke` and `multismoke` effects of those phases of the same projectile. Contact plays where a shot enters a hull or a rock, exit where it leaves. A `normal` direction and a halo's offset lie along the surface normal. Particle and smoke distances are multiplied by K. A halo with `capRef` shrinks with the heat spot to fit the hull face, and is half size on a rock. Exit smoke comes from the exit hole and rides on the craft; it follows only hits that leave marks, and pauses while the craft is hidden or in a Reactor Bloom. Rock exit holes take the size and colour of the first exit `smoke`. 

**Lasting effects** come from the same projectile. The entry surface reads the contact phase and the exit surface the exit phase. On each, the first `heat` effect gives the scorch size, heat spot size, fading time and colour; a phase without one leaves no scorch on a hull (rocks are still marked, with the standard values). The first `hole` effect gives the size and delay of the damage ray. The flash on a small or medium rock takes the size and light of the first contact `halo`.

**The hull's own effect** is the damage ray, and nothing else: orange, or blue for a Reactor Bloom. A hit on a craft left Damaged or Disabled always has it, at the standard size when the projectile has no `hole` effect. Ray hits from an explosion or a bloom are the damage ray alone. Every other contact effect on a hull comes from the projectile that hit it.

**A weapon's look** is the id of a projectile, custom ones included (Game Balance, Weapons). An id that does not exist is drawn as Small Cannon. Game Balance holds no look values. An older balance file that has them (`projectiles.view`) is refused (`DECISIONS.md` M6).

**Max smokes per body.** A Settings option (default 2, 0 = no limit) caps the smoke emitters of one craft, or of all rocks of one asteroid field. Each muzzle, entry and exit smoke effect counts as one. A new emitter replaces the oldest, whose puffs fade out within 0.4 s. Explosion fire and sparks grow with effect K through the blast radius; thrown wreck pieces fly a fixed distance.

Every battle draws its asteroid fields with rock and ice asteroids in four size classes (S, M, L, X: 2 to 4, 4 to 7, 7 to 11 and 11 to 16 map units). These are looks only: the rules of an area are those of 9.4, whatever its rocks do.

The rocks have their own sun and ambient light (`view.asteroids.light`), apart from the light on ships. The ambient strength (`ambInt`, 0.6) is what a face turned away from the sun gets: it keeps such rocks visible on the plain black background, with the map grid off.

**Rocks seen from the unlit side.** Two looks help here, each with its own Settings option (3.1.1). Ice asteroids have neither, as they glow already.

- **Edge light** (`view.asteroids.rim`, `fill`): a line along the edges of a rock, brighter on the outline than inside it, only when the camera looks towards the rocks' sun. A weak fill light from opposite the sun tells the dark faces apart; it also slightly lifts some faces seen from the sunlit side.
- **Edge fade**: at the fade distance from the camera and beyond, the edge line has the edge light opacity. Closer, it falls in a straight line to the minimum opacity at the minimum distance, and stays there. The minimum never exceeds the edge light opacity. The fill light does not fade.
- **Halo** (`view.asteroids.halo`): a soft glow just behind the rock, which hides its middle, under the same viewing condition. It moves and disappears with its rock. A hazy look in dense fields is accepted.

- A shot passing through a rock heats it, scorches it or both, depending on its size; ice gives off vapour and shards instead.
- An explosion throws nearby rocks outward. A Reactor Bloom explosion also disintegrates the rocks in its small danger zone (8.10.9).
- A ship passing through shoves rocks aside. They drift back, unless the field is set not to return them.

The built-in maps hold up to 2,713 rocks (Asteroid Field). Look settings are `view.asteroids` in the effects section of the Game Balance file. Rock counts are in the map data, not in that file.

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
- Craft switching other craft's roles.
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
| Reactor Bloom: countdown / active time | 40 s / 25 s |
| Offline time | 30 s |
| Power switch time | 10 s |

# 13\. Outstanding Design Decisions

The owner's open questions are listed in `docs/ed/DECISIONS.md`, section C, with what the game does meanwhile. Balance findings and proposals are in `docs/ed/BALANCE-NOTES.md`. Main open points:

1. Balance: most computer against computer matches reach 25 minutes without a winner.
2. The time limit is not built into the game screen.
3. Craft switching other craft's roles.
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
| `loadout` | Hull numbers (`slots { exterior, interior }`, `cost`, `integrity`, `visibility`, `speed`, `energyMax`, `moveUpkeep`, `hullSize`, `reactorSize`, `dangerSmall`, `dangerLarge`), size class `cls`, `blocks`, `equipment` (component ids that fit the slots), `config { role }`. |
| `scenario` | A whole `map` file and up to 100 `ships`. |

A role file (`format: "sts-role"`) from the Constructor's Roles tab holds one edited role; `js/sim/mind/validate.js` checks it. The role files in `sts/roles/` are loaded when the game starts and appear in every role list.

Map item kinds are `field` (asteroids, round or square, with their size, height and ice settings), `gas`, `object` (a single placed asteroid: rock, ice or glow), `flyby` (flying field), `explosion` (Reactor Bloom) and `wave` (force wave). The last three are timed: they start after `delay` seconds.

# 15\. Scenarios

A scenario is a battle set up by hand, on the Constructor's Scenario tab: a map (a default map, a blank one, or a file) and ships on two sides. There is no separate Maps tab: a switch at the top of the right panel chooses **Scenario settings** (name, ships) or **Map settings** (map name, size, objects, timed effects, map files). Only what the shown settings are about can be moved. A new or loaded map keeps the ships, moved inside its borders if needed. **Ctrl/Cmd+C** copies the selected ship and **Ctrl/Cmd+V** pastes a duplicate (hull, side, heading, equipment, role and constants) beside it. Equipment, here and on the Ship loadout tab, is shown with the tiles of the craft console: pressing an installed tile removes it, pressing a tile on the plate adds it. **Play scenario** (on the tab, or from the main menu with a file) starts the battle at once, without match setup, budget or deployment. `js/sim/scenario.js` turns the file into a battle.

- A ship is a Firefly, Raptor or Bastion, or `custom` with its `loadout` inside the scenario file. Each has `team` (0 = side A, 1 = side B), `x`, `y`, `heading` in degrees, `equipment` and `config { role }`. Equipment left out means a c1 cannon, shield, reactor and battery; a role left out means Scout.
- Each side needs at least one ship. A ship's or loadout's `config` may hold `authority`, `caution`, `aggression`, `opportunism`, `focus`, `responsiveness` and `energyIndependence` (each 0 to 3; left out, `focus` means 0 and the others mean 1).
- Only roles that are ready can be chosen. At present these are Scout, Combat: Basic, Skirmisher, Combat: Detachment, Combat: Screening, Supply: Generator, Supply: Delivery and Idle (does nothing by itself; command it in debug mode). Combat: Advanced is work in progress and is not being added for now.
- Fields, gas clouds and flying fields change visibility. Reactor Bloom and force wave items are looks only: no damage and no push on ships.
- Placed objects are left out of the battle.

End of document.

### Shots, fragments and the Force Wave (looks)

What a shot does to a **rock** asteroid it flies into is a setting of its projectile (Constructor > Projectiles > Projectile > Rock asteroid impact):

- **None:** the shot passes through; the asteroid does not react.
- **Contact and exit:** the projectile's contact and exit effects. Every projectile but C3 Artillery, C2 Large Cannon, C2 Pulse Laser and C2 Laser Blue.
- **Disintegrate (C2 Large Cannon, C2 Pulse Laser, C2 Laser Blue):** the shot disintegrates the rock.
- **Disintegrate:** the asteroid (of any size) disintegrates and fades out, with no contact or exit effects.
- **Fragmentation (C3 Artillery):** the shot's contact effect plays (not the exit), and the asteroid is replaced by 3 to 8 fragments of random size, together 150% of its volume. Most fly within the main stream angle (3°) of the flight line towards the target; each has a 30% chance, and one always, to fly at up to the aberrant angle (24°). The push is the fragment force (133) ± the force randomization (32%), times a second per-fragment random factor (± 80%). Fragments then drift, slowing evenly, and stop 45 s after the hit. They are white-hot for 3.5 s, then glow as dimming embers until 45 s. Trails are most transparent at the end nearest the hit. Halos are more transparent where fragments bunch up.

**Ice asteroids hit** (every projectile, whatever its setting). The ice asteroid is replaced by ice fragments that fly the way of the shot, without the shot's contact or exit effect. The weapon's impact sets how, linearly between 100 (or less) and 3500 (or more):

| Weapon impact | Fragments | Cone (most a fragment strays from the flight line) | Force (about how far) |
| --- | --- | --- | --- |
| 100 or less | 3 to 9 | 38° | 70 |
| 3500 or more | 30 | 4° | 400 |

Each fragment's force varies by ± 30%. Their total volume is that share of the broken asteroid's: 150% up to 10 fragments, 200% at 20, 250% at 30, linearly between. Trails are white to pale cyan and halos white. The fragments fade from 45 s after the hit and are removed at 50 s. A fragment is ice, so a later shot breaks it again. Numbers: `view.asteroids.iceBreak`.

The shot itself flies on in every case: asteroids never change a hit or damage.

**Force Wave** is a launch effect (radius in map units around the shooter, and force). It pushes the asteroids in the radius straight away from the shooter, by about the force in map units, in 2 s. In a field whose asteroids return, they then drift back as after a ship's push. C3 Artillery has radius 45, force 75. It does not push ships.

The C2 Large Cannon is drawn as C2 Laser Blue, a laser beam. The projectile named C2 Large Cannon (a green Neon 6 variant) and C3 Artillery are drawn by no weapon.

**Craft popup and map lines.** The "i" beside the craft's name in the console (large screens) opens a popup with the craft's stats, the markers it is assigned to and its role labels. Pointing at a marker there lights it on the map; pressing it opens its info in the inspector. The interface has no dashed lines: their places are taken by lines whose opacity goes from 0.25 to 0.65 and back every 2.6 s (steady 0.45 with reduced motion). A chosen or pointed-at marker is drawn solid.

**Dissipating trails.** A ribbon trail can come apart as it ages: its settings give a sideways zig-zag, the time it takes to reach full size (slow at first), the length of one kink, how much it widens and how unevenly it thins. It starts as a plain trail and changes shape until it has faded. C3 Artillery uses it; the defaults leave a trail as it was.
