# Group settings and exposed settings

## Done
- New settings, each starting at the old fixed number: wake `pulseSpeed` 11, `pulseDensity` 0.45, `flow` 0.2; forks `crackle` 0.4, `strike` 0.18; bowwave `swayRate` 9; wakesparks `twinkle` 9.
- Group settings per phase (`groups` in a projectile): `GROUP_ROWS`, the tags and `applyGroups` are in `data/projectile-format.js`. Stored values are never changed. `view/effects.js` applies them to the shot, the charge and ship hits; rocks get the projectile without them.
- A new setting of an effect type joins a group only when it is tagged there. Colour settings join by themselves (not `heat`, `hole`).

## Choices to check (owner)
1. Mote twinkle and bow wave sway count as Frequency, not Motion speed.
2. Size changes element sizes (widths, radii, lengths, jaggedness, a wake's start behind the neck). It leaves placement: offsets, wave size, side offset, spread, the spark ring, least widths on screen.
3. Brightness above 1 mixes colours towards white.
4. Particles have no opacity setting; Opacity moves their `bright`.
5. Hue range -180 to 180; Saturation, Brightness, Opacity 0 to 2; Motion 0 to 3; Frequency, Particle speed, Size, Amount 0.1 to 3.

## Fork slots and Amount (calculated, not seen)
256 forks are kept per path effect. With Neon 6 (one per 7 units x K) a flight keeps every fork while flight length x Amount <= 1792 x K units. Close to the camera (K near 1) and on long shots, a higher Amount drops the oldest forks first. The wake strands, which carry the long visible trail, are not affected.

## Still fixed numbers in Neon 6's effects (not exposed)
| Effect | Numbers |
|---|---|
| wake | how it leaves the head (9 / 4 units); small waves dying out with distance; wave growth with age 0.8; writhe frequency 1.5 and depth 0.4; curl 0.25, its frequency 2.4 and when it sets in 0.1 to 0.7; coil opening with age; pulse sharpness 4 and contrast 2.2 / 0.6; colour change times; widening 0.5 or narrowing 0.4 with age; fade-out from 0.6 of life; fade-in 1.5 units; when it breaks up 0.15 to 0.75 |
| forks | two branches, their lean 0.7 / -0.5, length 0.4 and jaggedness 0.6; glow width x4, strength 0.25 and least width x3; line width 0.04, taper 0.7; size spread 0.6 to 1.2; fade from 0.5 of life; head root position |
| wakesparks | spawn spread 1.3; ring thickness 0.45 to 1; size spread 0.08 to 0.24; twinkle depth 0.3; fade from 0.7 of life; shrink 0.4; flare size 1.8 and length 0.25 |
| neck | wave ramp 2.25 units; growth from the muzzle; end fades; colour change over 0.7 |
| bowwave | dome opening 0.85 rad; rim sharpness 1.6; lower fade 0.45 |
| plasmacore | white centre falloff 0.7 |
| halo | size flicker rate 18; inner flash colour #fff2dc (Hue shift does not reach it) |
| smoke, particles | scatter start 0.05; puff start size 0.4 |
| shared | ribbon grain and breakup pattern; 0.25 s head fade after the shot ends |

Point counts, fork slots, spark pool (6000) are capacity limits: not exposed without the owner's word.
