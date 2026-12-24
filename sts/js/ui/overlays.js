/* Battlefield overlays (plan steps S47, S46a): a 2D canvas over the 3D view with the chosen craft's team markers, converter beams, a dim ring on offline craft
   (their "OFFLINE" tag is part of the craft label), and the chosen craft's evaluation radius and move line. With "Evaluation" on it also shows the chosen craft's last decision: the sample
   points and candidate enemies with their scores, where it decided and its reference target. It only reads the world.
   hit() finds what was drawn under a screen point, for the popups of ui/explain.js (S46b).
   What is listed and the map geometry are in view/fxMath.js. */
(function () {
  'use strict';
  const BEAM = '#39e6ff', OFFLINE_RING = 'rgba(150, 160, 176, .6)', OWN = 'rgba(255, 255, 255, .45)';
  const INK = '#e6eae6', DECIDED = '#e6b422';
  const DOT = 4, BEST_RING = 8, CANDIDATE_RING = 10, CROSS = 13, DIAMOND = 10, MOVED = 8;          // screen pixels
  const MARK_RING = 14, SHIP_SPOT = 16;
  // -100 red, 0 yellow, +100 green (the demo's scale)
  const scoreColour = s => 'hsl(' + Math.round(60 + 60 * Math.max(-1, Math.min(1, s / 100))) + ',75%,45%)';

  /** bf: the renderer (screenOf, teamColor, getShip). Returns { draw(world, pickedId, on, evaluation, marks, past), hit(x, y, touch, forClick), dispose() }.
      marks: map positions [x, y] to ring. hit gives the 'task|item' key of the map object there, or null. */
  STS.ui.createOverlays = function (stage, bf) {
    const M = STS.view.fxMath, canvas = STS.ui.h('canvas', { class: 'bf-overlay', 'aria-hidden': 'true' }), g = canvas.getContext('2d');
    stage.append(canvas);
    let w = 0, ht = 0, spots = [];              // what can be pointed at, rebuilt with every drawing
    function fit() {
      const ratio = window.devicePixelRatio || 1;
      w = stage.clientWidth; ht = stage.clientHeight;
      const pw = Math.round(w * ratio), ph = Math.round(ht * ratio);
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, w, ht);
      spots = [];
    }
    /** A label's box as a spot; the text is drawn left aligned with its baseline at y. */
    const labelBox = (key, label, x, y) => spots.push({ key, click: true, x0: x, y0: y - 10, x1: x + g.measureText(label).width, y1: y + 3 });
    function hit(x, y, touch, forClick) {
      let best = null, bd = Infinity;
      for (const s of spots) {
        if (forClick && !s.click) continue;
        // a dot or ship is measured from its centre; a label from its box, and loses against a dot right there
        const circle = s.r !== undefined, d = circle ? Math.hypot(x - s.x, y - s.y) : Math.hypot(Math.max(s.x0 - x, 0, x - s.x1), Math.max(s.y0 - y, 0, y - s.y1));
        const reach = circle ? (s.click ? (touch ? 18 : 8) : s.r) : (touch ? 14 : 2), rank = circle && s.click ? d : d + 4;
        if (d <= reach && rank < bd) { bd = rank; best = s.key; }
      }
      return best;
    }
    const project = points => points.map(p => bf.screenOf(p.x, p.y));
    function stroke(points, colour, width, dash) {
      g.strokeStyle = colour; g.lineWidth = width; g.setLineDash(dash || []);
      g.beginPath();
      let pen = false;
      for (const p of points) {
        if (!p) { pen = false; continue; }
        if (pen) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y);
        pen = true;
      }
      g.stroke();
    }
    function ring(p, radius, colour, width) {
      g.strokeStyle = colour; g.lineWidth = width; g.setLineDash([]);
      g.beginPath(); g.arc(p.x, p.y, radius, 0, 2 * Math.PI); g.stroke();
    }
    function text(label, x, y, colour) {
      g.lineWidth = 3; g.strokeStyle = 'rgba(0, 0, 0, .75)'; g.setLineDash([]); g.strokeText(label, x, y);
      g.fillStyle = colour; g.fillText(label, x, y);
    }
    /** The last decision of the chosen craft, at the positions it was made with. */
    function drawEvaluation(view, craftNow) {
      const screen = pos => bf.screenOf(pos[0], pos[1]), rows = new Map();
      stroke(project(M.circlePoints(view.at[0], view.at[1], view.radius, 96)), DECIDED, 1.5, [8, 6]);
      g.font = '11px system-ui, sans-serif'; g.textAlign = 'left';
      for (const it of view.items) {
        const p = screen(it.pos);
        if (!p) continue;
        if (it.kind === 'points') {
          g.fillStyle = scoreColour(it.score); g.beginPath(); g.arc(p.x, p.y, DOT, 0, 2 * Math.PI); g.fill();
          if (it.best) ring(p, BEST_RING, INK, 2);
          spots.push({ key: it.key, click: true, x: p.x, y: p.y, r: DOT });
          labelBox(it.key, it.score.toFixed(2), p.x + 7, p.y - 6);
          text(it.score.toFixed(2), p.x + 7, p.y - 6, INK);
        } else {                                  // several weapon groups can score one enemy: a line for each different score
          if (it.best) ring(p, CANDIDATE_RING, scoreColour(it.score), 2);
          const shown = rows.get(it.id) || new Set(), label = 'cand ' + it.score.toFixed(2);
          rows.set(it.id, shown);
          spots.push({ key: it.key, click: false, x: p.x, y: p.y, r: SHIP_SPOT });     // hover only: a click on the ship chooses it
          if (shown.has(label)) continue;
          labelBox(it.key, label, p.x - 20, p.y + 28 + 13 * shown.size);
          text(label, p.x - 20, p.y + 28 + 13 * shown.size, scoreColour(it.score));
          shown.add(label);
        }
      }
      const at = screen(view.at), now = screen([craftNow.x, craftNow.y]);
      if (at && now && Math.hypot(at.x - now.x, at.y - now.y) > MOVED) {
        ring(at, BEST_RING, DECIDED, 2);
        stroke([{ x: at.x - CROSS, y: at.y }, { x: at.x + CROSS, y: at.y }, null, { x: at.x, y: at.y - CROSS }, { x: at.x, y: at.y + CROSS }], DECIDED, 2);
        text('decided here', at.x + 10, at.y + 18, DECIDED);
      }
      const ref = view.refTarget && screen(view.refTarget.pos);
      if (ref) {
        const d = DIAMOND;
        stroke([{ x: ref.x, y: ref.y - d }, { x: ref.x + d, y: ref.y }, { x: ref.x, y: ref.y + d }, { x: ref.x - d, y: ref.y }, { x: ref.x, y: ref.y - d }], INK, 1.5);
        text('ref', ref.x - d - 16, ref.y - d, INK);
      }
    }
    /** past: the chosen earlier decision (S46c), drawn instead of the latest and without enemy positions. */
    function draw(world, pickedId, on, evaluation, marks, past) {
      fit();
      const picked = world.byId.get(pickedId);
      const latest = picked && picked.mind && picked.condition !== 'destroyed' ? picked.mind.traces[picked.mind.traces.length - 1] : null;
      const trace = evaluation && picked ? past || latest : null;
      if (on) drawWorld(world, picked, !trace);
      if (trace) drawEvaluation(STS.mind.mapItems(trace, { historical: !!past }), bf.getShip(picked.id) || picked);
      for (const pos of marks || []) {
        const p = bf.screenOf(pos[0], pos[1]);
        if (p) ring(p, MARK_RING, DECIDED, 3);
      }
    }
    /** currentRadius: false when the decision's own radius circle is drawn instead. */
    function drawWorld(world, picked, currentRadius) {
      // where a craft was last drawn (between two ticks), so lines stay on the model
      const at = c => bf.getShip(c.id) || c, byId = id => world.byId.get(id);
      // the markers of the chosen craft's team; none with no craft chosen
      g.font = '12px system-ui, sans-serif'; g.textAlign = 'center';
      for (const m of picked ? M.overlayMarkers(world, picked.team) : []) {
        const ring = project(M.circlePoints(m.x, m.y, m.range)), colour = bf.teamColor(m.team), spot = M.labelSpot(ring, w, ht);
        stroke(ring, colour, 1.2, [7, 5]);
        if (spot) { g.fillStyle = colour; g.fillText(m.name + ' \u00b7 ' + m.secondsLeft + ' s', spot.x, spot.y); }
      }
      for (const b of M.overlayBeams(world)) stroke(project(M.linePoints(at(byId(b.from)), at(byId(b.to)))), BEAM, 1.4, b.solid ? null : [6, 5]);
      for (const c of world.crafts) {
        if (c.condition === 'destroyed' || !STS.sim.isOffline(world, c)) continue;
        const s = at(c), p = bf.screenOf(s.x, s.y);
        if (!p) continue;
        g.strokeStyle = OFFLINE_RING; g.lineWidth = 3; g.setLineDash([]);
        g.beginPath(); g.arc(p.x, p.y, 18, 0, 2 * Math.PI); g.stroke();
      }
      if (!picked || picked.condition === 'destroyed') return;
      const s = at(picked);
      if (picked.mind && currentRadius) stroke(project(M.circlePoints(s.x, s.y, picked.mind.settings.evaluationRadius, 96)), OWN, 1);
      if (picked.dest) {
        const line = project(M.linePoints(s, picked.dest)), end = line[line.length - 1];
        stroke(line, bf.teamColor(picked.team), 1.5);
        if (end) stroke([{ x: end.x - 5, y: end.y }, { x: end.x, y: end.y - 5 }, { x: end.x + 5, y: end.y }, { x: end.x, y: end.y + 5 }, { x: end.x - 5, y: end.y }], bf.teamColor(picked.team), 1.5);
      }
    }
    return { draw, hit, dispose: () => canvas.remove() };
  };
})();
