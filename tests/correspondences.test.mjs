// Kiểm tra số trong thẻ correspondences và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dist, top } from '../js/viz/correspondences.js';

test('Khoảng cách tới tập ngân sách: 0 bên trong, đúng ở các ví dụ', () => {
  assert.equal(dist([0.5, 0.5], 1, 2), 0);
  assert.ok(Math.abs(dist([2, 2], 1, 2) - Math.SQRT2) < 1e-12);       // chiếu lên x₁ + x₂ = 2
  assert.equal(dist([0, 1], 0, 0), 0);                                 // B((1,0), 0) = {0} × [0, ∞)
  assert.equal(top(0, 1), Infinity); assert.equal(top(0.5, 2), 4);
});

test('Phá p ≫ 0: với w = 0, (0, 1) cách B(pₙ, 0) = {0} đúng 1 với mọi n', () => {
  for (const n of [1, 10, 1e4]) assert.ok(Math.abs(dist([0, 1], 1 / n, 0) - 1) < 1e-12);
});

test('Với w > 0, B vẫn tiến tới (0, 1) khi p₂ → 0 (lhc giữ, chỉ compact mất)', () => {
  for (const n of [10, 100]) assert.equal(dist([0, 1], 1 / n, 0.5), 0);
  // Phép co dãn trong chứng minh (d): t = min(1, wₙ/(pₙ·x)) → 1.
  const x = [1, 1], p = [1, 1], w = 2;
  for (const k of [10, 1e3, 1e6]) { const pn = [1 + 1 / k, 1], wn = w - 1 / k, t = Math.min(1, wn / (pn[0] * x[0] + pn[1] * x[1])); assert.ok(Math.abs(t - 1) < 2 / k + 1e-12); }
});

test('Bài tập 2: cầu với lợi ích x₁ + x₂ nhảy tại p₁ = p₂', () => {
  const w = 3, demand = (p1, p2) => (p1 < p2 ? [w / p1, 0] : p1 > p2 ? [0, w / p2] : null);
  for (const k of [10, 1e3, 1e6]) { const d = demand(1 - 1 / k, 1); assert.ok(Math.hypot(d[0] - w, d[1]) < 4 / k && Math.hypot(d[0], d[1] - w) > w); }
});

test('Bài tập 3: c₁*(R) = (w₁ + w₂/R)/(2p₁) giải bài toán và tăng ra vô cùng khi R → 0', () => {
  const p1 = 1, p2 = 2, w1 = 3, w2 = 1;
  for (const R of [2, 0.5, 0.01]) {
    const c1 = (w1 + w2 / R) / (2 * p1), c2 = (R * w1 + w2) / (2 * p2), a = w1 - p1 * c1, u = Math.log(c1) + Math.log(c2);
    assert.ok(Math.abs(p2 * c2 - (w2 + R * a)) < 1e-9);                  // ràng buộc kỳ 2 chặt
    for (let s = 0.05; s < 1; s += 0.05) {                               // so với mọi phân bổ khác trên ràng buộc trọn đời
      const W = w1 + w2 / R, d1 = s * W / p1, d2 = (1 - s) * W * R / p2;
      assert.ok(Math.log(d1) + Math.log(d2) <= u + 1e-12);
    }
  }
  assert.ok((w1 + w2 / 1e-6) / (2 * p1) > 1e5);
  // Cận trên của bài 3a trên [R₀/2, 2R₀].
  const R0 = 0.4; for (const R of [0.2, 0.4, 0.8]) { const amin = -w2 / R; assert.ok(amin >= -2 * w2 / R0 - 1e-12 && (w1 - amin) / p1 <= (w1 + 2 * w2 / R0) / p1 + 1e-12); }
});

test('Phản ví dụ điều kiện 1 và 2', () => {
  // φ(x) = [0,1] (x ≠ 0), [0, 1/2] (x = 0): với G = (−1, 3/4) ⊇ φ(0), mọi φ(1/n) có điểm ngoài G.
  const phi = x => (x === 0 ? [0, 0.5] : [0, 1]), inG = y => y > -1 && y < 0.75;
  assert.ok(inG(phi(0)[0]) && inG(phi(0)[1]));
  for (const n of [1, 10, 1e6]) { const [lo, hi] = phi(1 / n), ys = Array.from({ length: 101 }, (_, i) => lo + (hi - lo) * i / 100); assert.ok(ys.some(y => !inG(y))); }
  assert.ok(!(phi(0)[1] >= 1));                                        // (0, 1) ∉ Gr φ, dù (1/n, 1) ∈ Gr φ
  // {1/x}: với 0 < |z| < 1, |1/z| > 1 nên {1/z} ⊄ (−1, 1).
  for (const z of [0.9, 0.1, -0.5, 1e-6]) assert.ok(Math.abs(1 / z) > 1);
});
