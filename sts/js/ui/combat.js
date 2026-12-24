/* Combat screen (steps 7 to 10): builds the simulation world from STS.state.battle, runs it from the animation frame through the clock,
   and draws it with the step 5 renderer. The view only reads the world and listens to its events; it never decides an outcome.
   Weapons aim, fire and launch projectiles (step 8); hits count (step 9): shields wear down, a hit past the shield lands on the hull or the
   reactor (8.10.8): a reactor hit starts a Reactor Bloom, a hull hit leaves the craft Damaged, Disabled or Destroyed. Until the real effects
   (steps 11 and 12) a craft's condition is shown plainly: hull and ring colour, and a label such as "p1-c1  S72  BLOOM 9" (shield integrity,
   condition).    Step 10: the world is created with { autonomy: true } and each craft has a thinking clock; until plan step S30 they decide nothing. A craft in a jump is labelled "JUMP" (preparation seconds, then FLIGHT) and
   gets a violet ring. Step 11: the projectiles, shields and hull hits are real three.js effects (js/view/effects.js), fed with every simulation event through
   bf.fx.event(ev); step 12 adds the destruction effects (blasts, wreckage, the Reactor Bloom ball with its blue reactor ray, holes and smoke, disintegration, lens distortion): ConditionChanged and CraftExploded go to the same bf.fx.event, and the old 2D cues are gone.
   Step 14: observer HUD (follow camera, craft inspector, combat log, end overlay).
   Settings (#/settings): the frame rate cap and the map grid are applied by the renderer; in debug mode the inspector has a Role
   dropdown for the chosen craft (S44) and lists its tasks and actions with Cancel buttons (S44f). A right click or long press on another ship opens its command table (S44g).
   S46a, S46b: the chosen craft's last decision is on the map; its points and candidates open popups, the Mind block ranks them, and a factor
   line explains itself (ui/explain.js). S46c: a countdown to the next decision and a history; a chosen past decision is shown in place of the
   latest until "Back to live". */
(function () {
  'use strict';
  const { h } = STS.ui;
  let bf = null, stop = null;                     // the live renderer and a cleanup function, both released in unmount
  let seedFor = null, seedValue = 0;              // one seed per battle, so Restart (and coming back to this screen) replays the same run

  /** Plain label of a craft: its id, the integrity of its shield, and its condition (the Reactor Bloom countdown in whole seconds). */
  const offlineLeft = (world, c) => c.condition !== 'destroyed' && STS.sim.isOffline(world, c) ? Math.ceil((c.offlineUntil - world.tick) * world.dt - 1e-9) : 0;
  function labelOf(world, c) {
    let t = c.id;
    if (c.shield) t += '  S' + Math.round(c.shield.integrity);
    if (c.condition === 'damaged') t += '  DAMAGED';
    else if (c.condition === 'disabled') t += '  DISABLED';
    else if (c.condition === 'bloom') t += '  BLOOM ' + Math.max(0, Math.ceil((c.bloom.consumeTick - world.tick) * world.dt - 1e-9));          // seconds until the reactor consumes the craft
    else if (c.condition === 'destroyed') t += c.bloom && c.bloom.consumed && !c.bloom.exploded ? '  CONSUMED, BALL ' + Math.max(0, Math.ceil((c.bloom.explodesTick - world.tick) * world.dt - 1e-9)) : '  DESTROYED';
    if (c.jump) t += c.jump.phase === 'prep' ? '  JUMP ' + Math.max(0, Math.ceil((c.jump.flightTick - world.tick) * world.dt - 1e-9)) : '  JUMP >>';
    if (c.condition !== 'destroyed' && c.energyMax > 0) t += '  E' + Math.round(100 * c.energy / c.energyMax);
    if (offlineLeft(world, c)) t += '  OFFLINE ' + offlineLeft(world, c);
    return t;
  }
  /** What the renderer needs of a craft's shield: is the sphere shown (the system is on, there is integrity left, the craft is not destroyed) and how full it is. */
  const shieldOf = c => (c.shield ? { up: !!(c.systems.shield && c.shield.integrity > 0 && c.condition !== 'destroyed'), frac: c.shield.max > 0 ? c.shield.integrity / c.shield.max : 0 } : null);
  /** A catalog hull is shown by its id, a ship from a loadout file by its name. */
  const hullName = c => c.hull === 'custom' ? c.hullDef.name : c.hull;
  const fmtTime = t => { const s = Math.floor(t); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const scaleLabel = s => s + '×';

  STS.registerScreen('combat', {
    title: 'Combat',
    className: 'battle combat',
    mount(el) {
      const b = STS.state.battle;
      if (!b) { STS.navigate('/deploy'); return; }                 // nothing deployed yet
      if (seedFor !== b) { seedFor = b; seedValue = (Date.now() ^ Math.floor(performance.now() * 1000)) >>> 0; }
      const SIM = STS.sim, rules = STS.data.rules.sim, map = b.map || STS.data.maps.byId[b.mapId];
      let world = SIM.createWorld(b, seedValue, { autonomy: true });
      const clock = SIM.createClock();

      // ---------- controls ----------
      const live = h('p', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
      const announce = msg => { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 30); };
      const clockOut = h('span', { class: 'sim-clock', role: 'timer', 'aria-label': 'Simulated time' }, '00:00');
      const pauseBtn = h('button', { type: 'button', class: 'btn btn-sm', onclick: () => { clock.setPaused(!clock.paused); syncControls(); announce(clock.paused ? 'Paused.' : 'Running.'); } }, 'Pause');
      const scaleBtns = rules.timeScales.map(s => h('button', {
        type: 'button', class: 'btn btn-sm', 'aria-label': 'Time scale ' + s + ' times', 'aria-pressed': 'false',
        onclick: () => { clock.setScale(s); syncControls(); announce('Time scale ' + scaleLabel(s) + '.'); }
      }, scaleLabel(s)));
      const restartBtn = h('button', { type: 'button', class: 'btn btn-sm', onclick: restart }, 'Restart');
      const views = [['top', 'Whole map'], ['angled', 'Whole map, angled'], ['tactical', 'Tactical'], ['engage', 'Engagement'], ['free', 'Free flight']];
      const viewSel = h('select', { 'aria-label': 'Camera view', onchange: e => { if (bf) bf.setView(e.target.value); announce(views.find(v => v[0] === e.target.value)[1] + ' view.'); } },
        views.map(v => h('option', { value: v[0] }, v[1])));
      // S47: the 2D overlays (ui/overlays.js), drawn after every 3D frame
      const overlayBox = h('input', { type: 'checkbox', id: 'obs-overlays' });
      overlayBox.checked = true;
      const evaluationBox = h('input', { type: 'checkbox', id: 'obs-evaluation' });          // S46a: the chosen craft's last decision
      evaluationBox.checked = true;
      let overlays = null, explain = null;                  // explain: popups, ranked lists and "why" (S46b, ui/explain.js)
      function syncControls() {
        pauseBtn.textContent = clock.paused ? 'Resume' : 'Pause';
        scaleBtns.forEach((btn, i) => btn.setAttribute('aria-pressed', rules.timeScales[i] === clock.scale ? 'true' : 'false'));
      }

      const stage = h('div', { class: 'bf' });

      // debug mode (S44g, S44h): the command table of the chosen craft on a right-clicked (long-pressed) place. `on` says which:
      // another ship's id (orders against it), the craft's own id (its power), or a map point { x, y } (move, jump, marker)
      const menuModel = (by, on) => typeof on !== 'string' ? STS.sim.spaceMenu(world, by, on, debug)
        : on === by ? STS.sim.selfMenu(world, by, debug) : STS.sim.targetMenu(world, by, on, debug);
      const menu = STS.ui.createTargetMenu(stage, {
        model: menuModel,
        choose(by, on, slot, type, value) {
          const r = typeof on !== 'string' ? STS.sim.chooseSpace(world, by, on, type, value, debug)
            : on === by ? STS.sim.chooseSelf(world, by, slot, type, debug) : STS.sim.chooseTarget(world, by, on, slot, type, value, debug);
          if (r.ok) { lastInfo = 0; inspect(); announce(by + ': order given' + (typeof on === 'string' && on !== by ? ' against ' + on : '') + '.'); }
          return r;
        },
        closed: () => { if (bf) bf.canvas.focus({ preventScroll: true }); }
      });

      // ---------- observer HUD (step 14) ----------
      let picked = '', followOn = false, endAt = null, ended = false, lastInfo = 0;
      const nameOf = team => { const p = b.players.find(x => x.team === team); return p ? p.name : 'Team ' + team; };
      const craftSel = h('select', { 'aria-label': 'Inspect craft', onchange: e => (bf ? bf.select(e.target.value) : choose(e.target.value)) },
        h('option', { value: '' }, 'Choose a craft'), world.crafts.map(c => h('option', { value: c.id }, c.id + ' ' + hullName(c) + ', ' + nameOf(c.team))));
      const followBtn = h('button', { type: 'button', class: 'btn btn-sm', 'aria-pressed': 'false', onclick: () => setFollow(!followOn) }, 'Follow');
      const info = h('div', { class: 'obs-info' }, 'Click a craft or choose one.');
      // debug mode (S44): the Role dropdown of the chosen craft; what it shows comes from STS.mind.roleMenu
      const debug = STS.settings.get('debug');
      const roleSel = h('select', { id: 'obs-role', onchange: e => orderRole(e.target.value) });
      const roleNote = h('div', { class: 'hint', id: 'obs-role-note' });
      const roleBox = h('div', { class: 'obs-role' }, h('label', { for: 'obs-role' }, 'Role'), roleSel, roleNote);
      roleSel.setAttribute('aria-describedby', 'obs-role-note');
      roleBox.hidden = true;
      let roleShown = '';
      // debug mode (S44f): tasks and actions of the chosen craft. Their own container: `info` is rebuilt every time, and a button
      // must not be replaced while it is being pressed, so a row stays in the page as long as what it shows exists.
      const taskList = h('ul');
      const taskNone = h('div', { class: 'hint' }, 'None.');
      const taskBox = h('div', { class: 'obs-tasks', role: 'group', 'aria-label': 'Tasks and actions' }, h('div', null, 'Tasks and actions'), taskNone, taskList);
      taskBox.hidden = true;
      // S46: the Mind block of a craft that thinks. The decision is rebuilt only for a new one (traceSeq); role, queues and markers when their text changes.
      const mindState = h('div'), mindCard = h('div'), mindGoals = h('div'), mindTasks = h('div'), mindObjects = h('div'), mindQueue = h('div'), mindMarkers = h('div'), fullList = h('ul', { class: 'obs-full' });
      const section = (title, ...body) => h('section', { class: 'sec' }, h('h3', null, title), ...body);
      const catKey = h('div', { class: 'catkey', 'aria-label': 'Colour key' }, Object.entries(STS.mind.data().categories).map(([id, name]) => h('span', { class: 'cat-' + id }, h('i'), name)));
      // S46c: the countdown, the last decisions, and a chosen past one (`past`), which the panels and the map then show
      const HISTORY = 10;
      let past = null;
      const nextText = h('div'), nextBar = h('progress', { max: '1', 'aria-hidden': 'true' });
      const nextBox = h('div', { class: 'obs-next' }, nextText, nextBar);
      const pastMarks = [0, 1].map(i => {                           // one in the Mind block, one on the map
        const text = h('span'), back = h('button', { type: 'button', class: 'btn btn-sm', onclick: () => backToLive() }, 'Back to live');
        const box = h('div', { class: 'obs-past' + (i ? ' obs-past-map' : '') }, text, back);
        box.hidden = true;
        return { box, text };
      });
      const histList = h('ul', { 'aria-label': 'Decisions and ended tasks, newest first' });
      const histBox = h('div', { class: 'obs-hist' }, histList, h('div', { class: 'ex-dim' }, 'Hover a decision to see why it won; click it to keep that open and load its trace.'));
      const histRows = new Map();                                   // stored trace or ended task -> its row, so a pressed button stays
      const decTitle = h('h3', null, 'Latest decision');
      const mindBox = h('details', { class: 'obs-mind' }, h('summary', null, 'Mind'), mindState, catKey,
        section('Thinking', nextBox),
        h('section', { class: 'sec' }, decTitle, pastMarks[0].box, mindCard, histBox),
        section('Goals', mindGoals),
        section('Task queue', mindQueue, debug ? taskBox : null),
        section('Tasks of the winning goal', mindTasks),
        section('Evaluated objects', mindObjects),
        section('Markers in reach', mindMarkers),
        section('History', fullList));
      mindBox.open = true;
      mindBox.hidden = true;
      const openRows = new Set();                                   // which factor lists are open, kept from one decision to the next
      let mindShown = null, stateShown = '', moreShown = '', fullShown = '';
      const num2 = v => v.toFixed(2);
      const tone = v => v > 0 ? 'ex-pos' : v < 0 ? 'ex-neg' : '';
      const cat = id => id ? ' cat cat-' + id : '';
      const title = id => id ? STS.mind.categoryName(id) : null;
      const square = id => h('i', { class: 'catsq' + cat(id), title: title(id), 'aria-hidden': 'true' });
      const tag = (kind, text) => h('span', { class: 'tag ' + kind }, text);
      const dim = text => h('div', { class: 'ex-dim' }, text);
      const critList = (rows) => h('ul', { class: 'crit-list' }, rows.map(r => h('li', null, h('b', { class: tone(r.sign) || 'ex-dim' }, r.sign > 0 ? '+' : r.sign < 0 ? '\u2212' : '0'),
        h('span', null, r.label, r.note ? h('span', { class: 'ex-dim' }, ' (' + r.note + ')') : null), h('span', { class: 'ex-dim' }, r.now))));
      /** A goal: a header that expands on a click and, on hover or focus, shows what could change its score. */
      function goalCard(g, trace) {
        const M = STS.mind, key = 'g|' + g.id, open = openRows.has(key), def = M.data().goals[g.id] || {};
        const entry = trace.goals.find(x => x.id === g.id), category = M.goalCategory(g.id);
        const head = h('button', { type: 'button', class: 'goal-head', 'data-k': key, 'aria-expanded': String(open),
          onclick: () => { if (openRows.has(key)) openRows.delete(key); else openRows.add(key); mindShown = null; lastInfo = 0; inspect(); } },
        h('span', null, (open ? '\u25be ' : '\u25b8 ') + g.name), g.eligible ? tag('ok', 'eligible') : tag('', 'not eligible'), g.winner ? tag('win', '\u2605 winner') : h('span'),
        h('span', { class: tone(g.total) }, num2(g.total)));
        const pop = h('div', { class: 'crit', role: 'tooltip' }, h('div', null, g.name + ' \u00b7 what could change its score'), critList(M.criteria(def.factors, entry.lines)));
        const body = !open ? [] : [dim('Candidate actions'), h('ul', { class: 'goal-actions' }, (def.tasks || []).map(id => {
          const task = M.data().tasks[id] || {};
          return h('li', { class: cat(M.taskCategory(id)), tabindex: '0' }, h('span', { class: 'actname' }, task.name || id),
            h('div', { class: 'crit', role: 'tooltip' }, dim('Should I do this?'), critList(M.criteria(task.factors, (trace.tasks.find(t => t.id === id) || {}).lines)),
              task.action && task.action.pointFactors ? [dim('Which point?'), critList(M.criteria(task.action.pointFactors))] : null,
              task.action && task.action.candidateFactors ? [dim('Which target?'), critList(M.criteria(task.action.candidateFactors))] : null));
        })), dim('Goal score factors'), explain.factorList(g.lines, g.total, key, true, false),
        entry.clusters ? [dim('Evaluated ship clusters (' + entry.clusters.length + ')'), h('ul', { class: 'ex-lines' }, entry.clusters.slice().sort((a, b) => b.value - a.value).map(c =>
          h('li', null, h('div', { class: 'ex-line' }, h('span', null, 'Cluster around ' + c.id, h('span', { class: 'ex-dim' }, (c.id === c.chosenId ? ' [\u2605 chosen]' : ''))), h('span', { class: tone(c.value) }, num2(c.value))))))] : null];
        return h('div', { class: 'card goal' + cat(category) + (g.winner ? ' win' : ''), title: title(category) }, h('div', { class: 'goal-top' }, head, pop), body.flat(Infinity));
      }
      function taskCard(t, trace) {
        const category = STS.mind.taskCategory(t.id), best = STS.mind.bestItem(trace, t.key.split('|')[1] ? t.key.replace('|', ':') : t.id);
        const list = explain.factorList(t.lines, t.score, t.key, false);
        if (best) list.insertBefore(h('li', { class: 'ex-bestline' }, h('div', { class: 'ex-line ex-dim' }, h('span', null, best.text), h('span', null, num2(best.value)))), list.lastChild);
        return h('div', { class: 'card' + cat(category), title: title(category) },
          h('h4', null, t.name, tag(t.status === 'placed' ? 'ok' : t.status === 'placeable' ? '' : 'bad', t.status), h('span', { class: 'push ' + tone(t.score) }, num2(t.score))),
          t.reason ? dim(t.reason) : null, list);
      }
      function syncMind(c) {
        mindBox.hidden = !(c && c.mind);
        if (mindBox.hidden) return;
        const M = STS.mind, r = M.describeRole(c);
        const state = ['Role: ' + r.role + (r.pending ? ' (next: ' + r.pending + ')' : ''), 'Recharging: ' + (r.recharging ? 'yes' : 'no'), r.changed].filter(Boolean);
        if (state.join('|') !== stateShown) { stateShown = state.join('|'); mindState.replaceChildren(...state.map(x => h('div', null, x))); }
        syncNext(c);
        syncHistory(c);
        const trace = past || c.mind.traces[c.mind.traces.length - 1];
        if (!mindShown || mindShown.id !== c.id || mindShown.trace !== trace || mindShown.past !== !!past) {
          mindShown = { id: c.id, trace, past: !!past };
          const v = M.describeTrace(trace), d = trace && M.decisionLine(trace);
          const active = document.activeElement;
          const focus = mindBox.contains(active) && active.dataset.k;
          decTitle.textContent = past ? 'Decision (historical)' : 'Latest decision';
          mindCard.replaceChildren(!trace ? dim('No decision yet.') : h('div', { class: 'obs-card' + cat(d.taskCategory), title: title(d.taskCategory) },
            h('div', null, square(d.goalCategory), d.text, ' ', h('span', { class: 'ex-dim' }, '(tick ' + trace.tick + ', ' + trace.time.toFixed(1) + ' s)')),
            h('div', null, 'Craft position at decision: ', h('b', null, trace.pos.map(x => Math.round(x)).join(', ')))));
          mindGoals.replaceChildren(...v.goals.map(g => goalCard(g, trace)), dim('Click a goal to show its contribution lines.'));
          mindTasks.replaceChildren(...(v.tasks.length ? v.tasks.map(t => taskCard(t, trace)) : [dim('No task was evaluated.')]));
          explain.lists(mindObjects, trace, { historical: !!past });
          if (focus) {
            const el = [...mindBox.querySelectorAll('[data-k]')].find(x => x.dataset.k === focus);
            if (el) el.focus({ preventScroll: true });
          }
        }
        const queues = M.queueCards(world, c), marks = M.markerRows(world, c);
        const more = JSON.stringify([queues, marks]);
        if (more === moreShown) return;
        moreShown = more;
        const row = (cls, ...cells) => h('tr', { class: cls }, cells.map(x => h('td', null, x)));
        mindQueue.replaceChildren(...queues.map(q => h('div', { class: 'card' + cat(q.category), title: title(q.category) },
          h('h4', null, q.label, h('span', { class: 'ex-dim' }, '(' + q.live.length + ' queued)')),
          h('table', { class: 'qtable' }, h('tbody', null, q.live.length ? q.live.map(t => row('', '#' + t.n, [h('b', null, t.name), t.what ? ' \u2192 ' + t.what : '', t.cancel ? dim('cancel when: ' + t.cancel) : null], t.state, t.left)) : row('ex-dim', 'empty'),
            q.ended.map(e => row('ex-dim', '', e.name, e.reason, e.time)))))));
        mindMarkers.replaceChildren(marks.length ? h('table', { class: 'qtable' }, h('tbody', null, marks.map(m => row('', [h('b', null, m.name), dim(m.meta)], m.where, m.left))))
          : dim('No team marker reaches into the radius.'));
      }
      function syncNext(c) {
        const next = STS.mind.nextThink(c, world);
        const last = c.mind.traces[c.mind.traces.length - 1], fresh = !next.reason && last && world.time - last.time < 1;
        const text = next.reason ? 'No next decision: ' + next.reason + '.' : fresh ? 'thinking (decision just made, tick ' + last.tick + ')' : 'waiting, next think in ' + next.seconds.toFixed(1) + ' s';
        if (nextText.textContent !== text) nextText.textContent = text;
        nextBar.hidden = !!next.reason;
        if (!next.reason) nextBar.value = next.fraction;
      }
      /** The last decisions, the task endings between them, and the chosen one even when it is older. */
      function syncHistory(c) {
        const all = STS.mind.historyRows(c, world), decisions = all.filter(r => r.kind === 'decision'), latest = c.mind.traces[c.mind.traces.length - 1];
        const wanted = new Map(decisions.filter((r, i) => i < HISTORY || (past && r.trace === past)).map(r => [r.trace, r]));
        for (const [key, row] of histRows) if (!wanted.has(key)) { row.li.remove(); histRows.delete(key); }
        let at = histList.firstChild;
        for (const [key, r] of wanted) {
          let row = histRows.get(key);
          if (!row) {
            const d = STS.mind.decisionLine(r.trace), badge = h('span', { class: 'tag' }, 'latest');
            const btn = h('button', { type: 'button', class: 'ex-line', onclick: () => choosePast(r.trace, btn) },
              square(d.goalCategory), h('span', { class: 'ex-dim' }, r.time.toFixed(1) + ' s'), h('span', null, d.text, ' ', badge));
            btn.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') explain.showDecision(btn, r.trace); });
            btn.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') explain.hideDecision(); });
            btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) explain.showDecision(btn, r.trace); });   // not after a tap
            btn.addEventListener('blur', () => explain.hideDecision());
            row = { li: h('li', { class: cat(d.taskCategory) }, btn), btn, badge };
            histRows.set(key, row);
          }
          row.badge.hidden = r.trace !== latest;
          row.btn.setAttribute('aria-pressed', String(past ? r.trace === past : r.trace === latest));
          if (row.li === at) at = at.nextSibling; else histList.insertBefore(row.li, at);
        }
        histBox.hidden = !decisions.length;
        // History: the last 20 decisions and 20 task endings, merged
        const shown = all.filter(r => r.kind !== 'decision' || decisions.indexOf(r) < 20).slice(0, 40);
        const stamp = c.id + shown.map(r => r.kind + r.tick + r.text).join() + (past ? past.tick : '');
        if (stamp === fullShown) return;
        fullShown = stamp;
        fullList.replaceChildren(...shown.map(r => {
          const time = h('span', { class: 'ex-dim' }, r.time.toFixed(1) + ' s');
          if (r.kind !== 'decision') return h('li', null, h('div', { class: 'ex-line ex-dim' }, time, h('span', null, r.text)));
          const btn = h('button', { type: 'button', class: 'ex-line', onclick: () => choosePast(r.trace, btn) }, time, h('span', null, 'decision: ' + r.text));
          btn.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') explain.showDecision(btn, r.trace); });
          btn.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') explain.hideDecision(); });
          return h('li', { class: cat(STS.mind.decisionLine(r.trace).taskCategory) + (r.trace === past ? ' cur' : '') }, btn);
        }));
      }
      /** Show a stored decision; the latest one is the live view. Looking only: nothing of the world is written. */
      function showPast(trace) {
        past = trace;
        explain.release(); explain.hideDecision(true);              // an open popup belongs to what was shown before
        for (const m of pastMarks) { m.box.hidden = !past; m.text.textContent = past ? 'HISTORICAL decision, tick ' + past.tick : ''; }
        lastInfo = 0;
      }
      /** A click freezes the popup of a decision and loads it; a second click on the same one releases it. */
      function choosePast(trace, btn) {
        const again = explain.pinnedDecision() === trace;
        const c = world.byId.get(picked), latest = c.mind.traces[c.mind.traces.length - 1];
        showPast(trace === latest ? null : STS.mind.heldTrace(c, trace));
        inspect();
        if (again) explain.hideDecision(true);
        else if (window.innerWidth > 700) explain.showDecision(btn, trace, true);     // on a phone the popup would cover the panel
        announce(past ? 'Historical decision of ' + picked + ', tick ' + past.tick + '.' : 'Live view.');
      }
      function backToLive() {
        showPast(null); inspect(); announce('Live view.');
        const first = histList.querySelector('button');             // the pressed button is gone
        ((mindBox.open && hud.open && first) || bf.canvas).focus({ preventScroll: true });
      }
      /** A chosen decision the craft no longer stores is released. */
      function checkPast() {
        if (past && !STS.mind.heldTrace(world.byId.get(picked), past)) { showPast(null); announce('The chosen decision is no longer stored. Live view.'); }
      }
      const taskRows = new Map();                                   // craft id + row key -> its elements
      function syncTasks() {
        const c = world.byId.get(picked), rows = STS.sim.describeActions(world, c, debug);
        taskBox.hidden = !rows;
        const wanted = new Map((rows || []).map(r => [picked + ' ' + r.key + ' ' + r.cancel, r]));
        for (const [key, row] of taskRows) if (!wanted.has(key)) { row.li.remove(); taskRows.delete(key); }
        let at = taskList.firstChild;
        for (const [key, r] of wanted) {
          let row = taskRows.get(key);
          if (!row) {
            const head = h('div'), sub = h('div', { class: 'hint' }), text = h('div', null, head, sub);
            const btn = r.cancel ? h('button', { type: 'button', class: 'btn btn-sm', onclick: () => cancelRow(r.kind, r.uid) }, 'Cancel') : null;
            row = { li: h('li', { class: r.kind === 'action' && r.owner != null ? 'obs-owned' : null }, text, btn), head, sub, btn };
            taskRows.set(key, row);
          }
          const head = r.type + ' \u00b7 ' + r.assignee + (r.target ? ' \u2192 ' + r.target : ''), sub = [r.kind, r.state, r.progress].filter(Boolean).join(', ');
          if (row.head.textContent !== head) row.head.textContent = head;
          if (row.sub.textContent !== sub) row.sub.textContent = sub;
          if (row.btn) row.btn.setAttribute('aria-label', 'Cancel ' + r.kind + ': ' + head);
          if (row.li === at) at = at.nextSibling; else taskList.insertBefore(row.li, at);
        }
        taskNone.hidden = !!(rows && rows.length);
      }
      function cancelRow(kind, uid) {
        const r = STS.sim.cancelListed(world, picked, kind, uid);
        lastInfo = 0; inspect();
        announce(r.ok ? picked + ': ' + kind + ' cancelled.' : 'Not cancelled: ' + r.reason + '.');
        if (!taskBox.contains(document.activeElement)) (taskList.querySelector('button') || craftSel).focus();   // the pressed button is gone
      }
      function syncRole() {
        const menu = STS.mind.roleMenu(world, world.byId.get(picked), debug);
        roleBox.hidden = !menu;
        if (!menu) return;
        const key = JSON.stringify(menu);
        if (key === roleShown) return;                              // do not touch an open dropdown without a reason
        roleShown = key;
        roleSel.replaceChildren(...menu.options.map(o => h('option', { value: o.id }, o.name)));
        roleSel.value = menu.value;
        roleSel.disabled = menu.disabled;
        roleNote.replaceChildren(...[menu.note, ...menu.warnings.map(w => 'This craft ' + w + '.')].filter(Boolean).map(text => h('div', null, text)));
      }
      function orderRole(roleId) {
        const r = STS.mind.changeRole(world, picked, roleId);
        roleShown = ''; syncRole();                                 // also puts the old value back after a refusal
        announce(r.ok ? picked + ': role ' + STS.fleet.roleName(roleId) + ' chosen. ' + roleNote.textContent : 'Role not changed: ' + r.reason + '.');
      }
      const log = h('ol', { class: 'obs-log', tabindex: '0', 'aria-label': 'Combat log, newest first' });
      const hud = h('details', { class: 'obs' }, h('summary', null, 'Inspector and log'), h('div', { class: 'obs-body' }, craftSel, followBtn, debug ? roleBox : null, info, mindBox, log));
      hud.open = window.innerWidth > 700 && window.innerHeight > 520;      // closed on phones, also held sideways (it would cover the map)
      const over = h('div', { class: 'obs-end', role: 'dialog', 'aria-labelledby': 'obs-end-title' });
      over.hidden = true;
      function setFollow(on) {
        followOn = !!(on && picked && bf);
        followBtn.setAttribute('aria-pressed', String(followOn));
        if (bf) { bf.follow(followOn ? picked : null); viewSel.value = bf.view; }
      }
      function choose(id) {
        if ((id || '') !== picked) showPast(null);
        picked = id || ''; craftSel.value = picked;
        if (followOn) setFollow(true);
        lastInfo = 0; inspect();
      }
      function inspect() {
        const t = performance.now(); if (t - lastInfo < 200) return; lastInfo = t;
        if (followOn && bf.stats().following !== picked) { followOn = false; followBtn.setAttribute('aria-pressed', 'false'); }
        const c = world.byId.get(picked);
        syncRole();
        syncTasks();
        menu.update();
        syncMind(c);
        if (!c) { info.textContent = 'Click a craft or choose one.'; return; }
        const on = Object.keys(c.systems).filter(k => c.systems[k] && (k !== 'shield' || c.shield));
        const rows = [c.id + ' \u00b7 ' + hullName(c) + ' \u00b7 ' + nameOf(c.team), 'State: ' + c.condition + (c.jump ? ', jumping' : ''), 'Systems on: ' + (on.join(', ') || 'none'),
          c.shield ? 'Shield: integrity ' + Math.round(c.shield.integrity) + ' of ' + Math.round(c.shield.max) : 'Shield: none'];
        const num = x => Math.round(x * 100) / 100;
        rows.push('Energy ' + Math.round(c.energy) + '/' + Math.round(c.energyMax) + ' (+' + num(c.generation) + '/s, use ' + num(SIM.energyUse(world, c)) + '/s)');
        if (offlineLeft(world, c)) rows.push('Offline for ' + offlineLeft(world, c) + ' s');
        for (const w of c.weapons) {
          const tg = w.target && world.byId.get(w.target), o = tg && SIM.shotOdds(world, c, w, tg);
          rows.push(w.type.replace('_', ' ') + ': ' + w.state + (o ? ' at ' + tg.id + ', hit chance ' + Math.round(o.chance * 1) + '%' + (o.inRange ? '' : ' (out of range)') : ''));
        }
        info.replaceChildren(...rows.map(r => h('div', null, r)));
      }
      function logEvent(ev) {
        const line = SIM.logLine(ev); if (!line) return;
        log.prepend(h('li', null, fmtTime(ev.time) + ' ' + line));
        while (log.childElementCount > 100) log.lastChild.remove();
      }
      function checkEnd() {
        if (ended) return;
        const r = SIM.outcome(world);
        if (!r) { endAt = null; return; }
        if (endAt === null) endAt = world.time + 3;                 // let the last effects play
        if (world.time < endAt) return;
        ended = true;
        menu.close(); explain.release();
        const title = r.winner === null ? 'Draw' : nameOf(r.winner) + ' wins';
        const why = r.reason === 'stalemate' ? 'No surviving craft can fire.' : r.winner === null ? 'No craft survived.' : 'No enemy craft survived.';
        const watch = h('button', { type: 'button', class: 'btn', onclick: () => { over.hidden = true; pauseBtn.focus(); } }, 'Keep watching');
        over.replaceChildren(h('h2', { id: 'obs-end-title' }, title), h('p', null, why + ' Battle time ' + fmtTime(endAt - 3) + '.'),
          h('ul', null, b.players.map(p => h('li', null, p.name + ': ' + world.alive(p.team).length + ' of ' + world.crafts.filter(c => c.team === p.team).length + ' craft left'))),
          h('a', { class: 'btn btn-primary', href: '#/menu' }, 'Back to menu'), h('button', { type: 'button', class: 'btn', onclick: restart }, 'Restart'), watch);
        over.hidden = false; watch.focus(); announce(title + '. ' + why);
      }
      function resetHud() { menu.close(); if (explain) { showPast(null); explain.reset(); } mindShown = null; stateShown = moreShown = fullShown = ''; openRows.clear(); ended = false; endAt = null; over.hidden = true; log.replaceChildren(); setFollow(false); lastInfo = 0; }
      const body = h('div', { class: 'combat-body' }, stage, hud);     // the panel is a column beside the map
      el.append(
        h('div', { class: 'bf-bar' },
          h('h1', null, 'Combat'),
          clockOut,
          h('div', { class: 'sim-controls' },
            pauseBtn,
            h('div', { class: 'sim-scales', role: 'group', 'aria-label': 'Time scale' }, scaleBtns),
            restartBtn, viewSel,
            h('label', { class: 'sim-check' }, overlayBox, 'Overlays'),
            h('label', { class: 'sim-check' }, evaluationBox, 'Evaluation')),
          b.demo ? null : h('a', { class: 'btn btn-link', href: b.back ? b.back.href : '#/deploy' }, b.back ? b.back.label : 'Back to deployment'),
          h('a', { class: 'btn btn-link', href: '#/menu' }, 'Back to menu')),
        body, live);
      stage.append(pastMarks[1].box, over);
      syncControls();
      explain = STS.ui.createExplain(stage, () => {
        const c = world.byId.get(picked), trace = past || (c && c.mind ? c.mind.traces[c.mind.traces.length - 1] || null : null);
        return { world, craftId: picked, trace, historical: !!past, on: !!(evaluationBox.checked && trace && (past || c.condition !== 'destroyed')) };
      });
      stop = () => { menu.close(); explain.dispose(); world = null; };

      if (!(STS.view.webglAvailable() && window.THREE)) {
        stage.append(h('p', { class: 'bf-error', role: 'alert' }, 'The battle cannot be drawn here (three.js or WebGL is missing).'));
        [pauseBtn, restartBtn, ...scaleBtns].forEach(x => x.setAttribute('aria-disabled', 'true'));
        return 'Combat';
      }

      // ---------- drawing ----------
      const drawn = new Map();                      // id -> "x,y,heading" last sent to the renderer, so a paused world costs nothing
      let lastNow = null, shownSecond = -1;
      const labels = new Map();                  // id -> label last sent to the renderer (a label is redrawn only when its text changes)
      const specs = new Map();                   // models of ships from loadout files, built once
      const specOf = c => { if (c.hull !== 'custom') return undefined; if (!specs.has(c.id)) specs.set(c.id, STS.shipModel.fromBlocks(c.hullDef.model.blocks, c.hullDef.model.cls)); return specs.get(c.id); };
      const shipData = c => { const label = labelOf(world, c); labels.set(c.id, label); return { id: c.id, hull: c.hull, spec: specOf(c), team: c.team, x: c.x, y: c.y, heading: c.heading, speed: c.speed, state: c.jump ? 'jump' : c.condition, engines: c.systems.engines, removed: c.removed, shield: shieldOf(c), label }; };
      function sync(full) {
        const a = clock.alpha();
        for (const c of world.crafts) {
          const x = c.prevX + (c.x - c.prevX) * a, y = c.prevY + (c.y - c.prevY) * a, label = labelOf(world, c), key = x + ',' + y + ',' + c.heading + ',' + c.condition + ',' + c.removed + ',' + (c.jump ? c.jump.phase : '') + ',' + (c.shield ? (c.systems.shield ? 1 : 0) + ':' + Math.round(c.shield.integrity * 4) : '') + ',' + label;
          if (!full && drawn.get(c.id) === key) continue;
          drawn.set(c.id, key);
          const patch = { x, y, heading: c.heading, speed: c.speed, state: c.jump ? 'jump' : c.condition, engines: c.systems.engines, removed: c.removed, shield: shieldOf(c) };
          if (labels.get(c.id) !== label) { labels.set(c.id, label); patch.label = label; }
          bf.updateShip(c.id, patch);
        }
      }
      const CONDITION_TEXT = { damaged: 'is damaged: engines and weapons are off, the shield still works', disabled: 'is disabled: all systems are off, the shield too', bloom: 'has a reactor bloom: it is consumed in ' + STS.data.rules.reactorBloom.active + ' seconds and the explosion follows ' + (STS.data.rules.reactorBloom.fuse - STS.data.rules.reactorBloom.active) + ' seconds later', destroyed: 'is destroyed' };
      function handleEvents() {
        const said = [];
        for (const ev of world.events.drain()) {
          logEvent(ev);
          bf.fx.event(ev);                                        // the effects play it when their clock reaches its time (step 11)
          if (ev.type === 'ShotFired') lastPair = { shooter: ev.shooterId, target: ev.targetId };
          else if (ev.type === 'CraftExploded') {
            const bloom = ev.kind === 'bloom';
            if (bloom) bf.removeRocks(ev.x, ev.y, ev.smallRadius, ev.time);
            const what = [];
            if (ev.removed.length) what.push('removed: ' + ev.removed.join(', '));
            if (ev.damaged.length) what.push('damaged: ' + ev.damaged.join(', '));
            if (ev.affected.length) what.push('easier to see and slower to aim: ' + ev.affected.join(', '));
            if (bloom || what.length) said.push((bloom ? 'Reactor explosion at ' : 'Explosion at ') + ev.craftId + (what.length ? '; ' + what.join('; ') : '') + '.');
          }
          else if (ev.type === 'ConditionChanged') {
            // a removal and blast damage are told by the explosion message; a craft the reactor consumes is told here (the explosion of its ball comes later)
            if (ev.cause === 'consumed') said.push(ev.craftId + ' is consumed by its reactor and eliminated; its ball of light explodes in ' + (STS.data.rules.reactorBloom.fuse - STS.data.rules.reactorBloom.active) + ' seconds.');
            else if (!(ev.to === 'destroyed' && world.byId.get(ev.craftId).removed)) said.push(ev.craftId + ' ' + CONDITION_TEXT[ev.to] + '.');
          }
          else if (ev.type === 'JumpStarted') { said.push(ev.craftId + ' starts a jump: it stops and cannot aim or fire for ' + Math.round(ev.prepTime) + ' seconds, and every shot at it misses.'); }
          else if (ev.type === 'JumpEnded') { if (!ev.cancelled) { said.push(ev.craftId + ' has landed from its jump.'); } }
        }
        if (said.length) announce(said.slice(0, 4).join(' ') + (said.length > 4 ? ' And ' + (said.length - 4) + ' more events.' : ''));
      }
      function frame() {
        const now = performance.now(), dt = lastNow === null ? 0 : (now - lastNow) / 1000;
        lastNow = now;
        const n = clock.advance(dt);
        for (let i = 0; i < n; i++) SIM.step(world);
        handleEvents();
        checkPast();
        const sec = Math.floor(world.time);
        if (sec !== shownSecond) { shownSecond = sec; clockOut.textContent = fmtTime(world.time); }
        sync(false);
        inspect();
        checkEnd();
      }
      function restart() {
        world = SIM.createWorld(b, seedValue, { autonomy: true });       // same seed, same start
        clock.reset(); drawn.clear(); labels.clear(); shownSecond = -1;
        bf.restoreRocks(); bf.fx.reset();
        bf.setShips(world.crafts.map(shipData));
        world.events.drain();
        resetHud();
        clockOut.textContent = fmtTime(0);
        announce('Restarted from the beginning with the same seed.');
      }

      let lastPair = null;                           // the latest shooter/target pair, framed by the engagement view
      const gfx = STS.ui.graphicsNotice(stage, 'The graphics were interrupted by the browser. The battle is paused and continues when they return; if it does not, reload the page.');
      bf = STS.view.createBattlefield(stage, {
        getPair: () => lastPair,
        onSelect: s => choose(s ? s.id : ''),           // a click on empty space (or Escape) deselects
        onContext: at => { const on = at.id || at.ground; if (on && picked) { explain.release(); menu.open(picked, on, at); } },
        onClick: (at, touch) => explain.click(at, touch),
        onFrame() { frame(); bf.setFxTime(world.time - world.dt * (1 - clock.alpha())); },
        onDrawn() { if (explain && world) { overlays.draw(world, picked, overlayBox.checked, evaluationBox.checked, explain.marks(), past); explain.update(); } },
        onContextLost: gfx.lost, onContextRestored() { gfx.restored(); announce('The graphics are back. The battle continues.'); },
        onQuality(q) { announce('Graphics quality lowered to ' + q.name.toLowerCase() + ' to keep the battle smooth.'); },
        onFatal(e) {
          stage.append(h('p', { class: 'bf-error', role: 'alert' }, 'The battle stopped because of an error (' + STS.guard.describe(e) + '). Go back to the menu or reload the page.'));
          [pauseBtn, restartBtn, ...scaleBtns].forEach(x => x.setAttribute('aria-disabled', 'true'));
        }
      });
      overlays = STS.ui.createOverlays(stage, bf);
      explain.attach(bf, overlays);
      bf.canvas.setAttribute('aria-label', 'Battlefield with the running battle');
      bf.setOptions({ showZones: STS.settings.get('mapGrid') });     // grid off: no field at all, craft on black
      bf.setMap(map);
      bf.setShips(world.crafts.map(shipData));
      world.events.drain();
      stop = () => { menu.close(); explain.dispose(); overlays.dispose(); world = null; };
      return 'Combat';
    },
    unmount() { if (stop) { stop(); stop = null; } if (bf) { bf.dispose(); bf = null; } }
  });
})();
