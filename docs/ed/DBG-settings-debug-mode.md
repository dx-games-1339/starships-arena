# DBG — Settings screen and debug mode
**Needs:** S40 · **Before:** S43, S44 · **Size:** not estimated

## Read
DECISIONS D24. `sts/js/ui/menu.js`, `sts/js/ui/combat.js` (header controls), `sts/js/view/perf.js`.
## Do
* Main menu: a Settings button. Two options: max FPS, debug mode (checkbox, on by default).
* Match header: remove the max FPS selector and the "Advanced" checkbox, in real matches and in the demo (they share the screen). Max FPS then comes from Settings.
* Debug mode is the switch for player control over craft during a match. The first control is the Role dropdown (S44).

## Defaults, not stated by the owner
Max FPS keeps today's choices (30, 45, 60, no cap) and starting values (30 on touch devices, 45 on desktop) until the player picks one. Both settings are remembered in the browser.
## Open
None. The statistics, camera panel and graphics quality selector were removed (D28).
