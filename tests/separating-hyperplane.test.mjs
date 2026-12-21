// Kiểm tra số trong thẻ separating-hyperplane và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POLY, R, closest, inConvex, projDisc, projPoly, separation } from '../js/viz/separating-hyperplane.js';

let s = 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;

test('Hình chiếu lên đa giác lồi thỏa điều kiện góc tù và là điểm gần nhất', () => {
  for (let i = 0; i < 2000; i++) {
    const z = [6 * r() - 2.5, 6 * r() - 3]; if (inConvex(POLY, z)) continue;
    const y = closest(POLY, z), d = Math.hypot(z[0] - y[0], z[1] - y[1]);
    for (const v of POLY) assert.ok((z[0] - y[0]) * (v[0] - y[0]) + (z[1] - y[1]) * (v[1] - y[1]) <= 1e-9);
    for (let j = 0; j < 20; j++) { const a = POLY[j % 5], b = POLY[(j + 1) % 5], t = r(), q = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]; assert.ok(Math.hypot(z[0] - q[0], z[1] - q[1]) >= d - 1e-9); }
  }
});

test('Gốc: khi K và C rời nhau, hai khoảng chiếu cách nhau đúng bằng khe', () => {
  for (let i = 0; i < 2000; i++) {
    const c = [4.8 * r() - 1.8, 3.6 * r() - 1.8], sp = separation(c); if (sp.overlap) continue;
    const iK = projDisc(c, R, sp.p), iC = projPoly(POLY, sp.p);
    assert.ok(Math.abs(iK[0] - iC[1] - sp.gap) < 1e-9 && sp.gap > 0);
  }
});

test('Phá lồi: K trong lỗ của vành khuyên, mọi hướng cho hai khoảng chiếu chồng nhau', () => {
  for (let i = 0; i < 500; i++) {
    const t = 2 * Math.PI * r(), p = [Math.cos(t), Math.sin(t)], m = 0.5 * r(), a = 2 * Math.PI * r(), c = [m * Math.cos(a), m * Math.sin(a)];
    const iK = projDisc(c, 0.4, p); assert.ok(iK[0] < 2 && iK[1] > -2);
  }
});

test('Phá compact: với mọi hướng p, inf_K p·k − sup_C p·y ≤ 1/N trên mẫu cỡ N', () => {
  const N = 1000, Cc = [[-N, 0], [N, 0], [-N, -N], [N, -N]], Ks = [];
  for (let i = 1; i <= 4000; i++) { const x = Math.exp(Math.log(1 / N) + (Math.log(N) - Math.log(1 / N)) * i / 4000); Ks.push([x, 1 / x]); }
  for (let k = 0; k < 720; k++) {
    const t = k * Math.PI / 360, p = [Math.cos(t), Math.sin(t)];
    const supC = Math.max(...Cc.map(y => p[0] * y[0] + p[1] * y[1])), infK = Math.min(...Ks.map(q => p[0] * q[0] + p[1] * q[1]));
    assert.ok(infK - supC <= 1 / N + 1e-9);
  }
});

test('Bài tập 1: (3, 4) chiếu lên (0,6; 0,8); đường 3y₁ + 4y₂ = 15', () => {
  const x = [3, 4], y = [0.6, 0.8], p = [2.4, 3.2];
  assert.ok(Math.abs(Math.hypot(...p) - 4) < 1e-12 && Math.abs(p[0] * y[0] + p[1] * y[1] - 4) < 1e-12);
  assert.ok(Math.abs(p[0] * x[0] + p[1] * x[1] - 20) < 1e-12);
  for (let i = 0; i < 1000; i++) { const t = 2 * Math.PI * r(), q = Math.sqrt(r()), z = [q * Math.cos(t), q * Math.sin(t)]; assert.ok(3 * z[0] + 4 * z[1] <= 5 + 1e-12); }
  assert.equal(3 * 3 + 4 * 4, 25);
});

test('Bài tập 2: x₁ + x₂ ≥ 4 trên {x₁x₂ ≥ 4}', () => {
  for (let i = 0; i < 5000; i++) { const a = 0.01 + 20 * r(), b = 4 / a + 5 * r(); assert.ok(a + b >= 4 - 1e-12); }
});
