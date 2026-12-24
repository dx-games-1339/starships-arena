# S36 — Role Supply: Generator
**Phase E Roles · Needs:** S30, S13 · **Size:** about 140 lines + 16 tests

## Read
`ROLE-NEEDS.md` (Supply: Generator), spec 2.8 (Supply: Generator), Appendix C `supplyGeneratorMarking/Handing`, Appendix D `powerDrawMark`, `chargeUpAlly`, `enableConverters`; demo `placePowerDrawMark`, `switchRandomConverter` (1626 on), `INPUTS` named.
## Do
`sim/mind/role-supply.js`: register `craft.generation`, `craft.lowGeneration` (generation below `lowGenerationPerSecond`), `craft.converterOff`, `group.hasConverter`, `obj.outOfConverterRange`, `obj.energyMax`, `obj.energyFraction`, set `lowPowerAllies` (< `lowPowerAlly` 0.7 energy); actions `placePowerDrawMark` (instant marker `powerDraw` on itself, range 100, lifetime 120, assignee itself, value 1) and `switchRandomConverter` (one random switched-off converter, one `world.random()` draw only when there is a choice). `chargeUpAlly` uses `attackTarget` with candidates `chargeableAllies` and converters (S28 ready). Ready flag true.
Tests (group `ED S36 supply generator`): marker placed once (`+40 when none`), not again while it lives; `enableConverters` switches a converter on after 10 s; `chargeUpAlly` targets the best low ally (scoring numbers from Appendix D); **end to end:** a generator (Bastion with `energy_converter` and `c2_reactor`) and a low-energy Scout: the Scout moves to the power draw area (`drawEnergy`), is charged, its energy rises, `chargeUp` ends at 98 % (this checks the receiver side of S23/S26 too).
**R1:** every number named above is a default: read it through `STS.mind.num` / `defOf` and keep it in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S36 "Supply: Generator role, first full energy logistics loop" "lowPowerAllies registered; powerDraw markers work"`
