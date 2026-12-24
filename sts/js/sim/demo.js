/* The demo (menu: Launch Demo): a pre-defined match start on the 2000 x 2000 Demo Arena with random craft positions and random craft loadouts.
   Pure and seeded (no DOM, no Math.random, no Date): the same seed always gives the same start, so a demo can be replayed and tested.
   Loaded after deploy.js. createBattle(seed) returns the same battle object that STS.deploy.buildBattle gives (STS.state.battle), plus demo: true and demoSeed.
     Two AI players, "Alpha" (team 0, left strip) and "Bravo" (team 1, right strip), each with the standard budget (1,000).
     Fleet: 4 to 7 craft (more fit when the roll favours cheap loadouts); every craft is a hull of deploy.demoHulls (Firefly about 2 in 3, else Raptor) with a random legal loadout of deploy.demoParts:
     at least one weapon, at most one shield, nothing that does not fit the slots; the fleet never costs more than the budget.
     Every craft has the default role.
     Positions: random inside the player's deployment strip, never overlapping a team mate, always fully inside the strip (resolvePosition); heading faces the enemy strip. */
(function (root) {
  'use strict';
  const STS = root.STS = root.STS || {};
  const D = () => STS.data;
  const pick = (r, list) => list[Math.floor(r() * list.length) % list.length];

  /** A hull id drawn by the weights of deploy.demoHulls (one draw). */
  function pickHull(r) {
    const list = Object.entries(D().deploy.demoHulls);
    let roll = r() * list.reduce((s, x) => s + x[1], 0);
    for (const [id, w] of list) { roll -= w; if (roll < 0) return id; }
    return list[list.length - 1][0];
  }
  /** A random legal loadout for the hull: at least one weapon, at most one shield, everything fits the slots. */
  function loadout(r, hullId) {
    const { weapons, shields } = D().deploy.demoParts, out = [];
    const fits = id => STS.rules.placeSlots(hullId, out.concat(id)).fits;
    out.push(pick(r, weapons.filter(fits)));                                            // the first item is always a weapon
    if (r() < 0.65) { const s = shields.filter(fits); if (s.length) out.push(pick(r, s)); }
    for (let o = weapons.filter(fits); o.length && r() < 0.8; o = weapons.filter(fits)) out.push(pick(r, o));
    return out;
  }
  /** A roster of 4 to 7 random craft within `budget`. */
  function roster(r, budget) {
    const want = 4 + Math.floor(r() * 4), crafts = []; let spent = 0;
    const low = list => Math.min(...list.map(x => x.cost));                             // cheapest armed craft of the demo hulls
    const cheapest = low(Object.keys(D().deploy.demoHulls).map(id => D().hulls[id])) + low(D().deploy.demoParts.weapons.map(id => D().weapons[id]));
    for (let i = 0; i < want * 12 && crafts.length < want; i++) {
      const hull = pickHull(r), c = { id: 'c' + (crafts.length + 1), hull, equipment: loadout(r, hull), config: STS.fleet.defaultConfig() };
      const room = budget - spent - Math.max(0, 3 - crafts.length) * cheapest;          // leaves enough for 4 craft in all
      if (crafts.length < 4) while (c.equipment.length > 1 && STS.rules.validateCraft(c).cost > room) c.equipment.pop();
      const cost = STS.rules.validateCraft(c).cost;
      if (cost > room) continue;                                                        // too expensive: roll another craft
      crafts.push(c); spent += cost;
    }
    return crafts;
  }
  /** Random non-overlapping spots in the strip of player `idx`. A craft that finds no room after many tries is left out (never happens with these sizes). */
  function place(r, map, idx, crafts) {
    const zone = STS.mapdef.deploymentZones(map)[idx], heading = STS.mapdef.startHeading(map, idx), placed = [];
    for (const c of crafts) {
      for (let t = 0; t < 60; t++) {
        const spot = STS.deploy.resolvePosition(zone, placed, c, { x: zone.x + r() * zone.w, y: zone.y + r() * zone.h });
        if (spot) { placed.push({ id: c.id, hull: c.hull, x: spot.x, y: spot.y, heading }); break; }
      }
    }
    return placed;
  }
  function createBattle(seed) {
    const r = STS.mapdef.rng(seed >>> 0), map = D().maps.demo, budget = D().rules.budget;
    const match = { mapId: map.id, players: [{ id: 'p1', name: 'Alpha', kind: 'ai', budget }, { id: 'p2', name: 'Bravo', kind: 'ai', budget }] };
    const rosters = {}, placements = {};
    match.players.forEach((p, i) => { rosters[p.id] = roster(r, budget); placements[p.id] = place(r, map, i, rosters[p.id]); rosters[p.id] = rosters[p.id].filter(c => placements[p.id].some(q => q.id === c.id)); });
    const battle = STS.deploy.buildBattle(match, map, { stage: 'done', ready: { p1: true, p2: true }, rosters, placements });
    return Object.assign(battle, { demo: true, demoSeed: seed >>> 0 });
  }
  STS.demo = { createBattle, loadout, roster, place };
})(typeof globalThis !== 'undefined' ? globalThis : window);
