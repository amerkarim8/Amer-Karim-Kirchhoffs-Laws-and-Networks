import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const K = require('../lib.js');
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('currents into a junction equal the currents out', () => {
  const r = K.junction([5], [3, 2]);
  near(r.inSum, 5);
  near(r.outSum, 5);
  assert.equal(r.balanced, true);
  assert.match(r.verdict, /متوازنة/);
});

test('a junction that does not balance says so and by how much', () => {
  const r = K.junction([5, 1], [4]);
  assert.equal(r.balanced, false);
  near(r.difference, 2);
  assert.match(r.verdict, /مش متوازنة/);
});

test('the emfs round a loop equal the drops', () => {
  const r = K.loop([6], [2, 4]);
  near(r.emfSum, 6);
  near(r.dropSum, 6);
  assert.equal(r.balanced, true);
});

test('a loop missing an emf reports what is missing', () => {
  const r = K.loop([6], [2, 6]);
  near(r.missingEmf, 2);
  assert.equal(r.balanced, false);
});

test('a two-mesh network with one emf', () => {
  const r = K.twoMesh(1, 1, 1, 6, 0);
  near(r.i1, 4);
  near(r.i2, 2);
  near(r.shared, 2);
  assert.match(r.sharedDirection, /من اليسار/);
});

test('the power the emfs give is the power the resistors take', () => {
  const r = K.twoMesh(1, 1, 1, 6, 0);
  near(r.totalPower, r.emfPower, 1e-9);
  near(r.totalPower, 24);
});

test('two emfs pushing the same way add to the shared current', () => {
  const both = K.twoMesh(2, 2, 1, 10, 10);
  const one = K.twoMesh(2, 2, 1, 10, 0);
  assert.ok(both.i1 > one.i1);
  assert.ok(both.i2 > one.i2);
});

test('emfs in opposition can cancel the shared current', () => {
  const r = K.twoMesh(1, 1, 1, 6, 6);
  near(r.shared, 0, 1e-12);
  assert.match(r.sharedDirection, /مفيش تيار/);
});

test('a symmetric network splits the current evenly', () => {
  const r = K.twoMesh(1, 1, 1, 6, 6);
  near(r.i1, r.i2);
});

test('the refusals carry their Arabic messages', () => {
  assert.throws(() => K.junction([], [1]), /تيار داخل وتيار خارج/);
  assert.throws(() => K.junction([-1], [1]), /التيار لازم يكون موجب أو صفر/);
  assert.throws(() => K.loop([6], [-2]), /هبوط الجهد لازم يكون موجب أو صفر/);
  assert.throws(() => K.twoMesh(0, 1, 1, 6, 0), /المقاومة الأولى لازم يكون أكبر من صفر/);
  assert.throws(() => K.twoMesh(1, 1, 0, 6, 0), /المقاومة المشتركة لازم يكون أكبر من صفر/);
  assert.throws(() => K.twoMesh(1, 1, 1, 'x', 0), /قيمة غير صالحة/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Kirchhoff.twoMesh, 'function');
  near(sandbox.Kirchhoff.twoMesh(1, 1, 1, 6, 0).i1, 4);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not solve the network itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Kirchhoff\.junction/);
  assert.match(page, /Kirchhoff\.loop/);
  assert.match(page, /Kirchhoff\.twoMesh/);
  const inline = page.split('<script>')[1] || '';
  assert.doesNotMatch(inline, /\/\s*det/);
});
