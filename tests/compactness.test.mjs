// Kiểm tra số trong thẻ compactness và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { K, picks, strip, x } from '../js/viz/compactness.js';

test('Dãy con chọn được tăng ngặt và hội tụ về (1, 0)', () => {
  const p = picks(K);
  for (let i = 1; i < p.length; i++) assert.ok(p[i] > p[i - 1]);
  p.forEach((n, i) => { const q = x(n); assert.ok(Math.hypot(q[0] - 1, q[1]) < 1 / (2 * (i + 1)) + 1 / n + 1e-12); });
  for (let n = 1; n < 2000; n++) assert.ok(Math.hypot(...x(n)) <= 1);
  const far = picks(40), q = x(far[far.length - 1]); assert.ok(Math.hypot(q[0] - 1, q[1]) < 0.02);   // giới hạn (1, 0)
});

test('Phá đóng: các số hạng nằm trong hình tròn mở, giới hạn (1, 0) có chuẩn 1', () => {
  for (const n of picks(K)) assert.ok(Math.hypot(...x(n)) < 1);
});

test('Phá bị chặn: (n/8, sin n) nằm trong dải và ‖x(n)‖ ≥ n/8', () => {
  for (let n = 1; n < 1000; n++) { const q = strip(n); assert.ok(Math.abs(q[1]) <= 1 && Math.hypot(...q) >= n / 8); }
});

test('Bài tập: e_n trong ℓ² cách nhau √2; tập ngân sách bị chặn', () => {
  const N = 40, e = n => Array.from({ length: N }, (_, i) => (i === n ? 1 : 0));
  for (let n = 0; n < N; n++) for (let k = 0; k < n; k++) { const a = e(n), b = e(k); assert.ok(Math.abs(Math.hypot(...a.map((v, i) => v - b[i])) - Math.SQRT2) < 1e-15); }
  // (c1, c2, a) ngẫu nhiên thỏa ràng buộc nằm trong hộp của lời giải.
  const w1 = 3, w2 = 2, R = 1.1, p1 = 2, p2 = 0.5; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let hits = 0;
  for (let i = 0; i < 200000; i++) {
    const a = -10 + 20 * r(), c1 = 10 * r(), c2 = 20 * r();
    if (p1 * c1 + a <= w1 && p2 * c2 <= w2 + R * a) { hits++; assert.ok(a <= w1 && a >= -w2 / R && c1 <= (w1 + w2 / R) / p1 && c2 <= (w2 + R * w1) / p2); }
  }
  assert.ok(hits > 100);
});

test('Bài tập 3c: U + V chứa 1/n nhưng không chứa 0', () => {
  const sums = new Set();
  for (let m = 2; m < 300; m++) for (let n = 2; n < 300; n++) sums.add(m - n + 1 / n);
  for (let n = 2; n < 300; n++) assert.ok(sums.has(1 / n));
  assert.ok(![...sums].some(z => Math.abs(z) < 1e-12));
});
