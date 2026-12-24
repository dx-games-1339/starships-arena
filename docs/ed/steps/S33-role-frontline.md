# S33 — Role Combat: Basic
**Phase E Roles · Needs:** S32 · **Size:** about 150 lines + 20 tests

## Read
`ROLE-NEEDS.md` (Combat: Basic). Demo `INPUTS` entries named there; `betterTargetGap` 2159; spec 4.2 (`rally`), Appendix C goals `engage`, `withdraw`, `stayTogether`, Appendix D tasks `engageTarget`, `takePosition`, `fallBack`, `moveWithGroup`.
## Do
New file `sim/mind/role-frontline.js`: register `craft.odds`, `craft.shieldFraction` (no reading without a shield), `craft.hasNoShield`, `craft.focusRange`, `craft.allyCentroidDistance`, `group.betterTargetGap` (helper from S28), `obj.shotByAllies`, `point.focusRange`, `point.nearestAllyDistance`, `point.rallyProgress` (how much closer to the rally point), set `enemiesShootingMe`. The tasks reuse existing actions; `engageTarget` has `replaces: true` and cancel rules already present. Make `roleStatus('frontline').ready` true.
Tests (group `ED S33 combat basic`): hand-computed goal scores from Appendix C for two situations (odds 0.8 and 0.3: `engage` vs `withdraw` winner), `rallyProgress` values, `focusRange`; 4 v 4 frontline battle (energy on) for 15 min: deterministic, shots fired, some craft withdraw (a `fallBack` task placed) and the winning side is decided or the run ends cleanly; no craft thinks while offline.
Tests also: engage / withdraw scores at own shield 30 %, 50 %, 70 % and with no shield (-25 / +25).

**R1:** every number named above is a default: read it through `STS.mind.num` / `defOf` and keep it in `STS.mind.schema`.

## Close
`node tools/ed-closeout.js S33 "Combat: Basic role" "frontline ready"`
