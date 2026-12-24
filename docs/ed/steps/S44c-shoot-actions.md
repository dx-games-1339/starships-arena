# S44c — Shoot actions
**Phase F Actions · Needs:** S44b · **Size:** about 160 lines + 18 tests

## Read
`ACTIONS.md`. `sim/weapons.js` (all), `sim/actions.js`, `mind/state.js` and `inputs-*.js` where `shotLog` and weapon targets are read.
## Do
* `shoot`, `shootAtDistance`, `shootAtHitChance`, `shootTimes`, `shootUntilHits`: one implementation with optional limits. Gates sit on the weapon (`holdRange`, new `minChance` in `tryFire`); clear them when the action goes. Aim continues while a gate holds fire. `shootTimes` counts `ShotFired`, `shootUntilHits` counts hits of this weapon arriving on this target. A projectile in flight stays when the action ends.
* Remove "target is not an enemy" from `assignTarget`; refuse the craft itself. Planners still offer only their own candidate sets. Check that inputs counting shots or targets do not mistake friendly fire for enemy fire; test each one you change.
* `assignees(world, craft, type)`: every weapon; unavailable with a reason when weapons are off or the weapon is switched off. Range, chance or energy never make it unavailable.
Tests (`ED S44c`): each limit with exact numbers; two weapons with different targets; target destroyed removes; offline keeps the target and resumes; an ally can be hit and damaged; AI never picks an ally; Y validation (distance > 0, chance 0..100, counts are integers >= 1).
## Close
`node tools/ed-closeout.js S44c "shoot actions, friendly fire allowed" "tasks not moved yet"`
