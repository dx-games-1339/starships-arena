#!/usr/bin/env node
/* Every step ends with this: node tools/ed-closeout.js S11 "one line: what was done" ["carry-over / notes for later steps"]
   1. runs the whole test suite (npm test equivalent) and refuses to package when a test fails (use --force to package a failing state on purpose),
   2. appends a row to docs/ed/PROGRESS.md,
   3. zips the project to /mnt/user-data/outputs/sts-ed-<step>.zip (without node_modules, .git, other zips). Then send that zip to the user and stop. */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const args = process.argv.slice(2).filter(a => a !== '--force'), force = process.argv.includes('--force');
const [step, summary, notes] = args;
if (!step || !summary) { console.error('usage: node tools/ed-closeout.js S11 "summary" ["notes for later steps"]'); process.exit(2); }
const root = path.join(__dirname, '..');
const r = cp.spawnSync(process.execPath, [path.join(__dirname, 'test.js')], { cwd: root, encoding: 'utf8' });
const line = (r.stdout.trim().split('\n').pop() || '');
process.stdout.write(r.stdout); process.stderr.write(r.stderr);
if (r.status !== 0 && !force) { console.error('Tests fail: fix them first (or --force).'); process.exit(1); }
const dir = path.join(root, 'docs', 'ed'); fs.mkdirSync(dir, { recursive: true });
const pf = path.join(dir, 'PROGRESS.md');
if (!fs.existsSync(pf)) fs.writeFileSync(pf, '# Energy and decision systems: progress log\n\nOne row per finished step (written by tools/ed-closeout.js). Read the last rows and every "Notes" cell that names your step before you start.\n\n| Step | Tests | What was done | Notes for later steps / carry-over |\n|---|---|---|---|\n');
fs.appendFileSync(pf, '| ' + step + ' | ' + line.replace(/\|/g, '/') + ' | ' + summary.replace(/\|/g, '/') + ' | ' + (notes || '').replace(/\|/g, '/').replace(/\n/g, ' ') + ' |\n');
const outDir = fs.existsSync('/mnt/user-data/outputs') ? '/mnt/user-data/outputs' : path.join(root, '..');
const zip = path.join(outDir, 'sts-ed-' + step + '.zip'); if (fs.existsSync(zip)) fs.unlinkSync(zip);
const z = cp.spawnSync('zip', ['-qr', zip, '.', '-x', 'node_modules/*', '.git/*', '*.zip'], { cwd: root, encoding: 'utf8' });
if (z.status !== 0) { // no zip command: use python
  const py = 'import zipfile,os,sys\nz=zipfile.ZipFile(sys.argv[1],"w",zipfile.ZIP_DEFLATED)\nfor d,ds,fs in os.walk("."):\n  ds[:]=[x for x in ds if x not in("node_modules",".git")]\n  for f in fs:\n    if not f.endswith(".zip"): z.write(os.path.join(d,f))\nz.close()';
  cp.execFileSync('python3', ['-c', py, zip], { cwd: root });
}
console.log('Packaged ' + zip + ' (' + (fs.statSync(zip).size / 1024).toFixed(0) + ' KB). Next: send it to the user, then stop.');
