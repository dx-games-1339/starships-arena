#!/usr/bin/env node
/* Looks for behaviour worth checking in a role (docs/ai/PROCEDURE.md, Audit). Runs seeded headless battles and counts;
   changes nothing. The numbers are leads, not verdicts.
   node tools/role-audit.js --role <id> [--runs 10] [--seconds 300] [--enemy frontline] [--eq id,id] [--decisions 1] */
'use strict';
const { load } = require('./load.js');
const STS = load(), M = STS.mind, sim = STS.sim;

const args = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const role = args.role, runs = +args.runs || 10, seconds = +args.seconds || 300, enemyRole = args.enemy || 'frontline';
const stop = text => { console.error(text); process.exit(2); };
if (!role || !M.data().roles[role]) stop('Use --role with one of: ' + Object.keys(M.data().roles).join(', '));
if (!M.data().roles[enemyRole]) stop('Unknown --enemy role: ' + enemyRole);
const COMBAT = ['c1_cannon', 'c1_reactor', 'c1_shield', 'c1_battery'];
const eq = (args.eq ? args.eq.split(',') : /^supply/.test(role) ? ['energy_converter', 'c1_reactor', 'c1_battery'] : COMBAT);
for (const id of eq) if (!STS.data.equipment[id]) stop('Unknown equipment: ' + id);

// ---------- the role as data: what each goal can drive ----------
const d = M.data();
console.log('Role ' + role + ': goals and what their tasks drive (AI.md 5.0)');
for (const g of d.roleGoals[role]) console.log('  ' + g + ': ' + [...new Set(d.goals[g].tasks.map(t => d.tasks[t].component))].join(', '));

// ---------- battles ----------
const count = {}, add = (table, key) => { const t = count[table] = count[table] || {}; t[key] = (t[key] || 0) + 1; };
let decisions = 0, samples = 0, idleInReach = 0, idleMoving = 0;
const map = STS.data.maps.byId.open_space;
for (let seed = 1; seed <= runs; seed++) {
  const specs = [0, 1, 2, 3, 4, 5].map(i => ({ id: 'c' + i, team: i < 3 ? 0 : 1, x: map.width / 2 + (i < 3 ? -600 : 600), y: map.height / 2 + 150 * (i % 3 - 1) }));
  const world = sim.createWorld({ mapId: 'open_space', width: map.width, height: map.height, diagonal: Math.hypot(map.width, map.height),
    players: [{ id: 'p1', team: 0 }, { id: 'p2', team: 1 }], crafts: specs.map(s => ({ id: s.id, craftId: s.id, owner: s.team ? 'p2' : 'p1', team: s.team,
      hull: 'firefly', equipment: s.team ? COMBAT : eq, x: s.x, y: s.y, heading: 0,
      config: Object.assign({ role: s.team ? enemyRole : role }, args.decisions && !s.team ? { decisionsPerCycle: +args.decisions } : {}) })) }, seed, { autonomy: true });
  const mine = world.crafts.filter(c => c.team === 0), seen = new Map(), goalOfTask = new Map();
  for (let tick = 0; tick < seconds / world.dt; tick++) {
    sim.step(world); world.events.drain();
    for (const c of mine) {
      if (!c.mind || c.condition === 'destroyed') continue;
      const fresh = c.mind.traceSeq - (seen.get(c.id) || 0);
      if (!fresh) continue;
      seen.set(c.id, c.mind.traceSeq);
      for (const tr of c.mind.traces.slice(-fresh)) {
        decisions++;
        if (tr.placed) goalOfTask.set(c.id + ':' + tr.placed.uid, tr.winnerGoalId);
        if (!tr.winnerGoalId) add('No goal was eligible', 'decisions');
        else { add('Goal won', tr.winnerGoalId); if (!tr.placed) add('Goal won and placed nothing', tr.winnerGoalId); }
        const head = c.mind.tasks.hull[0], owner = head && goalOfTask.get(c.id + ':' + head.uid);
        if (owner && tr.winnerGoalId && tr.winnerGoalId !== owner) add('Another goal won while a movement task ran', owner + ' (' + head.taskId + ') -> ' + tr.winnerGoalId);
      }
      // weapons idle with an enemy within the longest weapon range
      const reach = Math.max(0, ...c.weapons.map(w => STS.data.weapons[w.type].maxRange));
      samples++;
      if (world.crafts.some(o => o.team !== c.team && o.condition !== 'destroyed' && Math.hypot(o.x - c.x, o.y - c.y) <= reach)
        && !c.weapons.some(w => sim.enemyTarget(world, c, w) != null)) { idleInReach++; if (c.dest) idleMoving++; }
    }
  }
}

console.log('\n' + runs + ' battles of ' + seconds + ' s, 3 x ' + role + ' [' + eq.join(', ') + '] against 3 x ' + enemyRole + ': ' + decisions + ' decisions');
for (const [title, table] of Object.entries(count)) {
  console.log('\n' + title);
  for (const [k, n] of Object.entries(table).sort((a, b) => b[1] - a[1]).slice(0, 8)) console.log('  ' + n + '  ' + k);
}
console.log('\nSampled at decisions: enemy in weapon reach and no weapon targeting: ' + idleInReach + ' of ' + samples + ' (' + idleMoving + ' while under way)');
