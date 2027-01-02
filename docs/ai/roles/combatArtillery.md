Role: Combat: Artillery (`combatArtillery`)

Job: constant pressure from a safe position, so the enemy must advance or lose over time.

Depends on: frontline when close to the fight; a power source for heavy artillery. It notices supplier ships (energy sources) within its evaluation radius (D82).

Build and energy: long range weapons, no or weak shield, any energy system. Heavy and light differ by equipment and cost.

Situations:
- Danger: no ally in between and an enemy within 1.5x its weapon range.
- Energy: Power management draws only when the craft cannot pay for one shot (owner, 30 December 2026).
- Dire: enemy cost 3x allied, scaled by caution.
- What wins depends on degree of danger, energy and target; Focus favours the last goal.

Goals: Self preserving Major; Power management Strong, then Critical; Bombard Strong; Stand by Nudge.
  Self preserving: Retreat, Defensive fire
  Power management: Go recharge at a source, Go recharge, Restore in place (generation), Fire
  Bombard: Hold firing position, Take firing position, Fire (enemy artillery first, then preferred cost)
  Stand by: Go to standby spot

Fire orders carry 85% of the longest weapon range ("Fire range fraction", owner, 30 December 2026).

Firing band (owner, 30 December 2026): with the nearest enemy at 0.6 to 1.0 of the standoff distance ("Standoff fraction" 0.85 of the longest
weapon range) the craft holds still and takes no new firing position. A target beyond weapon range scores -100.

Energy sources (owner, D82): a craft with a Generator or Delivery role tag. Take firing position favours points near an allied one.
When one stands in a Power draw area or supply zone, Go recharge at a source keeps 90u from it (Keep distance), and the sampled Go
recharge is held (-100). It follows that craft until recharged, also if it leaves the area.

Dead targets (D90): the fire tasks score +30 while the group shoots a counted-dead enemy, and such an enemy scores -60 as a target. No fire order ends because of the mark.

Markers: none (chosen by Claude, delegated).

Set by Claude, delegated: all task, point and target numbers; screening width 250u; a screened enemy counts 1.3x farther;
"similar range" is at least 0.8 of own; preferred target cost 300.

Approximations: "main weapon" is the longest ranged one; hit chance stands for firing distance choice only for targets;
only power sources inside the evaluation radius are chosen as destinations; a source's converter is not checked.

## Danger zones (D53, D55, D56)

Self preserving also has In danger zone +5, Reactor bloom imminent +120, Currently recharging -25 and the task Avoid explosions. In a danger zone or under a Reactor Bloom threat its -100 shut-offs do not count. A craft has a danger zone only if it was fired at in the last 45 s. Avoid explosions prefers points far from the centres of all the zones the craft is in.
