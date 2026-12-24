#!/usr/bin/env node
/* Step S10 tool: generates sts/js/data/decisions.js from the demo (reference/decisions-demo.html) by running its ENGINE section in a vm (tools/demo-oracle.js).
   node tools/ed-extract-data.js <demo.html> <out.js>     for comparison only; sts/js/data/decisions.js is edited by hand
   Only plain data is exported (roles, goals, tasks, constants, marker types). Code registries (inputs, sets, actions, cancel rules) are NOT exported: they are ported by hand. */
'use strict';
const fs = require('fs'), path = require('path');
const { load } = require('./demo-oracle.js');
const owner = require('./ed-owner-changes.js');
const root = path.join(__dirname, '..');
const src = process.argv[2] || path.join(root, 'docs', 'reference', 'decisions-demo.html');
const out = process.argv[3];   // no default: sts/js/data/decisions.js is edited by hand now and must not be overwritten
if (!out) { console.error('The demo is no longer the source of the role data. To write a copy for comparison: node tools/ed-extract-data.js <demo.html> <out.js>'); process.exit(2); }
const O = load(src);
const C = Object.assign({}, O.CONST); delete C.weapon;            // the demo's placeholder weapon model is not ported (decision D16)
const data = {
  constants: C, roles: O.ROLES, goals: O.GOALS, tasks: O.TASKS, markerTypes: O.MARKER_TYPES, categories: O.CATEGORIES, componentCategory: O.COMPONENT_CATEGORY,
  powerSourceTypes: O.POWER_SOURCE_TYPES, alwaysGoals: O.ALWAYS_GOALS, defaultRole: O.DEFAULT_ROLE, maxFactor: O.MAX_FACTOR, uncappedFactors: [...O.UNCAPPED_FACTORS],
  authorityRange: O.AUTHORITY_RANGE,
  numbers: { offlineSeconds: O.OFFLINE_SECONDS, powerSwitchSeconds: O.POWER_SWITCH_SECONDS, shieldPenalty: O.SHIELD_PENALTY, shieldFullBlock: O.SHIELD_FULL_BLOCK, shieldRechargeDelaySeconds: O.SHIELD_RECHARGE_DELAY_SECONDS,
    dangerEnergyFloor: O.DANGER_ENERGY_FLOOR, dangerLow: O.DANGER_LOW, dangerHigh: O.DANGER_HIGH, huntRangeTolerance: O.HUNT_RANGE_TOLERANCE, killEstimateSeconds: O.KILL_ESTIMATE_SECONDS,
    deliveredHere: O.DELIVERED_HERE, deliveredNear: O.DELIVERED_NEAR, supportWeight: O.SUPPORT_WEIGHT, contactMemorySeconds: O.CONTACT_MEMORY_SECONDS, energyStrengthFull: O.ENERGY_STRENGTH_FULL, energyStrengthZero: O.ENERGY_STRENGTH_ZERO,
    maxFactor: O.MAX_FACTOR,
    preferredRange: 500, overguarding: 1, highValueThreshold: 500, rallyOdds: 0.5,
    noCandidatePenalty: 100, chargeUpFull: 0.98,
    underFireSeconds: 30,   // ship settings and rally threshold (plan step S20)
    orderAuthorityMargin: 0.5 }   // authority an issuer needs above its target (plan step S43)
};
const plain = JSON.parse(JSON.stringify(data));   // never change the oracle's own objects
for (const line of owner.apply(plain)) console.log('owner change: ' + line);
// ---- role constants (S18): the demo's parameter lists with their defaults evaluated, and which constants a role may change
const spec = p => ({ k: p.k, label: p.label, unit: p.unit || '', min: p.min, max: p.max, step: p.step });
const table = src => Object.fromEntries(Object.entries(src).map(([id, list]) => [id, list.map(p => Object.assign(spec(p), { def: p.def() }))]));
plain.actionParams = table(O.ACTION_PARAMS); plain.inputArgs = table(O.INPUT_OPT_ARGS);
plain.roleGoals = Object.fromEntries(Object.entries(O.ROLES).map(([id, r]) => [id, [...O.roleGoals(r)]]));
plain.roleParams = O.ROLE_PARAMS.filter(p => p.k !== 'authority').map(   // a craft value, not a role setting (owner change 6)
  p => Object.assign(spec(p), { byRole: Object.fromEntries(Object.keys(O.ROLES)
  .filter(id => !p.uses || (typeof p.uses === 'function' ? p.uses({ role: id }) : plain.roleGoals[id].some(g => p.uses.includes(g))))
  .map(id => [id, p.k in plain.numbers ? plain.numbers[p.k] : p.def({ role: id })])) }));
const owners = Object.keys(O.TASKS).filter(id => O.TASKS[id].action);
plain.actionOwners = Object.fromEntries(owners.map(id => [id, owners.find(o => O.TASKS[o].action === O.TASKS[id].action)]));
for (const [id, { settings }] of Object.entries(owner.ADDED_ROLES)) {   // not in the demo: no goals, only their settings
  plain.roleGoals[id] = [];
  for (const p of plain.roleParams) if (p.k in settings) p.byRole[id] = settings[p.k];
}
// Game properties (they stay in Game Balance, R1), demo scenario values, and numbers that already have an a:, p: or input argument key.
const notRole = ['tickSeconds', 'thinkCycleSeconds', 'visibilityHoldSeconds', 'visibilityDecaySeconds', 'worldSize', 'combatRaptorSpacing', 'combatPairCenter', 'skirmishRadius', 'offlineSeconds', 'powerSwitchSeconds', 'shieldPenalty', 'shieldFullBlock', 'shieldRechargeDelaySeconds',
  'markerRange', 'markerLifetimeSeconds', 'markerSafeValue', 'powerDrawRange', 'powerDrawValue', 'positionMarkerRange', 'positionMarkerLifetime', 'coverMarkerRange', 'coverMarkerLifetime', 'interceptMarkerRange', 'interceptMarkerLifetime', 'interceptMarkerDistanceFactor',
  'lowGenerationPerSecond', 'interceptMarkerRenewSeconds', 'markerCooldownSeconds', 'highShield', 'intelligence', 'defaultTaskDeadline', ...O.ROLE_PARAMS.map(p => p.k), 'huntRangeTolerance'];
plain.roleConstants = [...Object.keys(plain.constants), ...Object.keys(plain.numbers)].filter(k => !notRole.includes(k));
plain.traceLimit = 20;   // thinking cycles kept per craft (plan step S25)
plain.limits = { score: [-200, 200, 1], wide: [-100000, 100000, 0.01] };
const json = JSON.stringify(plain);
if (JSON.stringify(JSON.parse(json)) !== json) throw new Error('data is not plain JSON');
const body = '/* GENERATED by tools/ed-extract-data.js from docs/reference/decisions-demo.html (ENGINE section). Do not edit by hand: change the demo or the generator.\n' +
  '   Plain data of the decision model (roles, goals, tasks, constants). The code that reads it is in js/sim/mind/. Names of inputs, query sets, actions and cancel rules are strings resolved by registries there. */\n' +
  '(function (root) {\n  \'use strict\';\n  const STS = root.STS = root.STS || {};\n  const freeze = o => { for (const v of Object.values(o)) if (v && typeof v === \'object\') freeze(v); return Object.freeze(o); };\n' +
  '  const decisions = ' + json.replace(/\],\[/g, '],\n[').replace(/\},\{/g, '},\n{') + ';\n' +
  '  // STS.data is frozen by catalog.js: publish a new frozen object that also carries the decision data (same pattern as maps.js).\n' +
  '  STS.data = Object.freeze(Object.assign({}, STS.data, { decisions: freeze(decisions) }));\n})(typeof globalThis !== \'undefined\' ? globalThis : window);\n';
fs.writeFileSync(out, body);
console.log('wrote ' + path.relative(process.cwd(), out) + ': ' + Object.keys(plain.roles).length + ' roles, ' + Object.keys(O.GOALS).length + ' goals, ' + Object.keys(O.TASKS).length + ' tasks, ' + (body.length / 1024).toFixed(0) + ' KB');
