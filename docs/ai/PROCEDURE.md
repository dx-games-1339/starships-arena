# Working with the AI role system

How Claude designs, fixes and audits roles. The rules are in `AI.md` (highest authority on behaviour); this file gives the steps. What a craft can know: `SENSING.md`.

**Never suggest** balance changes, or a change to Intelligence or the number of sampling points (`AI.md` 2, D79). This applies to design, fix, audit and "Please verify" alike. Work around an inconvenience with better behaviour.

## Before any role work
1. Read `AI.md` (2 and 5.0 first), `docs/ed/DECISIONS.md`, and the role's card in `roles/` if it has one.
2. Read the role's goals and tasks from the data. Don't work from memory.
3. Say which of **design**, **fix** or **audit** this is. An audit changes nothing.

## Approval gate
| Change | Claude |
|---|---|
| Tune numbers; reuse a listed measurement (not private memory) in a factor; add a task built from existing parts | Proceeds and reports |
| New measurement, or a changed calculation of one | **Stops and asks** |
| New state record (including a new use of private memory), candidate set, filter, tie-break, planner, cancel rule, task side effect | **Stops and asks** |
| New way of ending a task, or an exception to scoring | **Stops and asks** |

When asking, give: what it is, why existing parts can't do it, what it reads (the source labels of `SENSING.md`), and who else it affects. After approval: record it in `DECISIONS.md`, add it to `SENSING.md`, then build.

## Design
Follow `NEW-ROLE.md`. In the goal and task stages apply `AI.md` 5.0: for each goal state its **success**, the circumstances that justify it, and everything the craft should also do on the way.

## Fix
1. **Reproduce** headlessly and show the scores that cause it. Don't diagnose from the data alone.
2. **Classify the missing behaviour** with the question of `AI.md` 5.0: task inside the current goal, or separate goal?
3. Change data first. Code only through the approval gate.
4. **Measure before and after** over many seeds: the behaviour wanted, and what else moved. Passing tests don't show behaviour.
5. If a test has to be changed, say what it checked before and what it checks now. Never loosen one silently.

## Audit
Run `node tools/role-audit.js --role <id>`, then check by hand:

| Check | Question |
|---|---|
| Bypass | Does code choose whether, what, whom or where without a factor? |
| Goal shape (`AI.md` 5.0) | Does a goal switch while its success is still wanted? Is something done on the way missing from it? |
| Wasted chances | Weapons, movement or parts idle with an obvious use? |
| Wasted decisions | Does a goal win and place nothing? |
| Measurements | Does a factor read something a craft shouldn't know (`SENSING.md`, sources Anywhere, Others, Memory)? Is the calculation what the card means? |
| Team dependence | With and without the allies the role needs? |
| Stats | Opportunism, aggression, caution, focus at 0.3 and 2.5 |

Report each finding with evidence, its class (bug, design gap, bypass, to verify) and a proposed fix with its approval need. The tool's numbers are leads, not verdicts.

## Every delivery ends with "Please verify"
* Choices made by code rather than by factors, new or found on the way.
* Factor calculations the owner might not want.
* Judgement calls Claude made, with the alternative.
* Measured side effects, changed tests, and anything not run.

"Nothing to verify" is written out when true.

## Places where code decides or shapes a choice
Known on 29 December 2026. **Known issues** stay as they are in the current roles (D75). New roles must not repeat them.

| Place | Status |
|---|---|
| Interception point is a formula | Approved exception (D69) |
| Weapons are never ordered onto allies | Approved (D30) |
| Delivery: how ally groups are formed, and the tie-break | Known issue (D75) |
| Generator closing in: suppliers filtered out, `closeInMinNeed`, supply marker as fallback | Known issue (D75) |
| Screening intercept: the target of the craft's own Cover marker comes first | Known issue (D75) |
| Marker planners place nothing when no point scores above 0 | Known issue (D75) |
| Converters ignore allies beyond `converterPickRanges` x range | Known issue (D75) |
| Attack orders carry a hold-fire range from the role's settings | Known issue (D75) |
| Task side effects: supply mission markers, Closing in marker, clearing Power draw marks and shared Home marks (D85) | Known issue (D75) |
| Candidate sets and eligibility filters (suppliable, free generator, high value threshold) | Known issue (D75) |
| Closing in to charge: worth is 0 while held (recharging, danger, fire, enemy clearance, moving, charging); suppliers are not targets; the station is picked in a fixed order | Added for D73, to verify |

## Known non-conformance with 5.0
* **Combat: Detachment:** Movement now fires on the way, only inside an enemy's range (D74). Marking has no attack task.
* The other roles have not been reviewed against 5.0.
