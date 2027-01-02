# Projectile constructor: implementation plan (version 2)

Goal: the game's **Constructor > Projectiles** tab builds projectiles the way Scaling Arena does (fixed properties plus five phases of effects), with a four-view preview and JSON export.

Arena reference: `scaling_arena_.html` (uploaded 2026-12-27).

## Owner decisions

| # | Decision |
|---|---|
| P1 | A projectile does **not** carry speed, cooldown, hit chance or range. Combat stats stay on weapons. |
| P2 | The simulation gets a **charge stage** before a shot, and weapons get a **charge time** stat. Every current weapon has 0 s. |
| P3 | **Standard** projectiles are stored in **their own folder**. Projectiles are removed from Game Balance. |
| P4 | The preview shows **four views at once**: shooter and target 250 u apart, 800 u apart, 2000 u apart, and a view over the target's shoulder towards the shooter. |
| P5 | **Custom** projectiles are stored in **browser storage**, separate from Game Balance. A new projectile is saved there by default. |
| P6 | The tab has JSON **export and import** for custom projectiles. Export always writes **all of them in one file**; there is no single-projectile export. |
| P7 | **Smoke speed** is stored as a flat value in u/s, never as a multiple of projectile speed. |
| P8 | A charging weapon **consumes energy over the charge time**, at a charge consumption rate that will be a weapon stat. Energy spent on a charge is not refunded if the target is lost. |

## Assumptions (change any before the step that uses it)

| # | Assumption | Step |
|---|---|---|
| A1 | Folder: `sts/projectiles/<id>.json`, bundled into `js/data/projectile-files.js`. The generated script ships with the game. | 3 |
| A2 | `npm run serve` regenerates the script on start, so a file added to the folder needs only a restart. `npm run projectiles` is needed only to open `index.html` from disk after changing the folder. | 3 |
| A3 | The standard projectiles are the game's two, `small_cannon` and `medium_cannon`. They keep these ids. | 2 |
| A4 | Miss rays and effect-scale limits stay on weapons. These fields are ignored when an Arena file is imported. | 1 |
| A5 | Shot flight rules (`rules.projectile`: flight times, miss spread) are simulation rules and stay in Game Balance. | 11 |
| A6 | The shoulder view uses the 800 u pair by default and can be switched to 250 u or 2000 u. | 5 |
| A7 | The preview is scripted, not simulated, so it can fire at 2000 u, beyond every weapon's range. | 4 |
| A8 | The Arena's Beam is not built from phases and is left out. | 1 |
| A10 | Deploy also regenerates the script. The deploy workflow named in the README is not in the archive, so this waits until it is supplied. | 3 |
| A11 | Every change to a custom projectile is saved at once; there is no Save button. | 14 |
| A12 | A standard projectile can be tuned. The change is saved in the browser over the standard one, is included in export, and **Reset** restores the original. Standard ones cannot be deleted or renamed. | 14 |
| A13 | Export contains custom projectiles and tuned standard ones, not untouched standard ones. | 16 |
| A14 | Import adds to what is there and deletes nothing. If a projectile in the file would overwrite a saved one, the tab asks first. | 16 |
| A15 | Step 12 adds the charge consumption rate (energy per second), 0 on all current weapons. | 12 |
| A16 | Shot energy is still taken when the shot leaves, on top of the energy spent charging. | 12 |
| A17 | Spent charge energy is not refunded on any cancel, not only on target loss. A charge that runs out of energy is cancelled. | 12 |

### Browser storage

- It belongs to one browser on one device. Other players do not see your custom projectiles, and clearing site data deletes them. Export is the backup.
- Resetting Game Balance leaves projectiles alone.
- A stored projectile that fails validation is skipped with a notice; the others still load, and its data is not erased.
- If the browser refuses to save, the tab says so.
- A weapon pointing to a projectile that is missing is drawn with a standard one.

### Charge rules (A9, used in steps 12 and 13)

- Charging starts when the aim is finished and nothing holds the shot (range, order limits, energy).
- It lasts exactly the weapon's charge time, with no random variation.
- Changing or losing the target, going offline, switching the weapon off, or damage that disarms the craft cancels it.
- When it ends, the same hold checks run again. If one fails, the charge is lost and the weapon goes back to ready.
- Charge energy is consumed while charging, at the weapon's charge consumption rate, and is never refunded (P8, A17).
- Shot energy, hit roll, visibility penalty and cooldown all apply when the shot leaves, not when charging starts (A16).
- With charge time 0 there is no charge stage, and a battle plays out exactly as it does now.

The weapon's charge time sets how long charging takes. The projectile's pre-launch phase is what is drawn during it, fitted to that length. With 0 s nothing from the pre-launch phase is drawn in battle.

## How each step is run

- About 4 minutes of Claude's working time per step.
- Each step ends with `npm test` passing and the game playable.
- Each delivery: the full project archive, changed files, how to test, and an updated `NEXT-STEP.md`.
- Targeted browser checks are part of a step. The full `tools/browser-check.py` run takes several minutes and is extra, at the end of each phase.
- Start the next step from the latest archive.

## Phase A: projectile data

**Step 1. Format.** New `js/data/projectile-format.js`: effect definitions, defaults and validation for the seven types the cannons use (particles, smoke, multi-emitter smoke, halo, ribbon, heat, hole). Copy the Arena file into `docs/reference/`.
*Done when:* tests accept valid projectiles and reject bad ones with a reason.

**Step 2. Convert the two cannons.** Port the Arena's `migrateLegacy`. Write `small_cannon.json` and `medium_cannon.json` from the game's current values, not the Arena's (Cannon 1 has a different heat colour).
*Done when:* both files validate and a test confirms the converted numbers.

**Step 3. Library.** `tools/projectiles.js`, the generated script, regeneration in `npm run serve`, and a projectile library that reads both the standard files and browser storage. Load order in `index.html`, `tests.html` and `tools/load.js`.
*Done when:* the game loads both projectiles from the library, a stored test projectile survives a reload, and `npm test` fails if the generated script is out of date. The renderer does not use the library yet.

## Phase B: preview

Built before the renderer changes, so that old and new looks can be compared in it.

**Step 4. One stage.** Projectiles tab with a projectile picker, shooter and target, and a Fire button. Outcomes: shield hit, hull entry, entry and exit, miss. A "fire as" weapon picker sets the flight speed.
*Done when:* all four outcomes play with the current looks.

**Step 5. Four views.** 250 u, 800 u, 2000 u and the shoulder view, drawn by one renderer in four parts of the canvas. Each view needs its own effects engine, because effect size depends on camera distance. Smaller particle pools per view.
*Done when:* one Fire plays in all four.

**Step 6. Finish the stage.** Distortion and bloom per view, loop, pause, slow motion, target shield on or off, phone layout (columns stay side by side: owner). Loop is the auto-fire added after step 5.
*Done when:* checked in Chromium at desktop and phone sizes.

## Phase C: the renderer plays phases

The old settings stay until step 11, so the game keeps working while phases move across one at a time.

**Step 7. Launch: flashes and particles.** New phase player for halo and particle effects.
**Step 8. Launch: smoke.** Single and multi-emitter smoke. Single-emitter speed is read as u/s (P7).
**Step 9. Travel.** Halos and ribbon trails on the flying shot.
**Step 10. Contact and exit.** Hull hits, pass-through and asteroid hits. Smoke travel grows with K (D45, already built for all smoke).

*Done when (7 to 10):* each phase looks the same as before in the four views, with before and after screenshots.

**Step 11. Lasting effects and cleanup.** Scorch marks and asteroid heating read from phases, using the first matching effect. The only effect a hull has of its own is the damage ray (D46). Rocks without a heat effect use the standard one. Remove `view.weaponFx` from the game and from Game Balance. A weapon's look list comes from the library, custom projectiles included. Old balance files are refused (M6); an unknown look falls back to a standard one.
*Done when:* no code reads the old settings.

## Phase D: charge stage

**Step 12. Simulation.** `chargeTime: 0` and a charge consumption rate of 0 on all six weapons, a `charging` weapon state, `ChargeStarted` and `ChargeCancelled` events, the rules above.
*Done when:* tests cover each cancel case and the energy spent over a charge, and a seeded battle with 0 s is identical to one from before the change.

**Step 13. The rest of the game.** Weapon panel phase and progress bar, weapon stats, combat log, AI inputs that read weapon state, spec section 8 and `docs/ed/DECISIONS.md`.
*Done when:* a test weapon with 3 s charge shows its progress in battle.

## Phase E: constructor

**Step 14. Manage projectiles.** Select, new, duplicate, rename, delete (custom), reset (standard); fixed properties (core, light). New and changed projectiles are saved to browser storage.
**Step 15. Phase editor.** Add, remove, reorder and duplicate effects; controls generated from the definitions; the preview follows each change.
**Step 16. Export and import.** **Export all** writes one JSON file with every custom projectile. **Import** reads that file, and also an Arena export with phases. Old balance files and old flat Arena files are not read (M6; owner). A bad entry is reported by name and the good ones are still imported.

*Done when (14 to 16):* a new projectile is still there after a reload, can be assigned to a weapon, and Export all followed by Import on an empty browser restores every projectile with the same values.

## Phase F: the remaining Arena effects

**Step 17. Pre-launch playback.** Play the pre-launch phase while a weapon charges, in battle and preview; stop it on cancel. Preview gets a charge time field.
**Step 18. Light rays and expanding rings.**
**Step 19. Accumulation ball and inflow particles.**
**Step 20. Lightning arcs and heat-wave lens spheres.** Done.

*Done when (18 to 20):* each type works in the editor and preview, has upper limits, and follows the automatic quality reduction. The Arena's Riptide and Hydra import without losing effects after step 20.

**Step 21. Close.** Full browser check, a heavy-effects test on a phone-sized screen, README, documentation and handoff notes. Done.

## Risks

| Risk | Handling |
|---|---|
| Converted looks differ on screen although the numbers match | Screenshot comparison in steps 7 to 10 |
| Four views are too slow on phones | Smaller pools, post-processing off at low quality (steps 5 and 6) |
| A projectile with huge effect counts stalls a battle | Hard limits in the format (step 1) and quality reduction |
| A step runs over 4 minutes | Split it and record the remainder in `NEXT-STEP.md`; steps 5, 10, 11 and 12 are the likeliest |
