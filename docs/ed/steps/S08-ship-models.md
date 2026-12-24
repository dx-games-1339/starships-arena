# S08 — Raptor and Bastion 3D models
**Phase B Hulls and components · Needs:** S07 · **Size:** about 80 lines + 8 tests

## Read
`view/shipModel.js` (formulas, size classes), `catalog.js view.classes` and hull `model` fields, the test group `5 Ship models`.
## Do
Raptor: the frigate class (diameter 11.2). Bastion: a new cruiser class (visibility 5200; diameter about 20, more cuboids, both slot zones are not drawn). Deterministic seeds. Check camera framing and label offsets for the large model.
Browser check with a screenshot of one of each hull only if Playwright is available; say if skipped.
Tests (`ED S08`): generated models are deterministic, within their class diameter, and differ.
## Close
`node tools/ed-closeout.js S08 "Raptor and Bastion models" "browser check: done/skipped"`
