# S19 — Factor evaluator, registries, role status
**Phase D Decision engine · Needs:** S18 · **Size:** about 200 lines + 24 tests

## Goal
The motivation arithmetic: curves, factor kinds, caps, weights, registries by name, and `roleStatus`.

## Read
Spec 5 completely. Demo lines 1044 to 1053 (`curve`), 1087 to 1096, 1442 to 1534 (`FACTOR_KINDS`, `evaluate`, caps, `UNCAPPED_FACTORS`), 1109. Game: `sim/mind/core.js`.

## Do
1. In `core.js` (extend): `STS.mind.curve(points, x)` (piecewise linear, clamped; copy semantics incl. equal x), registries with `registerInputs/Sets/Actions/Cancels` and `lookup(kind, id)` that throws `unknown input craft.foo` (spec 0.2). Input entries are `{ type: 'bool' | 'number', read(ctx, args) }` where `read` returns the value or `undefined`/`null` for "no reading".
2. `STS.mind.evaluate(factors, ctx)` returns `{ lines: [{ id, label, value, ... }], total }` for every kind of spec 5: `flat` (with `not`, `args`, `showNa`), `perObject`, `countZero` (`within`), `curve` (one line per object: distance from the point when `ctx.point` else from the craft), `areaCurve` (signed border distance times marker value, only the strongest counts), `curveOf` (`scaleBy`, `whenMissing`), `valueFrom` (`scale`, `scaleBy`), `bestOf` (score each object with nested factors using `ctx.candidate`; add only the best object's lines; remember `ctx.bestObject`), `curveOfEach`. Optional `weight` multiplies. Cap each factor's total to +-`maxFactor` except `uncappedFactors` ids and (flag) custom tasks. Object sets come from `lookup('sets')(ctx)`.
3. `STS.mind.roleStatus(roleId)` walks the role's goals, tasks, factors, point and candidate factors, nested `bestOf` factors and actions and returns `{ ready, missing: { inputs, sets, actions, cancels } }` (names not found in the registries). Today every role is unready: that is correct.
4. Tests (group `ED S19 evaluator`): `curve` against `oracle.curve` for 200 seeded random (points, x) cases (Node, skipped without oracle); each kind with hand-made ctx and registered test inputs (register under `test.*` names and remove them after, or use a fresh registry copy); cap at 100 and exemption for `debugReasons`; weight; `areaCurve` takes only the strongest; `bestOf` picks the best and returns only its lines; `curveOf` missing reading gives `whenMissing` or nothing; unknown input throws with the name; `roleStatus('scout').missing.inputs` includes `craft.energyFraction`.

## Done when
Green; no use of the world yet.

## Changes in v2 (these win over the text above)
The evaluator takes definitions from `defOf(craft, ...)`; the caps come from `num(craft, 'c:maxFactor')`.
**R1:** every number named above is a default. Read it through `STS.mind.num` / `defOf` and make sure it appears in `STS.mind.schema`.

## Data for the decision UI (D20)
Every line carries `why`: `{ kind, input, x, points, scale, by, weight, key }` as far as the kind has them (demo `evaluate`, lines 1442 to 1534). Capped factors record the cap. S46b explains a score from this alone, without re-running anything.

## Close
`node tools/ed-closeout.js S19 "factor evaluator, registries, roleStatus" "ctx shape is defined in S20; inputs are {type, read(ctx,args)}"`
