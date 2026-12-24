# Role builder foundation (amendment to the plan, before S35)

The goal is a constructor for custom AI roles (Role → Goal → Task → Action). The owner approved this order: **the foundation comes before S35**, so that the remaining five roles are built on it. These steps are extra to the 52 of the plan; S35 onwards follow F3.

| Step | What | State |
|---|---|---|
| F1 | Describe every input, set, action and cancel rule; a strict validator | done |
| F2 | Role library merged at run time, settings cache refreshed on every edit; a self-contained `sts-role` JSON format with a version number; role hints and equipment warnings move into it | done |
| F3 | Battle, scenario and loadout files carry the roles they use | done |
| F4 | The constructor, built on the F1 descriptions | core and factor editing done (see PROGRESS F4, F4-factors) |

## Craft values, before F2
Owner rules: `DECISIONS.md` D13. Done before F2, so that these values never enter the role file format.

| Step | What | State |
|---|---|---|
| A1 | Authority on the craft, 0 to 3, replacing fleet rank and the role setting | done |
| A2 | Caution, aggression and opportunism on the craft | done |

A1 as built: see DECISIONS D13. A role definition may no longer hold `authority` (the validator refuses it as an unknown field). Role constant files and saves with a `p:authority` override are refused (DECISIONS M6).

A2 as built: see DECISIONS D13. No shipped goal or task reads `craft.aggression` yet.

## Order of work
S35 to S40 (S41 and S42 are skipped, DECISIONS D26), then F4 and the debug mode task, then S43 to S49 (with S46a to S46c as `README.md` says).

The debug mode task is `DBG-settings-debug-mode.md` (DECISIONS D24). F4 before it is a default; the owner has set only that both come after S42; with S42 on hold they follow S40 (D26).

## The limit
A role file combines behaviour that exists in code. A new kind of measurement or action needs programming. No scripts in role files: they would make imports unsafe and repeatable battles harder to guarantee.

## F1: what exists
* `sts/js/sim/mind/catalogue.js`: every name, built or not, with value type, contexts it needs, arguments, role settings it reads; sets with what they hold; actions with their component and data fields; cancel rules with their arguments. `STS.mind.describe(kind, id)`.
* `sts/js/sim/mind/validate.js`: `STS.mind.validateRole(roleId, data)` is the strict check an import must pass. `STS.mind.validate(data)` checks a whole data set. `STS.mind.lint(data)` is the same, but accepts names that have no code yet (the shipped unfinished roles). All return problems as text and never throw.
* `tools/role-fuzz.js`: random mutations of a role; whatever the validator accepts is forced to run.

The role library (F2) calls the validator for every role it is given. No screen imports a role yet.

### Rules for S35 to S42
An input, set, action or cancel rule is registered under its catalogue entry. Check the entry against the code you write (type, contexts, settings, arguments, data fields): the unbuilt entries were written from the demo and the shipped data, not from code. A test fails for a registered name without an entry. Then run `node tools/role-fuzz.js`, after adding your finished role to its `roles` list.

### Choices made in F1 (the owner may veto them)
* Unknown fields are refused, so a misspelled field cannot be silently ignored.
* Numbers must be inside the data's limits (scores −200 to 200) and curve points in order of x.
* `craft.hasTask` must name a task that exists, but the role does not need to have it: shared goals look at tasks of other goals (`engage` looks at `fallBack`).
* A role's `roleEvaluationRadius`, `intelligence` and `standoffFraction` must equal its entries in `roleParams`, which is what the engine reads.
* No goal is compulsory, not even self preserving or power management.

## F2: what exists
* `sts/js/sim/role-library.js` (`STS.mind.library`). `parse(text)` checks a file, `add(doc, { replace })` puts a role in, `copy(fromId, newId, name)` makes a new document from any role, `text(id)` exports. `STS.mind.data()` returns the shipped data with the added roles merged in. Code that reads roles, goals or tasks must use it, not `STS.data.decisions`.
* File format `sts-role`, version 1, at most 256 KB: described at the top of `role-library.js`. It holds the role, its settings and its own copies of every goal and task. An id the game already has is refused.
* Every edit gives a new data object, so the settings schema cache is rebuilt.
* A role definition may hold `hint` and `needs` (`weapon`, `converter`). The shipped ones come from `tools/ed-owner-changes.js` (change 8); `ROLE_HINTS` and the role id patterns in `fleet.js` are gone.
* A task may hold `countsAs` (`chargeUp`, `restockChargeUp`, `drawEnergy`), so a copy still counts for `craft.chargingUp` and `craft.hasOtherMove`. `copy` sets it and repoints `craft.hasTask`.
* A craft's `roleConst` works for an added role as for a shipped one. A file may also carry the role's own `defaults` for `c:` and `a:` numbers.

### Choices made in F2 (the owner may veto them)
* The library is kept in memory only: it is empty after a reload. Keeping it belongs with F3 or F4.
* Categories, marker types and the constants a file does not override are the game's, not copied into the file.
* A shipped role cannot be replaced, only copied under a new id.

## F3: what exists
* Loadout files, scenario files and the battle data combat starts from have an optional `roles` field: a list of `sts-role` documents, one for each added role that a craft has chosen or holds constants for. Shipped roles are not carried, so other files are unchanged.
* `STS.blueprint.make` writes the field. `STS.blueprint.parse` adds the file's roles to the library before it reads the ships. `STS.scenario.toBattle` and `STS.deploy.buildBattle` put the field on the battle; `STS.sim.createWorld` adds those roles.
* `STS.mind.library.include(list)` (all or nothing) and `usedBy(configs)`.
* The game has no saved battle file. "Battle files" was built as the battle data above, which can be turned into JSON and fought with an empty library.

### Choices made in F3 (the owner may veto them)
* A file whose role has the id of a loaded role with different content is refused, never replaced. No screen can remove a role, so the player must reload the page.
* A refused file adds no role. A role that nothing in the file uses is not kept.
* A scenario carries each role once, not again inside its ships' loadouts.
* A role loaded from a file is then offered in every role list until the page is reloaded. The library itself is still not saved.
* The role constants file (`sts-role-constants`) carries no roles.

### For F4
* Do not remove or replace a role while a battle is running (the craft would look up a role that changed or is gone). A file read on a Constructor tab keeps the old `roles` on its document; `make` ignores them and writes the library's. After an edit, a craft may hold `roleConst` keys that no longer exist; launch is refused until they are reset.
