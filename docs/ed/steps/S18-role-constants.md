# S18 — Role constants: keys, schema, overrides, guards
**Phase D Decision engine · Needs:** S17 · **Size:** about 220 lines + 18 tests

## Goal
R1: one mechanism through which every role number is listed, changed per craft, and read.
## Read
DECISIONS R1. Demo lines 1711 to 1890 (`ACTION_PARAMS`, `INPUT_OPT_ARGS`, `ROLE_PARAMS`, `craftDef`, `rcResolve`, `roleConstGroups`). `data/decisions.js` shape only.
## Do
1. Move the demo's `ACTION_PARAMS`, `INPUT_OPT_ARGS` and `ROLE_PARAMS` defaults (value, label, unit, min, max, step) into data through the generator (add them to `demo-oracle.js` NAMES if missing; functions such as `def` are evaluated to plain values).
2. New `sim/mind/config.js`: keys `g:<goal>/factors/<factor>/value|points/<i>/<0|1>|scale|whenMissing|within|args/<name>`, `t:<task>/...` (deadline, cancel `n`, point and candidate factors, `minPointScore`, `around/radius`), `a:<actionType>/<name>`, `p:<roleSetting>`, `c:<constant>` (every entry of `constants` and `numbers` that a role reads, curves included), `h:<hull>/strengthPoints` (default: hull integrity). Overrides live in `craft.config.roleConst[roleId]`, so each role of a craft keeps its own.
3. `STS.mind.schema(roleId)` -> groups of rows `{ key, label, def, min, max, step, unit }`. **Unlike the demo, ±100 values are listed too.** `STS.mind.num(craft, key)` (override or default; unknown key throws). `STS.mind.defOf(craft, 'g'|'t', id)` returns the shared definition or a private patched copy. `STS.mind.validateOverrides(roleId, obj)`.
4. Guard tests (R1): (a) scan `sim/mind/*.js`, comments and strings removed: no numeric literal except 0, 1, -1, unless the line ends `// math`; (b) for every role, every numeric leaf of its goals, tasks and factors appears in `schema`.
5. Tests (`ED S18`): the two guards; override changes only that craft and that role; shared data unchanged; bad key or out of range refused; 8 schemas non-empty.
## Close
`node tools/ed-closeout.js S18 "role constants: schema, num, defOf, R1 guards" "later steps: every new number needs a schema row; read it with STS.mind.num"`
