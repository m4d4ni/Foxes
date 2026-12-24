// Checks the real code inside index.html. Run with: node tests/game.test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// every inline script must at least parse
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach(code => new vm.Script(code));

const engine = html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const {make, solutions, rate} = vm.runInNewContext(`${engine};({make, solutions, rate})`);
const levels = JSON.parse(html.match(/const LEVELS = (\[[\s\S]*?\]);/)[1]);

function check(p, name) {
  assert.strictEqual(solutions(p, 3).length, 1, `${name}: must have exactly one answer`);
  assert.ok(rate(p), `${name}: must be solvable without guessing`);
}

assert.strictEqual(levels.length, 80, 'expected 80 quilts');
assert.strictEqual(new Set(levels).size, levels.length, 'quilts must not repeat');
levels.forEach((text, i) => {
  const [n, patches, buttons] = text.split('|');
  assert.strictEqual(patches.length, n * n, `Quilt ${i + 1}: wrong number of squares`);
  check({
    n: +n,
    reg: [...patches].map(c => c.charCodeAt(0) - 97),
    clue: Object.fromEntries(buttons ? buttons.split(',').map(b => b.split(':').map(Number)) : []),
  }, `Quilt ${i + 1}`);
});

let made = 0;
for (const n of [5, 6, 7, 8, 9]) for (const tier of [0, 1, 2, 3]) for (let k = 0; k < 5; k++) {
  check(make(`test-${n}-${tier}-${k}-${Math.random()}`, n, n > 7 ? n - 5 : 0, tier), `random ${n} x ${n}`);
  made++;
}

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
manifest.icons.forEach(i => assert.ok(fs.existsSync(path.join(root, i.src)), `missing ${i.src}`));
console.log(`OK: ${levels.length} quilts and ${made} random boards checked.`);
