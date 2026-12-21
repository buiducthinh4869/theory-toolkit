// Kiểm tra số trong thẻ supermodularity và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CASES, rect } from '../js/viz/supermodularity.js';
const close = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const G = [0.05, 0.2, 0.35, 0.6, 0.8, 0.95];
const all = (f, ok) => { for (const a of G) for (const b of G) for (const c of G) for (const d of G) { const r = rect(f, [a, b], [c, d]); if (!ok(r.same - r.mixed)) return false; } return true; };

test('Gốc: √(xy) thỏa bất đẳng thức trên mọi hình chữ nhật; đạo hàm chéo khớp sai phân', () => {
  assert.ok(all(CASES.base.f, d => d >= -1e-12));
  for (const k in CASES) { const h = 1e-4, { f, c } = CASES[k]; for (const x of G) for (const y of G) assert.ok(close((f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h * h), c(x, y), 1e-3)); }
});
test('Phá: 0,12 < 0,21 tại hình chữ nhật trong thẻ', () => { const r = rect(CASES.cross.f, [0.6, 0.2], [0.9, 0.8]); assert.ok(close(r.same, 0.12) && close(r.mixed, 0.21)); });
test('Miền không là hộp: 2 > 0 dù đạo hàm chéo bằng 0', () => { const f = (x, y) => (Math.abs(x - y) > 0.5 ? 1 : 0); const r = rect(f, [1, 0], [0, 1]); assert.equal(r.mixed, 2); assert.equal(r.same, 0); });
test('Bài tập 1', () => {
  const yes = d => d >= -1e-12, no = d => d <= 1e-12;
  assert.ok(all((x, y) => x ** 0.7 * y ** 2, yes) && all((x, y) => (x + y) ** 2, yes) && all((x, y) => Math.min(x, y), yes));
  assert.ok(all((x, y) => Math.log(x + y), no) && all((x, y) => Math.max(x, y), no) && !all((x, y) => Math.max(x, y), yes));
});
test('Bài tập 2: r giảm thì cả k và l tối ưu không giảm (F = k^0,3 l^0,5, p = 3)', () => {
  const best = r => { let m = [-Infinity]; for (let k = 0.05; k < 3; k += 0.05) for (let l = 0.05; l < 6; l += 0.05) { const v = 3 * k ** 0.3 * l ** 0.5 - r * k - l; if (v > m[0]) m = [v, k, l]; } return m; };
  const a = best(1), b = best(0.7); assert.ok(b[1] >= a[1] && b[2] >= a[2] && b[2] > a[2]);
});
test('Bài tập 3: −e^(−x−y) và e^(x−y) không supermodular', () => { for (const f of [(x, y) => -Math.exp(-x - y), (x, y) => Math.exp(x - y)]) assert.ok(rect(f, [0, 1], [1, 0]).same < rect(f, [0, 1], [1, 0]).mixed); });
