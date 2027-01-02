#!/usr/bin/env node
/* Compares docs/ai/SENSING.md with the code (D72): every measurement, candidate set, planner, cancel rule and state record
   in the code must be listed there, and nothing else. `npm test` runs it. Run it alone: node tools/sensing.js */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DOC = path.join(ROOT, 'docs', 'ai', 'SENSING.md');
const SIM = path.join(ROOT, 'sts', 'js', 'sim');

const sources = dir => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap(e => e.isDirectory() ? sources(path.join(dir, e.name)) : e.name.endsWith('.js') ? [path.join(dir, e.name)] : []);

/** mind.* and status.* fields the simulation writes, the shot log and the marker types. Found by reading the source text. */
function stateNames(STS) {
  const found = new Set(['world.shotLog']);
  for (const file of sources(SIM)) {
    const text = fs.readFileSync(file, 'utf8');
    for (const m of text.matchAll(/\.mind\.(\w+)\s*=(?!=)/g)) found.add('mind.' + m[1]);
    if (file.includes(path.sep + 'mind' + path.sep)) for (const m of text.matchAll(/\bstate(?:\(ctx\))?\.(\w+)\s*=(?!=)/g)) found.add('mind.' + m[1]);
    const init = text.match(/craft\.mind = \{([\s\S]*?)\};/);             // the fields a new mind starts with
    if (init) for (const m of init[1].matchAll(/(?:^|,)\s*(\w+)\s*(?=[:,]|$)/gm)) found.add('mind.' + m[1]);
    for (const m of text.matchAll(/\bstatus\.(\w+)/g)) found.add('status.' + m[1]);
  }
  for (const type of Object.keys(STS.mind.data().markerTypes)) found.add('marker.' + type);
  return [...found].sort();
}

/** What is wrong, one line each; empty when the list and the code agree. Needs the simulation loaded. */
function problems(STS) {
  const reg = STS.mind.registries;
  const code = new Set(['inputs', 'sets', 'planners', 'cancels'].flatMap(k => Object.keys(reg[k])).concat(stateNames(STS)));
  const listed = new Set([...fs.readFileSync(DOC, 'utf8').matchAll(/^\| `([^`]+)` \|.*\| (?:baseline|D\d+) \|\s*$/gm)].map(m => m[1]));
  return [...code].filter(n => !listed.has(n)).map(n => 'in the code, not in SENSING.md (needs approval): ' + n)
    .concat([...listed].filter(n => !code.has(n)).map(n => 'in SENSING.md, not in the code: ' + n));
}

module.exports = { problems, stateNames };
if (require.main === module) {
  const list = problems(require('./load.js').load());
  console.log(list.length ? list.join('\n') : 'SENSING.md matches the code.');
  process.exit(list.length ? 1 : 0);
}
