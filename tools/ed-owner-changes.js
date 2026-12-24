'use strict';
/* ed-owner-changes.js: the owner's changes to the demo's data, applied by ed-extract-data.js. The demo stays untouched.
   Every number written here is a DEFAULT: all of them are role constants and editable in the lobby (DECISIONS R1).
   apply(data) changes a plain copy of the data and returns a list of what it did; it throws when the demo no longer has what a change expects. */
const SHIELD_DAMAGE = { engage: -1, withdraw: 1 };   // goal id -> sign of the "have no shield" value
// Roles the demo does not have. They have no goals; `settings` are the role values the engine reads for every craft.
const ADDED_ROLES = {
  idle: { name: 'Idle', settings: {} },
};
const ROLE_TEXT = {   // role id -> [hint, needs]; give a role its hint when it becomes playable
  idle: ['Does nothing by itself; command it in debug mode.'],
  scout: ['Scouts ahead, marks safe places and attacks at its preferred range.'],
  frontline: ['Fights at its preferred range when the odds are good, falls back when they are not.', ['weapon']],
  skirmisher: ['Keeps enemies near the edge of its shortest weapon range and takes long shots from there.', ['weapon']],
  combatDetachment: ['Advances as a group from one marked position to the next and fires from there.', ['weapon']], 
  combatScreening: ['Guards a high value ally from a cover zone and moves to meet enemies before they can hit it.', ['weapon']], combatAdvanced: [null, ['weapon']],
  supplyGenerator: ['Marks a power draw area around itself and charges low allies with its Energy Converters.', ['converter']], supplyDelivery: ['Marks a supply zone near allies low on energy, flies there, charges them and returns to restock.', ['converter']]
};
function apply(data) {
  const log = [], need = (x, what) => { if (!x) throw new Error('owner change: not found: ' + what); return x; };
  const clone = o => JSON.parse(JSON.stringify(o));
  // 2. "Own hull damage" becomes a shield curve (same points); craft without a shield get a flat factor.
  for (const [gid, sign] of Object.entries(SHIELD_DAMAGE)) {
    const goal = need(data.goals[gid], 'goal ' + gid), i = goal.factors.findIndex(f => f.input === 'craft.hpFraction');
    need(i >= 0, gid + ' hull damage factor');
    const old = goal.factors[i];
    goal.factors.splice(i, 1,
      { id: 'shield', label: 'Own shield', kind: 'curveOf', input: 'craft.shieldFraction', points: clone(old.points) },
      { id: 'noShield', label: 'Have no shield', kind: 'flat', input: 'craft.hasNoShield', value: sign * 25 });
    log.push(gid + ': hull damage -> shield curve + noShield ' + sign * 25);
  }
  // 4. No bonus for targets that were already hit.
  let removed = 0;
  const strip = o => {
    if (Array.isArray(o)) { for (let i = o.length - 1; i >= 0; i--) { if (o[i] && o[i].input === 'obj.hpFraction') { o.splice(i, 1); removed++; } else strip(o[i]); } }
    else if (o && typeof o === 'object') Object.values(o).forEach(strip);
  };
  strip(data.goals); strip(data.tasks);
  need(removed > 0, 'obj.hpFraction factors'); log.push('removed ' + removed + ' "target is damaged" factors');
  // 5. Kill chance is now expected impact over the target's pool (not a probability), over a 60 s horizon.
  let kill = 0;
  const rekill = o => {
    if (Array.isArray(o)) o.forEach(rekill);
    else if (o && typeof o === 'object') { if (o.input === 'obj.killChance') { o.points = [[0, -20], [2, 20]]; kill++; } Object.values(o).forEach(rekill); }
  };
  rekill(data.goals);
  need(kill > 0, 'obj.killChance factor'); data.numbers.killEstimateSeconds = 60;
  log.push('kill estimate: horizon 60 s, curve 0 -> -20, 2 x pool -> +20');
  // 1. Imminent danger looks at the shield only: the two hull-damage constants have no reader left.
  need(data.constants.criticalHull != null && data.constants.recentHitSeconds != null, 'hull danger constants');
  delete data.constants.criticalHull; delete data.constants.recentHitSeconds; log.push('dropped criticalHull, recentHitSeconds');
  // 6. Authority belongs to the craft (set by the player), not to the role. The one curve that reads it is left as it is.
  for (const r of Object.values(data.roles)) { need(r.authority != null, r.id + ' authority'); delete r.authority; }
  delete data.authorityRange;
  log.push('authority: removed from roles');
  // 7. Caution, aggression and opportunism belong to the craft as well. One table describes all four craft values.
  data.craftValues = Object.fromEntries(['Authority', 'Caution', 'Aggression', 'Opportunism'].map(label => [label.toLowerCase(), { label, min: 0, max: 3, step: 0.05, def: 1 }]));
  const stat = (label, min, max, step, def, whole) => Object.assign({ label, min, max, step, def }, whole ? { whole } : {});
  Object.assign(data.craftValues, { thinkCycle: stat('Thinking cycle (s)', 0.1, 600, 0.1, 15), decisionsPerCycle: stat('Decisions per cycle', 1, 10, 1, 1, true),
    intelligence: stat('Intelligence', 1, 200, 1, 20, true), evaluationRadius: stat('Evaluation radius', 100, 5000, 50, 1000), defaultTaskDeadline: stat('Default task deadline (s)', 1, 3600, 1, 60) });
  for (const r of Object.values(data.roles)) { delete r.roleEvaluationRadius; delete r.intelligence; }
  log.push('craft values: authority, caution, aggression, opportunism, each 0..3, default 1');
  // 9. Idle (DECISIONS D31): for ships the player commands. Added after the removals above; it never had those fields.
  for (const [id, { name, settings }] of Object.entries(ADDED_ROLES)) {
    if (data.roles[id]) throw new Error('owner change: the demo already has a role ' + id);
    data.roles[id] = { id, name, goals: [] };
  }
  log.push('added roles: ' + Object.keys(ADDED_ROLES).join(', '));
  // 8. What the lobby says about a role: a one-line hint (playable roles) and the equipment it needs.
  for (const [id, [hint, needs]] of Object.entries(ROLE_TEXT)) Object.assign(need(data.roles[id], 'role ' + id), hint ? { hint } : {}, needs ? { needs: needs.slice() } : {});
  log.push('role hints and equipment needs');
  return log;
}
module.exports = { apply, ADDED_ROLES };
