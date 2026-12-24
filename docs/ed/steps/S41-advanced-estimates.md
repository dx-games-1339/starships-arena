# S41 — Combat: Advanced: kill chance and danger estimates
> **SKIPPED, on hold. Do not implement until the owner asks.** Combat: Advanced is work in progress and is not being added for now (DECISIONS D26). The text below is kept for later.
**Phase E Roles · Needs:** S33 · **Size:** about 130 lines + 16 tests

## Read
DECISIONS D16 (the formulas: follow them, **not** the demo's), demo lines 1896 to 1949 for structure only, `sim/weapons.js shotOdds`.
## Do
`sim/mind/estimates.js`: `expectedImpact(world, craftCfg, shooter, targetVisibility, distance, T)`, `killEstimate`, `dangerEstimate` exactly as D16; all numbers (`killEstimateSeconds` 60, `dangerEnergyFloor` 0.2, `dangerLow` 0.3, `dangerHigh` 3, the two score curves) come from the thinking craft's role constants. No random draws.
Tests (`ED S41`): hand numbers for one cannon (T < aim = 0 shots; one and three shots); energy limit; kill ratio with and without target shield; danger 0 below `lo`, 1 above `hi`, more enemies never lowers it; changing `killEstimateSeconds` changes the result.
## Close
`node tools/ed-closeout.js S41 "hit chance x impact estimates" "S42 registers obj.killChance and obj.danger on top"`
