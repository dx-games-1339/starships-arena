/* Markers: the team-shared points on the map (plan step S21; spec 7; demo addMarker, knownMarkers, SETS). Pure. */
(function (root) {
  'use strict';
  const STS = root.STS = root.STS || {}, mind = STS.mind, sim = STS.sim;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  /** opts: { range, value, lifetime (s), assignees, targetId }. The defaults are the decision data's constants. */
  function addMarker(world, craft, type, pos, opts = {}) {
    const d = mind.data(), c = d.constants, def = d.markerTypes[type];
    if (!def) throw new Error('unknown marker type ' + type);
    if (!def.implemented) throw new Error('marker type not implemented: ' + type);
    const or = (v, fallback) => (v != null ? v : fallback);
    const m = { id: 'mk' + (++world.markerSeq), type, pos: pos.slice(), range: or(opts.range, c.markerRange), value: or(opts.value, c.markerSafeValue),
      side: craft.team, craftId: craft.id, creatorAuthority: craft.mind.settings.authority, assignees: (opts.assignees || []).slice(),
      placedTick: world.tick, deadlineTick: world.tick + Math.round(or(opts.lifetime, c.markerLifetimeSeconds) / world.dt) };
    if (opts.targetId != null) m.targetId = opts.targetId;
    world.markers.push(m);
    world.events.emit('MarkerPlaced', { markerId: m.id, markerType: type, craftId: craft.id, team: m.side, x: m.pos[0], y: m.pos[1], range: m.range });
    return m;
  }

  /** The own side's live markers whose area reaches into the radius, even by a single point. */
  const knownMarkers = (world, craft, radius) => world.markers.filter(m => m.side === craft.team && world.tick < m.deadlineTick && dist([craft.x, craft.y], m.pos) <= radius + m.range);

  /** A marker its craft is done with leaves the map at once; it is reported like an expired one. */
  function removeMarker(world, marker) {
    world.markers = world.markers.filter(m => m !== marker);
    world.events.emit('MarkerExpired', { markerId: marker.id, markerType: marker.type, team: marker.side });
  }

  function expireMarkers(world) {
    const gone = world.markers.filter(m => world.tick >= m.deadlineTick);
    if (!gone.length) return;
    world.markers = world.markers.filter(m => world.tick < m.deadlineTick);
    for (const m of gone) world.events.emit('MarkerExpired', { markerId: m.id, markerType: m.type, team: m.side });
  }
  sim.preSteps.push(expireMarkers);

  const ofType = type => ctx => ctx.markers.filter(m => m.type === type);
  mind.registerSets({ safeMarkers: ofType('scoutedSafe'), positionMarkers: ofType('takePosition'), knownPowerDrawMarkers: ofType('powerDraw'),
    powerDrawMarkers: ctx => ctx.markers.filter(m => m.type === 'powerDraw' && m.assignees.includes(ctx.craft.id)) });
  Object.assign(mind, { addMarker, removeMarker, knownMarkers, expireMarkers });
})(typeof globalThis !== 'undefined' ? globalThis : window);
