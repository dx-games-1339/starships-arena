# S49 — Documentation, regression and release
**Phase F Product · Needs:** all · **Size:** documentation + checks

## Do
1. `docs/documentation.md`: new sections "Energy" and "Decision model" (rules as implemented: capacity, upkeep, offline, shots, switching, converters; roles, goals, tasks, factors, markers, thinking cycle, the decision UI, the seven playable roles (Combat: Advanced noted as work in progress, D26), the quirks list with their final status) and a revision-log entry.
2. `docs/PLAN.md`: a section "Energy and decision systems (S01 to S49)" with decisions and findings from `docs/ed/PROGRESS.md`. `HANDOFF.md`: new module list, new test helpers (`STS.tests.ed`), new events, new config keys (`role`, `roleConst`). `README.md`: features, `tools/balance.js` commands, test count. `package.json` version 1.1.0 and `core/app.js` version string.
3. Full regression: `npm test`; `tools/balance.js random` (20 matches) without errors; `python3 tools/browser-check.py --three <node_modules/three>` if Playwright exists (battle with roles and energy on desktop and 390 px width, no page errors), else state it was skipped.
4. List open owner decisions in `docs/ed/OPEN-QUESTIONS.md` (DECISIONS section C, with what was actually done).
Also: remove the old order rules from `documentation.md`; document role constants (R1), slot zones, c1/c2 parts, the D6 and D16 rules, role change and orders.
## Done when
Everything green and the final archive is the release.
## Close
`node tools/ed-closeout.js S49 "documentation, regression, release 1.1.0" "open owner questions in docs/ed/OPEN-QUESTIONS.md"`

## After the actions amendment
Also document actions (`ACTIONS.md`, DECISIONS E), the Idle role, the right-click menus, and that shooting allies and feeding enemies are possible.
