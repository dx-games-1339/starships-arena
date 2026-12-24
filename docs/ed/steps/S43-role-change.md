# S43 — Role change mechanism
**Phase F Product · Needs:** S40 · **Size:** about 100 lines + 12 tests

## Read
DECISIONS D19. `sim/mind/state.js`, `tasks.js`, `markers.js`.
## Do
`sim/mind/orders.js`: `STS.mind.canOrder(world, issuer, target)` (same team, issuer not offline, issuer authority above the target's by at least the constant `c:orderAuthorityMargin`, target within the issuer's radius); `STS.mind.changeRole(world, craftId, roleId, byId)`: end all tasks (`roleChanged`), clear weapon and converter targets, drop the craft's own supply markers, re-initialise `craft.mind` for the new role with that role's overrides, keep energy and the recharge latch; it thinks at its next cycle. Event `RoleChanged`, log line. The new constant goes in data and the schema.
Tests (`ED S43`): each refusal; tasks end; the new role's overrides apply; deterministic.
## Close
`node tools/ed-closeout.js S43 "role change mechanism" "nothing issues orders yet (S44)"`

Superseded: the "Do" text above about ending tasks, clearing targets and markers is replaced by DECISIONS D27 (a change only affects later decisions).
