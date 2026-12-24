# S44 — Manual role switch in debug mode
**Phase F Product · Needs:** S43, debug mode · **Size:** not estimated

Replaces the earlier "role orders between craft" (DECISIONS D19).

## Do
In a match, in debug mode only, show a Role dropdown on a craft. The user can switch it to any existing role at any moment, through `STS.mind.changeRole` (S43). There is no issuer, so `canOrder` does not apply.
A change does not affect the craft's state; it applies to new decisions from the next thinking cycle (DECISIONS D27). Until then `craft.mind.nextRole` holds the choice: the dropdown shows it.
Tests (`ED S44`): every existing role can be chosen; the craft's state is unchanged by the choice; the next decision uses the new role; authority is unchanged; no dropdown outside debug mode. Browser check of the dropdown.

## Not in this step
Tasks that switch the roles of other craft come later; their rules are open (DECISIONS C.1).

## Close
`node tools/ed-closeout.js S44 "manual role switch in debug mode" "notes"`
