# S14 — Fleet, lobby and AI know the energy parts
**Phase C Energy · Needs:** S09 · **Size:** about 100 lines + 10 tests

## Goal
Players can buy reactors, batteries and converters, see each craft's energy budget, and the AI has a switch for using them (off by default).

## Read
`sim/fleet.js` `canAddEquipment` onward, `ui/lobby.js` (equipment list and craft detail, around the `detail` function at line ~167), `sim/ai.js` `loadout`, `data/catalog.js` `deploy.ai`. DECISIONS D8.

## Do
1. `fleet.js`: equipment of type `module` and `device` can be added like weapons (slots and budget checks already generic; no limit on count). Verify with tests.
2. `lobby.js`: the equipment chooser gets two more groups, "Energy" (modules) and "Devices" (converter), with a one-line detail (`+x/s, capacity y` / `moves 10 energy/s to an ally within 130 u`). The craft summary shows its energy budget from `rules.energyStats`: capacity, generation per second, upkeep still/moving. Keep the existing a11y patterns (`aria-disabled` with visible reasons).
3. `ai.js` / `deploy.ai`: add `energyPartChance: 0` (data). In `loadout`, only when the chance is > 0, after the shield step, with that chance add one module or converter that fits (one `r()` draw, taken **only** when the chance > 0 so seeds stay unchanged). Add the same chance as a tunable in the balance-file section (it lives in `deploy`, which is not balanced: leave it out of the file).
4. Tests (group `ED S14 fleet and lobby`): buy each new part within slots and budget; refusal messages for too many slots; validateFleet cost; `energyStats` text helper; AI fleets for 20 seeds are identical to the previous behaviour with chance 0 (capture the old fleets before editing); with chance 1 every fleet still validates.

## Done when
Old tests pass. Quick manual sanity is not required.

## Changes in v2 (these win over the text above)
Parts are the D9 list, grouped by zone. The AI must produce fleets that can run: every craft gets at least one reactor and one battery where interior slots allow (no `energyPartChance` switch; delete that idea and its "identical to before" test). Test: 20 seeds, every AI craft has generation above 0.

## Close
`node tools/ed-closeout.js S14 "lobby and fleet support modules and converters; AI switch energyPartChance" "AI uses energy parts only when deploy.ai.energyPartChance > 0 (S45/S48 set it)"`
