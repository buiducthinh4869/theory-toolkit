// Kiểm tra số trong thẻ farkas-lemma và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { margin, separator, weights } from '../js/viz/farkas-lemma.js';

const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
let s = 21; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 4 - 2;

test('Đúng một trong hai: trọng số không âm hoặc hướng tách', () => {
  for (let i = 0; i < 5000; i++) {
    const a1 = [r(), r()], a2 = [r(), r()], b = [r(), r()], x = weights(a1, a2, b), y = separator(a1, a2, b);
    assert.ok(!!x !== !!y);
    if (x) { assert.ok(x[0] >= -1e-12 && x[1] >= -1e-12); assert.ok(Math.hypot(x[0] * a1[0] + x[1] * a2[0] - b[0], x[0] * a1[1] + x[1] * a2[1] - b[1]) < 1e-9); }
    else { assert.ok(dot(y, a1) >= -1e-9 && dot(y, a2) >= -1e-9 && dot(y, b) < 0); }
  }
});

test('Phá hữu hạn: y·aₖ ≥ 0 với mọi k buộc y·b ≥ 0; khe 1/√(1 + n²) → 0', () => {
  for (const y of [[1, 0], [2, 0.1], [0, 1], [5, 0.001]]) { const ok = Array.from({ length: 1000 }, (_, k) => y[0] + k * y[1]).every(v => v >= 0); if (ok) assert.ok(y[1] >= 0); }
  for (let n = 1; n < 200; n++) { const y = [n / Math.hypot(1, n), -1 / Math.hypot(1, n)]; for (let k = 0; k <= n; k++) assert.ok(y[0] + k * y[1] >= -1e-12); assert.ok(Math.abs(-y[1] - margin(n)) < 1e-15); }
  assert.ok(margin(1e6) < 1e-5);
});

test('Điều kiện dấu: A = (1), b = −1 cho cả hai hệ có nghiệm khi bỏ x ≥ 0', () => {
  const A = 1, b = -1, x = b / A, y = 1;
  assert.ok(A * x === b && x < 0);            // nghiệm duy nhất của Ax = b âm: (i) với x ≥ 0 sai
  assert.ok(y * A >= 0 && y * b < 0);         // (ii) đúng
  assert.equal(weights([1, 0], [1, 0], [-1, 0]), null); // cùng kết luận cho véctơ trong ℝ²
});

test('Bài tập 1: b = (3, 4) cho x = (1, 1); b′ = (−1, 1) cho x = (3/5, −4/5) và y = (1, 0)', () => {
  assert.deepEqual(weights([1, 3], [2, 1], [3, 4]).map(v => +v.toFixed(12)), [1, 1]);
  assert.equal(weights([1, 3], [2, 1], [-1, 1]), null);
  assert.ok(Math.abs(3 / 5 * 1 + -4 / 5 * 2 + 1) < 1e-12 && Math.abs(3 / 5 * 3 + -4 / 5 * 1 - 1) < 1e-12);
  const y = [1, 0]; assert.ok(dot(y, [1, 3]) >= 0 && dot(y, [2, 1]) >= 0 && dot(y, [-1, 1]) < 0);
});

test('Bài tập 2: giá trạng thái 11/30, 16/30; với giá cổ phiếu 2, danh mục (2, −1) là arbitrage', () => {
  const st = (qb, qs) => { const p1 = (qs - 0.5 * qb) / 1.5; return [p1, qb - p1]; };
  const [p1, p2] = st(0.9, 1); assert.ok(Math.abs(p1 - 11 / 30) < 1e-12 && Math.abs(p2 - 16 / 30) < 1e-12);
  const [q1, q2] = st(0.9, 2); assert.ok(Math.abs(q1 - 31 / 30) < 1e-12 && Math.abs(q2 + 2 / 15) < 1e-12);
  const th = [2, -1], pay = [th[0] * 1 + th[1] * 2, th[0] * 1 + th[1] * 0.5], cost = 0.9 * th[0] + 2 * th[1];
  assert.deepEqual(pay, [0, 1.5]); assert.ok(Math.abs(cost + 0.2) < 1e-12);
});
