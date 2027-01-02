#!/usr/bin/env node
/* Runs the whole test suite in Node (the same file the browser runs in sts/tests.html, plus the checks that need Node: the command line tool and the release files).
   Prints the failures and exits with 1 if there are any. Used by `npm test` and by the GitHub Pages workflow.
   `npm test -- "team up" supply` runs only the groups whose name holds one of these (case ignored). */
'use strict';
const path = require('path');
const sts = path.join(__dirname, '..', 'sts', 'js');
require(path.join(sts, 'data', 'catalog.js'));
require(path.join(sts, 'sim', 'rules.js'));
require(path.join(sts, 'tests', 'tests.js'));
require(path.join(sts, 'tests', 'ed-tests.js'));
require(path.join(sts, 'tests', 'projectile-tests.js'));
const only = process.argv.slice(2).map(f => f.toLowerCase());
const results = globalThis.STS.tests.run(only);
const roles = require('./roles.js');                   // sts/js/data/role-files.js must match sts/roles/
let stale = '';
try { if (roles.build(globalThis.STS) !== roles.current()) stale = 'Run `npm run roles`.'; } catch (e) { stale = e.message; }
results.push({ group: 'role files', name: 'the game loads what is in sts/roles/', ok: !stale, detail: stale });
const projectiles = require('./projectiles.js');       // sts/js/data/projectile-files.js must match sts/projectiles/
let old = '';
try { if (projectiles.build() !== projectiles.current()) old = 'Run `npm run projectiles`.'; } catch (e) { old = e.message; }
results.push({ group: 'projectile files', name: 'the game loads what is in sts/projectiles/', ok: !old, detail: old });
require(path.join(sts, 'data', 'demo-scenario.js'));   // a role the demo carries must equal the game's, or Launch Demo refuses it
const shipped = id => JSON.stringify(require(path.join(__dirname, '..', 'sts', 'roles', id + '.json')));
const drifted = (globalThis.STS.demoScenario.roles || []).filter(d => { try { return JSON.stringify(d) !== shipped(d.role.id); } catch (e) { return false; } });
results.push({ group: 'demo roles', name: 'the roles the demo carries match sts/roles/', ok: !drifted.length, detail: drifted.map(d => d.role.id).join() });
const sensing = require('./sensing.js');               // docs/ai/SENSING.md must list what the code measures and keeps (D72)
const unlisted = sensing.problems(globalThis.STS);
results.push({ group: 'sensing list', name: 'docs/ai/SENSING.md matches the code', ok: !unlisted.length, detail: unlisted.join('\n     ') });
const wanted = r => !only.length || only.some(f => r.group.toLowerCase().includes(f));
const real = results.filter(r => !r.note && wanted(r)), failed = real.filter(r => !r.ok);
if (!real.length) { console.error('No test group matches: ' + only.join(', ')); process.exit(1); }
for (const f of failed) console.error('FAIL [' + f.group + '] ' + f.name + (f.detail ? '\n     ' + f.detail : ''));
console.log(real.length + ' tests, ' + failed.length + ' failed' + (only.length ? ' (filtered: ' + only.join(', ') + ')' : ''));
process.exit(failed.length ? 1 : 0);
