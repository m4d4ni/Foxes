// Checks the real code inside index.html. Run with: node tests/game.test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// every inline script must at least parse
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach(code => new vm.Script(code));

// two elements sharing an id would mix up their styles and behaviour
const markup = html.replace(/(<script[^>]*>)[\s\S]*?<\/script>/g, '$1');
const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
assert.deepStrictEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], 'ids must be unique');

const engine = html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const {make, solutions, rate, tierOf, TIER} = vm.runInNewContext(`${engine};({make, solutions, rate, tierOf, TIER})`);
const lists = vm.runInNewContext(html.match(/<script id="quilt-data">([\s\S]*?)<\/script>/)[1] + ';LEVELS');

function check(p, name) {
  assert.strictEqual(solutions(p, 3).length, 1, `${name}: must have exactly one answer`);
  assert.ok(rate(p), `${name}: must be solvable without guessing`);
}

const all = Object.values(lists).flat();
assert.strictEqual(new Set(all).size, all.length, 'quilts must not repeat');
let combinations = 0;
for (const n of [5, 6, 7, 8, 9, 10]) for (const [tier, letter] of [...'EMHX'].entries()) for (const kind of 'pb') {
  const key = n + letter + kind, list = lists[key];
  combinations++;
  assert.strictEqual(list?.length, 50, `${key}: expected 50 quilts`);
  list.forEach((text, i) => {
    const name = `${key} quilt ${i + 1}`, [size, patches, buttons] = text.split('|');
    assert.strictEqual(+size, n, `${name}: wrong board size`);
    assert.strictEqual(patches.length, n * n, `${name}: wrong number of squares`);
    assert.strictEqual(!!buttons, kind === 'b', `${name}: wrong buttons`);
    const p = {
      n,
      reg: [...patches].map(c => c.charCodeAt(0) - 97),
      clue: Object.fromEntries(buttons ? buttons.split(',').map(b => b.split(':').map(Number)) : []),
    };
    check(p, name);
    assert.strictEqual(TIER[tierOf(rate(p))], TIER[tier], `${name}: graded at the wrong difficulty`);
  });
}
assert.strictEqual(Object.keys(lists).length, combinations, 'unexpected extra list');

// quilts of earlier versions must still point at real ones, so saved progress survives
const read = name => JSON.parse(html.match(new RegExp(`const ${name} = ([\\[{][\\s\\S]*?[\\]}]);`))[1]);
const moved = read('MOVED'), targets = Object.values(moved).flat().filter(Boolean);
assert.strictEqual(targets.length, 197, 'old progress map is incomplete');   // the three 4 x 4 quilts were retired
assert.strictEqual(new Set(targets).size, targets.length, 'old progress map has repeats');
targets.forEach(k => assert.ok(lists[k.slice(0, k.search(/[pb]/) + 1)]?.[k.slice(k.search(/[pb]/) + 1) - 1], `old progress points at missing ${k}`));
read('WAS').forEach(k => assert.ok(k[0] in moved, `old progress points at missing ${k}`));

let made = 0;
for (const n of [5, 6, 7, 8, 9]) for (const tier of [0, 1, 2, 3]) for (let k = 0; k < 5; k++) {
  check(make(`test-${n}-${tier}-${k}-${Math.random()}`, n, n > 7 ? n - 5 : 0, tier), `random ${n} x ${n}`);
  made++;
}

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
manifest.icons.forEach(i => assert.ok(fs.existsSync(path.join(root, i.src)), `missing ${i.src}`));
console.log(`OK: ${all.length} quilts and ${made} random boards checked.`);
