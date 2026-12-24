# S46a — Decision UI: sample points and candidates on the map
**Phase F Product · Needs:** S46, S47 · **Size:** about 220 lines + 10 tests + one browser check

## Goal
The player sees on the battlefield what the selected craft evaluated: where it sampled, what each point and candidate scored, what it picked. Behaviour as in the demo (DECISIONS D20).
## Read
Demo `scoreColour` (line 3115), `drawUnder`, `drawOver` (3117 to 3219). `ui/combat.js` `drawFx` and what S47 added. `describe.js`.
## Do
1. Pure view model in `sim/mind/describe.js`: `STS.mind.mapItems(trace, { historical })` -> `{ radius, at, refTarget, items: [{ key, kind: 'points'|'candidates', taskId, groupId, id, pos, score, best }] }`. Items without a position (parts to switch) are left out. In a historical trace candidate enemies are left out, so old decisions show no enemy positions.
2. On the combat overlay, for the selected craft: each sample point as a dot coloured by score with the score beside it (2 decimals), the best one ringed; candidate enemies ringed when best and labelled with their score; the evaluation radius at the position where the craft decided (replaces S47's circle at the current position); a "decided here" cross when the craft has moved since; the reference target as a diamond.
3. A checkbox "Evaluation" (default on) beside "Overlays". Colours and sizes are display constants and live in `ui/`, not in `sim/mind/`.
Tests (group `ED S46a map evaluation`): items of a hand-made trace; best flag; parts left out; historical hides candidates; no mutation; a real Scout trace yields as many points as its `samples`.
Browser check: points visible for a selected Scout, desktop and 390 px; say so if skipped.
## Close
`node tools/ed-closeout.js S46a "sample points and candidates on the map" "mapItems keys are task|item; S46b uses them for hover"`
