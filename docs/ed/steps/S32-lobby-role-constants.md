# S32 — Lobby: role constants editor
**Phase D Decision engine · Needs:** S18, S31 · **Size:** about 200 lines + 14 tests

## Goal
R1 for the player: every number of a role is visible and editable in the lobby.
## Read
`STS.mind.schema` (S18), `ui/lobby.js` craft detail, `ui/balance.js` (its form pattern), demo lines 3751 to 3901 (panel layout only).
## Do
New `ui/roleEditor.js`, built **only from `schema(roleId)`** so later roles appear without UI work: a panel opened from the craft card; role select inside it (edit any role, also one the craft does not start with: it can be ordered to it later); groups collapsed (`details`): settings, engine constants, each goal, each task; curve points as x/y pairs; changed rows marked with their default; reset row / role; "Apply to all craft of this fleet with this role"; search box filtering labels; export and import of the fleet's role constants as JSON (validated).
Tests (`ED S32`): the view model lists every schema row once; edit, reset, apply-to-all, import refusal; overrides reach `world` and change `num`.
Browser check at desktop and 390 px if Playwright is available.
## Close
`node tools/ed-closeout.js S32 "role constants editor in the lobby" "the editor is schema-driven"`
