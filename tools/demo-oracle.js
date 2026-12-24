'use strict';
/* demo-oracle.js: loads the ENGINE section of decisions-demo.html into a Node vm context and returns its internals.
   Usage: const O = require('./demo-oracle.js').load('/path/to/decisions-demo.html'); O.GOALS, O.curve(points, x), O.buildScenario('C', 0, {}, 1) ... */
const fs = require('fs'), vm = require('vm');
const NAMES = ['ACTION_PARAMS','INPUT_OPT_ARGS','ROLE_PARAMS','roleGoals','MARKER_TYPES','CATEGORIES','COMPONENT_CATEGORY','POWER_SOURCE_TYPES','ALWAYS_GOALS','DEFAULT_ROLE','MAX_FACTOR','UNCAPPED_FACTORS','DANGER_ENERGY_FLOOR','DANGER_LOW','DANGER_HIGH','HUNT_RANGE_TOLERANCE','KILL_ESTIMATE_SECONDS','DELIVERED_HERE','DELIVERED_NEAR','SUPPORT_WEIGHT','CONTACT_MEMORY_SECONDS','ENERGY_STRENGTH_FULL','ENERGY_STRENGTH_ZERO','POWER_SWITCH_SECONDS','OFFLINE_SECONDS','SHIELD_PENALTY','SHIELD_FULL_BLOCK','SHIELD_RECHARGE_DELAY_SECONDS','AUTHORITY_RANGE','ACTIONS','CANCELS','FACTOR_KINDS','ACTION_PARAMS','ROLE_PARAMS','INPUT_OPT_ARGS','CONST','HULLS','WEAPONS','SHIELDS','MODULES','GOALS','TASKS','ROLES','INPUTS','SETS','SCENARIOS','makeWorld','addCraft','stepTick','runTicks','curve','evaluate','thinkCycle','thinkNow','buildScenario','buildSnapshot','strengthOf','energyUse','runEnergy','shieldStats','exportBundle','validateLibrary'];
function load(htmlPath) {
  const L = fs.readFileSync(htmlPath, 'utf8').split('\n');
  const s = L.findIndex(l => l.includes('ENGINE-START')), e = L.findIndex(l => l.includes('ENGINE-END'));
  if (s < 0 || e < 0) throw new Error('ENGINE-START / ENGINE-END markers not found');
  const ctx = { console, Math, JSON, Object, Array, Number, String, Set, Map, Infinity, NaN, isFinite, parseInt, parseFloat, Symbol, Date, Error, RegExp,
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} } };
  vm.createContext(ctx);
  vm.runInContext(L.slice(s, e + 1).join('\n') + '\n;globalThis.__O={' + NAMES.map(n => `${n}:(typeof ${n}!=='undefined'?${n}:undefined)`).join(',') + '};', ctx);
  return ctx.__O;
}
module.exports = { load, NAMES };
