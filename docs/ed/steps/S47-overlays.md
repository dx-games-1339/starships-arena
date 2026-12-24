# S47 — Battlefield overlays: markers, offline, converter beams
**Phase F Product · Needs:** S30, S15 · **Size:** about 130 lines + 6 tests + one browser check

## Read
`ui/combat.js` `drawFx` and the `.bf-fx` overlay code, how it projects map points to the screen (grep `project`, `groundAt`, `worldToScreen`), `view/battlefield.js` ring/label code for the offline mapping from S15.
## Do
On the existing 2D overlay draw: markers of the viewer-selected team (all teams while spectating: both, in team colours) as dashed circles of their range with a short type label and time left; converter beams as thin lines giver to receiver (cyan, solid while transferring, dashed while aiming); an offline craft gets an "OFFLINE" tag (S15 label) and a dim ring if S15 did not add one; selected craft: its evaluation radius circle and its current move order line. A checkbox "Overlays" (default on) next to the other overlay toggles. Pure geometry (circle polylines, label placement) goes into `view/fxMath.js` with tests.
Browser check: run `python3 tools/browser-check.py --three <node_modules/three>` only if Playwright is available (see README); otherwise run the battle logic in Node and say the browser check was skipped.
Tests (group `ED S47 overlays`): the geometry helpers; marker list for a team; beams listed for active converters.
## Close
`node tools/ed-closeout.js S47 "overlays for markers, beams, evaluation radius" "browser check status in notes"`

## After the actions amendment
Draw the move line and converter beams from the craft state as above; they now follow `craft.actions`, manual ones included.
