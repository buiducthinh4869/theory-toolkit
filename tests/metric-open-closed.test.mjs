// Kiểm tra số trong thẻ metric-open-closed và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NORMS, maxRadius, seq } from '../js/viz/metric-open-closed.js';

let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;

test('(d) ‖x‖∞ ≤ ‖x‖₂ ≤ ‖x‖₁ ≤ 2‖x‖∞ trên ℝ²', () => {
  for (let i = 0; i < 5000; i++) { const x = [rnd() * 5, rnd() * 5]; assert.ok(NORMS.inf(x) <= NORMS[2](x) + 1e-12 && NORMS[2](x) <= NORMS[1](x) + 1e-12 && NORMS[1](x) <= 2 * NORMS.inf(x) + 1e-12); }
});

test('Bán kính lớn nhất: quả cầu nằm trong hình tròn, lớn hơn một chút thì ra ngoài; điểm biên cho 0', () => {
  for (let i = 0; i < 300; i++) {
    const c = [rnd() * 0.7, rnd() * 0.7];
    for (const p of [1, 2, 'inf']) {
      const r = maxRadius(p, c); assert.ok(r > 0);
      // Lấy mẫu biên quả cầu bán kính r và 1,01r.
      const pts = k => Array.from({ length: 400 }, (_, j) => { const t = 2 * Math.PI * j / 400, u = [Math.cos(t), Math.sin(t)], m = NORMS[p](u); return [c[0] + k * u[0] / m, c[1] + k * u[1] / m]; });
      assert.ok(pts(r).every(q => Math.hypot(...q) <= 1 + 1e-9));
      assert.ok(pts(r * 1.01 + 1e-9).some(q => Math.hypot(...q) > 1));
    }
  }
  assert.equal(maxRadius(2, [0.6, 0.8]), 0);
  // Cùng bán kính, quả cầu d∞ chứa quả cầu d₂, quả cầu d₂ chứa quả cầu d₁; nên bán kính tối đa theo thứ tự ngược lại.
  assert.ok(maxRadius('inf', [0.2, 0.1]) <= maxRadius(2, [0.2, 0.1]) + 1e-12 && maxRadius(2, [0.2, 0.1]) <= maxRadius(1, [0.2, 0.1]) + 1e-12);
});

test('Phá đóng: dãy trong hình tròn mở hội tụ về điểm trên đường tròn', () => {
  for (let n = 1; n <= 1000; n++) assert.ok(Math.hypot(...seq(0.6, n)) < 1);
  assert.ok(Math.abs(Math.hypot(...seq(0.6, 1e9)) - 1) < 1e-8);
});

test('Phản ví dụ vô hạn chiều: ‖xⁿ‖₁ = 1/(n+1), ‖xⁿ‖∞ = 1', () => {
  for (const n of [1, 5, 40]) {
    let I = 0; const M = 200000; for (let k = 0; k < M; k++) I += ((k + 0.5) / M) ** n / M;
    assert.ok(Math.abs(I - 1 / (n + 1)) < 1e-6);
  }
});
