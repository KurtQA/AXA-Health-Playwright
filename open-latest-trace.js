// open-latest-trace.js
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const dir = path.resolve('test-results', 'traces');
if (!fs.existsSync(dir)) {
  console.error('No trace directory:', dir);
  process.exit(1);
}

const zips = fs
  .readdirSync(dir)
  .filter(f => f.toLowerCase().endsWith('.zip'))
  .map(f => ({ f, t: fs.statSync(path.join(dir, f)).mtimeMs }))
  .sort((a, b) => b.t - a.t);

if (!zips.length) {
  console.error('No trace .zip found in', dir);
  process.exit(1);
}

const latest = path.join(dir, zips[0].f);
console.log('Opening latest trace →', latest);

const p = spawn('npx', ['playwright', 'show-trace', latest], { stdio: 'inherit', shell: true });
p.on('exit', code => process.exit(code ?? 0));