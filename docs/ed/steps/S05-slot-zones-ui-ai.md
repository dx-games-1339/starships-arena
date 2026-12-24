# S05 — Slot zones in the lobby, AI and Constructor
**Phase B Hulls and components · Needs:** S04 · **Size:** about 100 lines + 8 tests

## Read
`ui/lobby.js` (slot bar, equipment list, hull cards), `sim/ai.js loadout`, `sim/blueprint.js`, `ui/constructor.js` (grep `slots`, `firefly`), `view/shipModel.js` (grep `hull`).
## Do
1. Lobby: two slot bars (Exterior, Interior), equipment grouped by zone, reasons for refusals name the zone, hull cards show both counts.
2. AI `loadout`: fill by zone. Deploy, demo and runner fleets use hulls through data, not by name, where possible.
3. Constructor: only fix what reads `hull.slots` as a number.
4. Tests (`ED S05`): AI fleets for 20 seeds validate and use each hull; lobby helper for slot counts.
## Close
`node tools/ed-closeout.js S05 "slot zones in lobby, AI, constructor" "notes"`
