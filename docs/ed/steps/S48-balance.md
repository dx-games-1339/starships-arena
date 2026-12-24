# S48 — Balance measurement and tuning
**Phase F Product · Needs:** S45 · **Size:** tool changes + notes

## Read
`tools/balance.js`, `docs/ed/ENERGY-BUDGET.md`, DECISIONS D9 (the flagged shield strengths).
## Do
Add to the random-battle report: share of battles hitting the time cap, outcomes by hull and role, share of hits that damage / disable / destroy, share of craft ever offline, wasted think cycles, energy delivered by converters, wall-clock seconds per simulated minute. Run 60 matches. Targets: time cap <= 15 %, wasted cycles <= 40 %, 30 simulated minutes of 10 v 10 under 20 s of Node time (fix obvious hot spots without changing results). **Report** where targets are missed and propose number changes; change balance numbers only if the owner asks. Write `docs/ed/BALANCE-NOTES.md`.
Tests (`ED S48`): the report fields for 2 matches.
## Close
`node tools/ed-closeout.js S48 "balance measurements" "see docs/ed/BALANCE-NOTES.md"`

## After the actions amendment
Measure only after S44e: aims no longer restart when a task is re-chosen, so earlier battle results are not comparable.
