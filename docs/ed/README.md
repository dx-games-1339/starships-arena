# Energy system and decision model for the Space Tactical Simulator: plan v2

Ports the energy system and the role-based decision model of `reference/decisions-demo.html` into the game in `baseline/sts-constructor.zip` (655 tests green), with the owner's changes: see `DECISIONS.md`.

**52 steps.** Run S46, S47, then S46a, S46b, S46c. Each is sized for one Claude session of about 4.5 minutes (an estimate, not measured). Run them in order, **except S41 and S42, which are skipped:** Combat: Advanced is work in progress and is not being added for now (DECISIONS D26). **F4 and the debug mode task come after S40 and before S43 (`ROLE-BUILDER.md`).** (DECISIONS C.1).

**Amendment (actions):** after S44 run **S44a to S44h** (`ACTIONS.md`, DECISIONS E), then S45. They are extra to the 52 steps.

## How to use it

New conversation for every step. Attach this plan archive (optional from S02 on) and the current game archive (S01: `baseline/sts-constructor.zip`; later the zip of the previous step). Send, changing the id:

> Implement step **S05** of the plan (attached, or in `docs/ed/` of the game). Read `README.md`, `PLAN.md`, `DECISIONS.md`, then only `steps/S05-*.md` and the last rows of `docs/ed/PROGRESS.md`. Follow the step, stay inside its scope, finish with `node tools/ed-closeout.js`, send me the zip it makes, and stop.

**What works when:** S02 to S29 craft do not act by themselves (the old orders are gone, roles not connected yet). S30: Scout plays. S32: role constants editable. S40: 7 of the 8 roles (Combat: Advanced is on hold). S46c: the full decision UI.

## Contents

`PLAN.md` architecture and working rules · `DECISIONS.md` owner rules and mappings · `ROLE-NEEDS.md` what each role needs and which step builds it · `steps/` · `tools/` (`demo-oracle.js`, `ed-extract-data.js`, `ed-owner-changes.js`, `ed-role-needs.js`, `ed-closeout.js`) · `reference/` demo, spec, index · `baseline/` the game.

**Amendment:** before S35, the role builder foundation in `ROLE-BUILDER.md` (F1, F2, F3, S35 and S36 done; next S37).

## Changed since v2

* The demo's decision UI is part of the plan (D20): new steps S46a, S46b, S46c; S19, S25, S27, S28 record the data they need.

## Changed since v1

* New rule: every role constant is editable in the lobby (S18, S32).
* The old orders system is deleted instead of kept beside roles (S02, S03).
* Demo hulls with two slot kinds, c1/c2 components, demo accuracy (S04 to S08). The baseline hull generation of v1 is dropped.
* Hull damage logic replaced by shield logic; no bonus for damaged targets; Hunt down uses hit chance x impact over 60 s.
* Jump code kept, unused. Role change by order added (S43, S44).
* v1's optional per-craft override step became core; its custom-library validator is dropped.

## Rules for every step

Do not re-plan or redo earlier steps. Read only what the step names. Keep all tests green. New tests go in `sts/js/tests/ed-tests.js`, groups `ED S<nn> ...`. The simulation stays pure and seeded. If time runs out, finish a smaller coherent part, record the rest as carry-over, never leave tests red.
