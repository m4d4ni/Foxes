// Checks the real code inside index.html. Run with: node tests/game.test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// every inline script must at least parse
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach(code => new vm.Script(code));

const engine = html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const {make, solutions, rate, tierOf, TIER} = vm.runInNewContext(`${engine};({make, solutions, rate, tierOf, TIER})`);
const ladders = JSON.parse(html.match(/const LEVELS = (\[[\s\S]*?\]);/)[1]);

function check(p, name) {
  assert.strictEqual(solutions(p, 3).length, 1, `${name}: must have exactly one answer`);
  assert.ok(rate(p), `${name}: must be solvable without guessing`);
}

const all = ladders.flat();
assert.strictEqual(ladders.length, 4, 'expected one ladder per difficulty');
assert.strictEqual(new Set(all).size, all.length, 'quilts must not repeat');
ladders.forEach((ladder, tier) => {
  assert.strictEqual(ladder.length, 50, `${TIER[tier]}: expected 50 quilts`);
  ladder.forEach((text, i) => {
    const name = `${TIER[tier]} quilt ${i + 1}`, [n, patches, buttons] = text.split('|');
    assert.strictEqual(patches.length, n * n, `${name}: wrong number of squares`);
    const p = {
      n: +n,
      reg: [...patches].map(c => c.charCodeAt(0) - 97),
      clue: Object.fromEntries(buttons ? buttons.split(',').map(b => b.split(':').map(Number)) : []),
    };
    check(p, name);
    assert.strictEqual(TIER[tierOf(rate(p))], TIER[tier], `${name}: graded at the wrong difficulty`);
  });
});

// every quilt of the old single list must still point at a real quilt, so saved progress survives
const was = JSON.parse(html.match(/const WAS = (\[[\s\S]*?\]);/)[1]);
assert.strictEqual(was.length, 80, 'old progress map is incomplete');
assert.strictEqual(new Set(was).size, 80, 'old progress map has repeats');
was.forEach(k => assert.ok(ladders['EMHX'.indexOf(k[0])]?.[k.slice(1) - 1], `old progress points at missing ${k}`));

let made = 0;
for (const n of [5, 6, 7, 8, 9]) for (const tier of [0, 1, 2, 3]) for (let k = 0; k < 5; k++) {
  check(make(`test-${n}-${tier}-${k}-${Math.random()}`, n, n > 7 ? n - 5 : 0, tier), `random ${n} x ${n}`);
  made++;
}

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
manifest.icons.forEach(i => assert.ok(fs.existsSync(path.join(root, i.src)), `missing ${i.src}`));
console.log(`OK: ${all.length} quilts and ${made} random boards checked.`);
