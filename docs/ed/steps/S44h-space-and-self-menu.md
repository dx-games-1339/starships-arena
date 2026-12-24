# S44h — Right-click empty space or the own ship
**Phase F Actions · Needs:** S44g · **Size:** about 120 lines + 8 tests + one browser check

## Read
`ACTIONS.md`, DECISIONS D34. The S44g popup and model.
## Do
Same table component and pure models, debug mode, a ship selected:
* **Empty space:** one row (the ship), columns Move here, Jump here (disabled, "not implemented"), Place marker (opens a list of the implemented marker types; the marker goes to the clicked point). The point is clamped to the map.
* **The selected ship itself:** rows are its switchable parts (`sim.powerParts`), columns Switch on, Switch off; the cell shows upkeep and state. One switch at a time: while one runs, cells are disabled, "busy".
Tests (`ED S44h`): both models; each cell creates the right action; a move ends the hull tasks (D33).
Browser check: move, marker and power switch by mouse and touch.
## Close
`node tools/ed-closeout.js S44h "movement, marker and power menus" "actions amendment complete"`
