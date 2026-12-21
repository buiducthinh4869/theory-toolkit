// Kiểm tra số trong thẻ continuity-metric và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { A, JUMP, deltaStar, jumpy, smooth } from '../js/viz/continuity-metric.js';

test('Hàm trơn: δ* > 0 và mọi x trong (c − δ*, c + δ*) cho |f(x) − f(c)| < ε', () => {
  for (const c of [0.3, 0.9, A, 2.4]) for (const e of [0.02, 0.1, 0.5]) {
    const d = deltaStar(smooth, c, e); assert.ok(d > 0);
    for (let k = -200; k <= 200; k++) { const x = c + (k / 201) * d; if (x >= 0 && x <= 3) assert.ok(Math.abs(smooth(x) - smooth(c)) < e); }
  }
});

test('Phá liên tục: tại A, ε ≤ bước nhảy thì δ* = 0; ε lớn hơn thì δ* > 0', () => {
  for (const e of [0.05, 0.3, 0.59]) assert.ok(deltaStar(jumpy, A, e) < 2e-4);
  assert.ok(deltaStar(jumpy, A, 0.7) > 0.01);
  for (const n of [10, 1e3, 1e6]) assert.ok(Math.abs(jumpy(A - 1 / n) - (jumpy(A) - JUMP)) < 1.2 / n);
});

test('Phản ví dụ trong thẻ: f(x) = x (x < 1), x + 1 (x ≥ 1)', () => {
  const f = x => (x < 1 ? x : x + 1);
  for (let n = 2; n < 1e4; n *= 3) assert.ok(Math.abs(f(1 - 1 / n) - f(1)) > 0.5);
  // f^{-1}((3/2, ∞)) = [1, ∞): 1 thuộc, các điểm 1 − 1/n không thuộc.
  assert.ok(f(1) > 1.5 && [2, 10, 1e6].every(n => f(1 - 1 / n) <= 1.5));
});

test('Bẫy: δ lớn nhất cho 1/x tại c bằng εc²/(1 + εc)', () => {
  for (const c of [0.1, 0.3, 0.7]) for (const e of [0.1, 1]) {
    const d = e * c * c / (1 + e * c);
    assert.ok(Math.abs(1 / (c - d) - 1 / c - e) < 1e-9);                       // biên trái đạt đúng ε
    assert.ok(1 / c - 1 / Math.min(0.999999, c + d) < e);                      // bên phải còn trong dải
  }
});

test('Bẫy: xy/(x² + y²) bằng 0 trên trục, bằng 1/2 trên đường chéo', () => {
  const f = (x, y) => (x === 0 && y === 0 ? 0 : x * y / (x * x + y * y));
  for (const t of [1, 1e-3, 1e-9]) { assert.equal(f(t, 0), 0); assert.equal(f(0, t), 0); assert.ok(Math.abs(f(t, t) - 0.5) < 1e-15); }
});

test('Bài tập: |max(a,b) − max(a′,b′)| ≤ max(|a − a′|, |b − b′|); e^{−n} → 0 ∉ (0, 1]', () => {
  let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 4 - 2;
  for (let i = 0; i < 20000; i++) { const a = r(), b = r(), p = r(), q = r(); assert.ok(Math.abs(Math.max(a, b) - Math.max(p, q)) <= Math.max(Math.abs(a - p), Math.abs(b - q)) + 1e-15); }
  for (let n = 1; n < 700; n++) assert.ok(Math.exp(-n) > 0 && Math.exp(-n) <= 1);
});
