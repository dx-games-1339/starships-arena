Role: Combat: Vanguard (`combatVanguard`)

Job: starts the fight, so that battles don't stall. Cares more about engaging than about the odds.

Depends on: no ally. Supply craft, when present, are its only way to recharge.

Build and energy: inexpensive ship, one or two C1 small or medium cannons, shield recommended, battery, no reactor. It fires at any hit chance, then recharges from a supplier.

Craft stats (relative to Self preserving, stats don't change Last stand):
- Caution: retreats and recharges sooner.
- Aggression: keeps attacking with worse odds and less energy.
- Opportunism: favours costlier targets.
- Focus: bonus for the previous goal.

Situations:
- Cost means hull plus all components. Danger: cost, weapons that reach it, enemies aiming at it, shots at it.
- Getting away depends on enemy cost against allied cost, its own share of allied cost, and distance to safety. The worse the first two, the shorter the distance that is dire.
- Counted: ships in the evaluation radius whose longest weapon reaches the other side; Vanguard always.
- Safe: at least 130% (lobby setting) of each enemy's longest range away.

Goals, by importance:
  Last stand: Critical - above zero when escape is hopeless; below with no enemy or nothing to escape
    Close in: target out of range, energy left
    Hold ground: stand and fight, or no energy
    Fight to the end: each weapon group
  Self preserving: Major - above zero outside safety with a bad balance; below when safe
    Retreat to safety: replaces; chooses by safety, allies, scouted area, recharge point, short way
    Covering fire: nearest enemy, not while recharging, waits its turn
  Power management: Major - above zero when recharging, or threatened and low
    Ceasefire: while recharging, drops the target of a weapon that is actually shooting (D84, D90)
    Spend down: nearest enemy, until the recharge threshold; held while recharging
    Go to recharge: supply or power draw marker, until recharged
    Wait behind allies: safe spot near allies, until recharged
  Attack: Strong - an enemy in the radius and not recharging
    Engage target: closes to fighting distance of the nearest enemy
    Fire: close first, then dangerous, then costly (opportunism)
  Seek contact: Nudge - no enemy seen
    Advance: toward the enemy deployment zone

Dead targets (D90): the fire tasks score +30 while the group shoots a counted-dead enemy, and such an enemy scores -60 as a target. No fire order ends because of the mark.

No marker tasks (deliberate).

New code: `sim/mind/role-vanguard.js`, role setting `safeRangeFraction`.

Approximations:
- Distance to safety is the worst single enemy's shortfall; overlapping ranges are ignored.
- Fighting distance is a fixed curve (peak 300u), not read from the ship's weapons.
- "Behind allies" is "near the allies and outside enemy range".
- Shots that hit and missed are not told apart.

## Danger zones (D53, D55, D56)

Self preserving also has In danger zone +5, Reactor bloom imminent +120, Currently recharging -25 and the task Avoid explosions. In a danger zone or under a Reactor Bloom threat its -100 shut-offs do not count. A craft has a danger zone only if it was fired at in the last 45 s. Avoid explosions prefers points far from the centres of all the zones the craft is in.
