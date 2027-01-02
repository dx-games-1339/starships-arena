# Plan: split the Neon bolt effect into reusable components

Status: steps 1 to 4 done. Step 5 stopped at its limit: `particles` can emit per distance flown, but Neon 5 keeps `wakesparks` (a volley fills the particle pool).

## Goal

Turn the `neonbolt` travel effect (`sts/js/view/boltFx.js`) into components that any projectile can use, with Neon 5 rebuilt from them and looking as it does now.

## Rules for every step

- One step at a time. The game works and `npm test` passes at the end of each.
- Neon 5 looks the same after every step, except where the step says otherwise. Compare it in the Projectiles preview at 250, 800 and 2000 u.
- All components of one shot share one recorded flight path and one set of strand samples.
- Every new script goes in `sts/index.html` and, if tests need it, in `sts/tests.html` and the Node guard in `sts/js/tests/tests.js`.
- After changing effect settings or projectile files, run `npm run projectiles`.
- The browser check (`tools/browser-check.py`) applies to drawing changes. Run it unless the owner says to skip it.

## Step 1: shared flight path (no visual change)

- New `sts/js/view/flightPath.js`: record points by distance flown (position, time, strength, direction), thin them when full, drop expired ones, and sample any distance along the path.
- Move the strand sampling there (fine near the head, coarser further back).
- One instance per shot. It keeps points as long as its longest-lived user needs.
- `boltFx.js` uses it in place of its own `path`, `lay` and `sample`.
- Keep the module free of three.js drawing so that it can be unit tested.

Done when: tests cover sampling, expiry and thinning, sample places do not slide as the shot moves, and Neon 5 is unchanged.

## Step 2: wake strand, bow wave and arcs

New travel effects, each with its own colours and shape settings:

| Type (proposed name) | Settings | Notes |
|---|---|---|
| `wake` | start, middle and end colours; width and opacity when hot and cooled; heat time; lifetime; wave size and length; writhe; side offset; grain; minimum width; seed | One strand per effect |
| `bowwave` | radius, position ahead, strength, colour, pulse | One dome per effect |
| `arcs` | mode (on head or left on path), count or spacing, length, life, changes per second, waviness, blending, core and glow colours | |

- `neonbolt` draws its strands, domes and arcs through the same modules, so there is only one copy of the code.
- Add the types to `data/projectile-format.js` and update the list of effect types in `tests/projectile-tests.js`.

Done when: each type can be added to any projectile in the editor, works alone, and frees its shot slot after it has faded.

## Step 3: core, hot neck and halos

- New `plasmacore` effect: the spheroids, with a colour and size for each.
- New `neck` effect: the short wavy streak carried on the head. Neon 5 uses two.
- Replace the four built-in halo sprites with `halo` effects. `halo` has no size jitter like the current one, so either add an optional jitter (off by default) or accept the difference.
- The strands currently fade in where the neck fades out. Make that a `wake` setting (start distance behind the head), so that a strand also works without a neck.

Done when: every visible part except the sparks has its own effect type.

## Step 4: rebuild Neon 5 and remove `neonbolt`

- Rewrite `sts/projectiles/neon_5.json` with the new effects.
- Convert saved and imported projectiles that use `neonbolt` when they are read, keeping tuned values. Old files must not be refused.
- Sparks still need a home until step 5: move them to a small `wakesparks` effect.
- Remove the `neonbolt` type and whatever is left of `boltFx.js`.

Done when: an old saved Neon 5 loads with its tuned values, tests cover the conversion, and no standard projectile uses `neonbolt`.

## Step 5: move the sparks to `particles`

- **Check first:** the size of the shared particle pool and what happens when it is full. At 200 u/s and size factor 1, one shot leaves about 400 sparks a second for 10 s, or about 4000 alive.
- Add emission per distance flown to `particles`, spread evenly along the frame's movement. The default stays per second, so other projectiles do not change.
- Replace `wakesparks` with a `particles` effect and remove it, including its conversion target from step 4.

Done when: a volley of Neon 5 shots does not starve other particle effects. If it would, stop here and keep `wakesparks`.

## Performance check

Current cost, measured headless with a stand-in for three.js: about 3.2 ms per shot per frame. Measure again after steps 1, 2 and 4, in the same way and in a real browser with a volley of shots. No step should make it noticeably worse.

## Open questions for the owner

1. Are the proposed type names right?
2. Is a small change in the halo flicker acceptable (step 3)?
3. May Neon 5 spark density be lowered if the particle pool is too small (step 5)?
