# Recap: supply close-in and Detachment fire (as of 29 December 2026, project time)

Project: Space Tactical Simulator, a browser game. Start with `CLAUDE.md`, `HANDOFF.md`, `docs/ai/AI.md` and
`docs/ai/PROCEDURE.md`. Owner decisions are in `docs/ed/DECISIONS.md`; what a craft can know is in `docs/ai/SENSING.md`.

## Owner's working rules
- Run tests before packaging (`npm test`). No full browser check. No tests for documentation-only work.
- A new measurement, state record or rule needs the owner's approval first (D72).

## Done in this round
| Item | Result |
| --- | --- |
| Supply craft close in to charge (D73) | Tasks `closeToCharge`, `closeToResupply`; planner `closeToAlly` |
| Detachment fires while moving (D74) | Task `detachmentMoveFire`, inside an enemy's range only |
| Code-decided places (D75) | Marked as known issues; not to be repeated in new roles |
| Visual reference | Docs point to `scaling_arena_.html`. Code comments still name v12, the source of those ports |
| Supply zone spread (side effect of D70) | Owner: stays as it is |

## Measured (headless)
- Staged, ally 180u or 300u away: both supply roles now charge it to full or nearly full. At 600u the Generator stays.
- Mixed battles, supply change alone (180 seeds): energy given 59 against 65 before, own losses 24 against 23, no less
  time spent near a low ally without charging. **The change does little here yet.**
- Detachment-only fleets (360 battles): moving with a target in reach and none ordered 4.9% to 3.7%, own craft damaged
  out or lost 122 to 111, enemy 55 to 72.
- Mixed battles, Detachment change alone (180 seeds): own losses 23 to 28. Without the range limit: 41.
- **Both changes together**, mixed battles (180 seeds): own losses 29 against 23, energy given 59 against 65, time near a
  low ally without charging 171 s against 161 s per battle. Detachment-only fleets gain; mixed fleets do not.

## Waiting for the owner
- Should supply craft close in with armed enemies nearer than 1.6 x their range?
- Should a Delivery without an active mission close in too?
- The judgement calls marked [DEFAULT] in D73 and D74.
