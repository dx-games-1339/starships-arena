# S46b — Decision UI: examine points, ranked lists, "why" explanations
**Phase F Product · Needs:** S46a · **Size:** about 320 lines + 14 tests + one browser check

## Goal
Every score can be opened down to how each factor was computed.
## Read
Demo lines 3221 to 3391 (map popups, `curveWorking`, `curveSvg`, `explain`, `explainFormula`, `poiHtml`), `objectsHtml` (3565 to 3586), `planRows` (2736).
## Do
1. Pure, in `describe.js`: `STS.mind.pointDetails(trace, key)` (every task or weapon group that scored this spot or target, with its lines and total; the task score; the winning goal's score), `STS.mind.ranked(trace, taskKey)` (items best first, plus `excluded`), `STS.mind.explain(line)` -> `{ rule, here, curve?: { points, x, y } }` from `line.why`, for every factor kind of spec 5 and for impulse, caps and weights.
2. Map popup: hovering a point or candidate previews its factors; click or tap freezes it; Escape or the close button releases it. It follows pan and zoom. It never covers the whole screen on a phone.
3. In the Mind block: "Sample points and candidates" lists per task (top 5, "show all"), each row expandable to its factors; hovering or focusing a row marks that object on the map.
4. "Why" popover on any factor line (mind block and frozen map popup): the rule in words, the numbers of this case, and for curve factors a small inline SVG of the curve with the input marked. Show the constant key.
5. Everything works by keyboard (rows and lines are focusable) and touch.
Tests (group `ED S46b explanations`): ranked order and ties; excluded listed; `pointDetails` merges two weapon groups at one target; `explain` returns a rule for every factor kind (none unknown); curve y equals `STS.mind.curve`; totals equal the sum of lines.
Browser check: open a point popup by mouse, touch and keyboard.
## Close
`node tools/ed-closeout.js S46b "point popups, ranked lists, factor explanations" "browser check status in notes"`
