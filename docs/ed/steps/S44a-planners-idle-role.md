# S44a — Rename planners; the Idle role
**Phase F Actions · Needs:** S44 · **Size:** mechanical rename + about 30 lines + 8 tests

## Read
`ACTIONS.md`, DECISIONS E. `sim/mind/core.js` (registries, roleStatus), `validate.js` (role check, "no goals"), `tools/ed-owner-changes.js`, `ed-extract-data.js`.
## Do
1. With a script, not by hand: `registerActions` -> `registerPlanners`, `registries.actions` -> `registries.planners`, the `actions` kind of catalogue and roleStatus -> `planners`; files `mind/actions-{move,attack,marker}.js` -> `mind/plans-*.js` (index.html, tests.html, load.js, guard). The data field `action`, config keys and role files do not change. In the Roles tab, the label "Action" becomes "Plan".
2. Role `idle`, name "Idle": no goals. Add it in `ed-owner-changes.js` and regenerate `data/decisions.js` (never edit it by hand). The validator accepts an empty goal list for this role only. It is offered in the lobby and in the S44 dropdown. It thinks, places no task and draws no random number. Lobby hint: "Does nothing by itself; command it in debug mode."
3. Switching to Idle leaves running tasks and actions alone (D27).
Tests (`ED S44a`): idle is ready and valid; other roles with no goals are still refused; 20 s with an idle craft: no tasks, no draws by its thinking; a switch to idle keeps the running task; existing tests green (update the playable-role list test).
## Close
`node tools/ed-closeout.js S44a "planners renamed, Idle role" "no actions yet"`
