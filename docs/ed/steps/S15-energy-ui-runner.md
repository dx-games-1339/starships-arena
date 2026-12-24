# S15 — Energy in the combat screen and the headless runner
**Phase C Energy · Needs:** S10 to S13 · **Size:** about 90 lines + 8 tests

## Goal
Battles run with energy switched on, the player can see energy and offline craft and read it in the log.

## Read
`ui/combat.js` `labelOf`, the inspector part (grep `inspector`), `createWorld` call (line ~46); `sim/runner.js` (world creation); `sim/observe.js` `logLine`, `outcome`; `tools/balance.js` world creation if separate.

## Do
1. Energy is always on; no option. Craft do not act yet (until S30).
2. `labelOf`: append `E<percent>` (e.g. `E64`) and `OFFLINE <seconds left>` when offline. Inspector: one extra line `Energy 64/100 (+0.4/s, use 0.3/s)` and `Offline for 12 s` when applicable; nothing else.
3. `observe.js logLine`: `CraftOffline`, `CraftOnline`, `ConverterBeamStarted`, `ConverterHalted`, `PowerSwitched`. `outcome`: a craft that is offline still counts as alive; the stalemate rule ("no craft that can act") must not fire while a craft is merely offline (it comes back): treat offline craft as able to act.
4. Battlefield state: an offline craft is drawn with the existing dim state (`damaged` look is wrong: add a new `offline` entry to the plain state mapping in `battlefield.js`/`shipLook.js` only if one line is enough; otherwise label only).
5. Tests (group `ED S15 energy ui`): log lines; `outcome` not stalemate with an offline craft; two craft scripted with `assignTarget` fight for 60 s and their energy stays within 0..max.

## Done when
`npm test` green. Do not run the browser check (S47 and S49 do).

## Close
`node tools/ed-closeout.js S15 "energy labels, log, outcome" "full runner battles are tested again from S30"`
