# S45 — AI fleets with roles
**Owner rule (DECISIONS D23):** the AI craft with the highest cost (hull plus equipment) gets the highest authority; it is the one that "highest authority" means below. Values are spread by cost from 1 (cheapest) to 3 (most expensive); all equal means 3 (formula in D23). No advanced fleet building.
**Phase F Product · Needs:** S40 · **Size:** about 120 lines + 12 tests

Combat: Advanced is work in progress and is not being added for now (DECISIONS D26). AI craft do not get it.

## Read
`sim/ai.js` (`buildFleet`, `loadout`), `catalog.js deploy.ai`, `sim/runner.js parseFleet`.
## Do
Every AI craft gets a role. The craft with the highest authority and about 1/3 more get roles drawn by weights in data (`roleWeights`: frontline 3, skirmisher 2, scout 1, combatDetachment 1, combatScreening 1, supplyGenerator 0.5, supplyDelivery 0.5); the rest are frontline. Coherence: supply roles only on a craft with a converter (add it first; needs 2 free exterior slots) and, for generators, reactors where slots remain; at least one armed craft; Screening needs a weapon. AI craft use default role constants. `parseFleet` accepts `role=<id>`.
Tests (group `ED S45 ai roles`): every fleet for 20 seeds validates, every supply craft has a converter, every fleet has an armed craft; deterministic; headless battles finish without errors for 5 seeds.
## Close
`node tools/ed-closeout.js S45 "AI fleets use roles" "notes"`

## After the actions amendment
AI craft never get the role `idle` (it is for player-commanded craft).
