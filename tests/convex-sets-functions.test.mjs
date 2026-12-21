// Kiểm tra số trong thẻ convex-sets-functions và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAP, base, gap, inS, localMins, wavy } from '../js/viz/convex-sets-functions.js';

const grid = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

test('Gốc: khoảng cách Jensen không âm, một cực tiểu toàn cục tại 0,3', () => {
  for (const a of grid(-2, 2, 20)) for (const b of grid(-2, 2, 20)) for (const t of grid(0, 1, 10)) assert.ok(gap(base, a, b, t) >= -1e-12);
  const m = localMins('base'); assert.equal(m.length, 1); assert.ok(Math.abs(m[0] - 0.3) < 2e-3);
});

test('Phá miền lồi: −0,8 là cực tiểu địa phương với f = 0,684, nhưng f(0,8) = 0,3', () => {
  assert.ok(Math.abs(base(-GAP) - 0.684) < 1e-12 && Math.abs(base(GAP) - 0.3) < 1e-12);
  const m = localMins('domain'); assert.deepEqual(m.map(x => +x.toFixed(2)), [-0.8, 0.8]);
  assert.ok(!inS('domain', 0) && inS('domain', -0.8) && inS('domain', 0.8));
});

test('Phá f lồi: dây cung từ −1 tới 1 bằng 0 tại 0, f(0) = 1; cực tiểu địa phương 0,29 và toàn cục −0,31', () => {
  assert.ok(Math.abs(gap(wavy, -1, 1, 0.5) - (0.5 * (wavy(-1) + wavy(1)) - 1)) < 1e-12);
  assert.equal(0.5 * wavy(-1) + 0.5 * wavy(1), 0); assert.equal(wavy(0), 1);
  const m = localMins('f'); assert.equal(m.length, 2);
  assert.ok(Math.abs(m[0] + 1.04) < 0.01 && Math.abs(wavy(m[0]) + 0.31) < 0.01);
  assert.ok(Math.abs(m[1] - 0.96) < 0.01 && Math.abs(wavy(m[1]) - 0.29) < 0.01);
});

test('Điều kiện 3: −x² không lồi; √|x| có tập mức dưới là đoạn nhưng không lồi', () => {
  assert.ok(gap(x => -x * x, -1, 1, 0.5) < 0);
  assert.ok(gap(x => Math.sqrt(Math.abs(x)), 0, 1, 0.5) < 0);
});

test('Bài tập 2b: x²/y có ma trận Hess nửa xác định dương; bài tập 3c: chi phí lõm theo w', () => {
  let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2000; i++) {
    const x = 4 * r() - 2, y = 0.1 + 3 * r(), z1 = 2 * r() - 1, z2 = 2 * r() - 1;
    const q = (2 / y) * z1 * z1 + 2 * (-2 * x / (y * y)) * z1 * z2 + (2 * x * x / y ** 3) * z2 * z2;
    assert.ok(q >= -1e-9);
  }
  const X = Array.from({ length: 50 }, (_, i) => { const t = (i + 0.5) / 50 * Math.PI / 2; return [Math.cos(t) ** 2 * 3, Math.sin(t) ** 2 * 3 + 0.2]; });
  const c = w => Math.min(...X.map(x => w[0] * x[0] + w[1] * x[1]));
  for (let i = 0; i < 500; i++) { const w = [r() + 0.1, r() + 0.1], v = [r() + 0.1, r() + 0.1], t = r(); assert.ok(c([t * w[0] + (1 - t) * v[0], t * w[1] + (1 - t) * v[1]]) >= t * c(w) + (1 - t) * c(v) - 1e-12); }
});
