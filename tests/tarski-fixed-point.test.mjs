// Kiểm tra số trong thẻ tarski-fixed-point và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { N, down, fixedPoints, gap, iterate, step } from '../js/viz/tarski-fixed-point.js';
const close = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const inc = () => Array.from({ length: N }, () => Math.round(100 * rnd()) / 100).sort((a, b) => a - b);

test('Hàm bậc thang tăng bất kỳ có điểm bất động; điểm lớn nhất là sup{x ≤ f(x)}, nhỏ nhất là inf{f(x) ≤ x}', () => {
  for (let k = 0; k < 400; k++) { const h = inc(), p = fixedPoints(h); assert.ok(p.length > 0);
    let hi = 0, lo = 1; for (let i = 0; i <= 1000; i++) { const x = i / 1000; if (x <= step(h, x) + 1e-12) hi = Math.max(hi, x); if (step(h, x) <= x + 1e-12) lo = Math.min(lo, x); }
    assert.ok(close(hi, p.at(-1)) && close(lo, p[0]), h.join());
    assert.ok(close(iterate(x => step(h, x), 0, 10).at(-1), p[0]) && close(iterate(x => step(h, x), 1, 10).at(-1), p.at(-1))); }
});
test('(c): nâng f thì điểm nhỏ nhất và lớn nhất không giảm', () => {
  for (let k = 0; k < 400; k++) { const h = inc(), u = inc().map((v, i) => Math.max(v, h[i])), a = fixedPoints(h), b = fixedPoints(u); assert.ok(a[0] <= b[0] + 1e-12 && a.at(-1) <= b.at(-1) + 1e-12); }
});
test('Phá tăng và phá đầy đủ', () => {
  for (let i = 0; i <= 10000; i++) assert.ok(Math.abs(down(i / 10000) - i / 10000) > 0.1);
  assert.equal(gap(0.5), 0.5); assert.ok(iterate(gap, 0, 40).every(x => x < 0.5) );
});
test('Bài tập 1 và 2', () => {
  const f = x => (x < 0.5 ? 0.3 : 0.7); assert.equal(f(0.3), 0.3); assert.equal(f(0.7), 0.7);
  const g = s => x => Math.min(1, Math.max(0, 2 * x + s)); for (const x of [0, 0.1, 1]) assert.ok(close(g(-0.1)(x), x));
  for (let i = 0; i <= 1000; i++) assert.equal(close(g(0.1)(i / 1000), i / 1000, 1e-9), i === 1000);
});
test('Bài tập 3: x_k = 1/2 − 2^(−k−1), giới hạn 1/2 không là điểm bất động', () => {
  const f = x => (x < 0.5 ? 0.25 + x / 2 : 1); iterate(f, 0, 30).forEach((x, k) => assert.ok(close(x, 0.5 - 2 ** (-k - 1), 1e-12))); assert.equal(f(0.5), 1); assert.equal(f(1), 1);
});
