// Kiểm tra số trong thẻ phase-diagram và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { A0, LAM, R, flow, jump } from '../js/viz/phase-diagram.js';
import { path } from '../js/core/ode.js';
const close = (a, b, e = 1e-6) => Math.abs(a - b) < e;

test('Đường yên ngựa q − 1 = λ(K − K*) hội tụ, và q nhảy tới 1,39 khi a = 2', () => {
  assert.ok(close(LAM, -0.781, 1e-3) && close(jump(2), 1.39, 5e-3)); assert.equal(A0 - R, 1);
  const z = path(flow(2), [1, jump(2)], 0.005, 1600).at(-1); assert.ok(close(z[0], 1.5, 5e-3) && close(z[1], 1, 5e-3));
});
test('Mũi tên khớp với (b): F_y, G_y > 0', () => { const f = flow(1.5); assert.ok(f(1, 1.2)[0] > 0 && f(1, 0.8)[0] < 0 && f(0.5, 2.1)[1] > 0 && f(0.5, 1.9)[1] < 0); });
test('Phá mono và auto', () => { const F = (x, y) => x - y * y; assert.ok(F(1, 0) > 0 && F(1, 1.2) < 0 && F(1, -1.2) < 0 && F(1, -0.9) > 0); for (const x of [-1, 0.5]) { assert.ok(close(x * x, x ** 2) && close((1 + x) ** 2 - 1, x * x + 2 * x, 1e-12)); } });
test('Bài tập 2: D = F_yG_y(s_G − s_F) = 1/3, T = −4/3', () => {
  const x = 2 / 3, y = 2 / 3, Fx = 1 - 2 * x - y / 2, Fy = -x / 2, Gx = -y / 2, Gy = 1 - 2 * y - x / 2; assert.ok(close(Fy * Gy * (-Gx / Gy + Fx / Fy), 1 / 3) && close(Fx * Gy - Fy * Gx, 1 / 3) && close(Fx + Gy, -4 / 3)); assert.ok(close(-Fx / Fy, -2) && close(-Gx / Gy, -0.5) && close(Gy, -2 / 3));
});
test('Bài tập 3: bước nhảy −λ₋Δe^(−λ₊S) đưa hệ cũ tới đường yên ngựa mới đúng tại S', () => {
  const lp = (R + Math.sqrt(R * R + 4)) / 2, De = 0.5, S = 0.8, z = path(flow(1.5), [1, 1 - LAM * De * Math.exp(-lp * S)], S / 4000, 4000).at(-1); assert.ok(close(z[1], 1 + LAM * (z[0] - 1.5), 1e-8)); assert.ok(z[0] > 1 && z[1] > 1);
});
