// Kiểm tra số trong thẻ weierstrass và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { g, solve, value } from '../js/viz/weierstrass.js';

const grid = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

test('Gốc: max của x/(1+x) trên [0, b] đạt tại b', () => {
  for (const b of [0.5, 2, 4]) { const r = solve('base', b); assert.ok(r.attained && r.argmax === b); assert.ok(grid(0, b, 1000).every(x => g(x) <= g(b) + 1e-15)); }
});

test('Ba phản ví dụ: cận trên đúng và không đạt', () => {
  const b = 2;
  assert.equal(solve('closed', b).sup, 2 / 3);
  assert.ok(grid(0, b, 1000).slice(0, -1).every(x => g(x) < 2 / 3));
  assert.ok(Math.abs(g(b - 1e-9) - 2 / 3) < 1e-9);                                  // xₙ → 2 cho f(xₙ) → 2/3
  assert.ok([1, 10, 1e3, 1e8].every(x => g(x) < 1) && 1 - g(1e8) < 1e-7);           // [0, ∞): sup 1 không đạt
  assert.equal(value('cont', b, b), 0);
  assert.ok(grid(0, b, 1000).every(x => value('cont', b, x) < 2 / 3));               // f(2) = 0, sup 2/3 không đạt
  // Trên lưới ngày càng mịn của K, max của f tiến tới sup nhưng luôn nhỏ hơn sup.
  for (const n of [1e2, 1e3, 1e4]) {
    const m1 = grid(0, b, n).slice(0, -1).reduce((m, x) => Math.max(m, value('closed', b, x)), -Infinity);
    const m3 = grid(0, b, n).reduce((m, x) => Math.max(m, value('cont', b, x)), -Infinity);
    assert.ok(m1 < 2 / 3 && m3 < 2 / 3 && 2 / 3 - m1 < 2 / n);
  }
});

test('Bẫy: x³ − 3x có điểm dừng ±1 nhưng không có max/min toàn cục', () => {
  const f = x => x ** 3 - 3 * x, d = x => 3 * x * x - 3;
  assert.equal(d(1), 0); assert.equal(d(-1), 0);
  assert.ok(f(3) > f(-1) && f(-3) < f(1));
});

test('Bài tập 1: e^{−x²} có max 1, inf 0 không đạt', () => {
  const f = x => Math.exp(-x * x);
  assert.ok(grid(-30, 30, 6000).every(x => f(x) <= 1 && f(x) >= 0)); assert.equal(f(0), 1); assert.ok(f(10) < 1e-40);
});

test('Bài tập 2: chi phí cực tiểu trên tập khả thi bằng nghiệm Cobb–Douglas', () => {
  for (const [a, r, w, q] of [[0.75, 1, 2, 3], [0.3, 2, 1, 1]]) {
    const F = (K, L) => K ** a * L ** (1 - a);
    assert.ok(Math.abs(F(q, q) - q) < 1e-12);                                          // (q, q) khả thi
    // Nghiệm giải tích: K/L = a w / ((1 − a) r).
    const ratio = a * w / ((1 - a) * r), L = q / ratio ** a, K = ratio * L, cmin = r * K + w * L;
    assert.ok(Math.abs(F(K, L) - q) < 1e-9 && cmin <= r * q + w * q + 1e-12);
    for (const M of [0.5, 2, 50]) { const Lm = (q / M ** a) ** (1 / (1 - a)); assert.ok(Math.abs(F(M, Lm) - q) < 1e-9 && r * M + w * Lm >= cmin - 1e-9); }
    for (const K2 of grid(0.05, (r * q + w * q) / r, 400)) { const L2 = (q / K2 ** a) ** (1 / (1 - a)); assert.ok(r * K2 + w * L2 >= cmin - 1e-9); }
  }
});

test('Bài tập 3: hàm nửa liên tục dưới x (x < 1), 0 (x = 1) không đạt sup 1; floor trên [0, 2] đạt max 2', () => {
  const f = x => (x < 1 ? x : 0);
  assert.ok(grid(0, 1, 1000).every(x => f(x) < 1));
  assert.equal(Math.max(...grid(0, 2, 2000).map(Math.floor)), 2);
});
