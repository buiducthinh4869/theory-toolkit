// Kiểm tra số trong thẻ pontryagin và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEL, KK, M0, RHO, T, TC, gain, loss, mu, state } from '../js/viz/pontryagin.js';
const close = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const integ = (f, a, b, n = 4000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
const D = (f, t) => (f(t + 1e-5) - f(t - 1e-5)) / 2e-5;

test('Gốc: μ và x thỏa hai phương trình vi phân, μ(T) = 0 khi μ(0) = 2,59', () => { assert.ok(close(M0, 2.59, 1e-3) && close(mu(T, M0), 0, 1e-9)); for (const m of [2, M0, 3]) for (const t of [0.5, 2, 4]) { assert.ok(close(D(u => mu(u, m), t), KK * mu(t, m) - 1)); assert.ok(close(D(u => state(u, m), t), mu(t, m) - DEL * state(t, m))); assert.ok(close(state(0, m), 1)); } });
test('Phá term: mất đúng ½∫e^(−ρt)(y − ŷ)², bằng 3,89 khi μ(0) = 2', () => { const J = m => integ(t => Math.exp(-RHO * t) * (state(t, m) - mu(t, m) ** 2 / 2), 0, T); for (const m of [2, 2.4, 3]) assert.ok(close(J(M0) - J(m), loss(m), 1e-7)); assert.ok(close(loss(2), 3.89, 5e-3)); });
test('Phá conc: J(s) = ¾s²(1 − π²/36)', () => { const w = Math.PI / (2 * TC), J = s => integ(t => 0.5 * (s * Math.sin(w * t)) ** 2 - 0.5 * (s * w * Math.cos(w * t)) ** 2, 0, TC); for (const s of [0.5, 1.2, -2]) assert.ok(close(J(s), gain(s), 1e-9) && gain(s) > 0); });
test('Điều kiện 3 và 4: y²/(1+y⁴) ≤ 1/2; nợ tùy ý thì c = 2ρ tốt hơn', () => { for (let y = -4; y <= 4; y += 0.01) assert.ok((y * y) / (1 + y ** 4) <= 0.5 + 1e-12); const a = t => 2 - Math.exp(RHO * t); for (const t of [0, 1, 7]) assert.ok(close(D(a, t), RHO * a(t) - 2 * RHO)); assert.equal(a(0), 1); });
test('Halkin: y = 1/2, μ = −1', () => { const x = t => 1 - Math.exp(-t / 2); for (const t of [0, 1, 5]) assert.ok(close(D(x, t), (1 - x(t)) / 2)); assert.ok(close(-x(60), -1)); });
test('Bài tập 3: khai thác hết đúng tại T, tốt hơn khai thác đều', () => { const r = 0.1, x0 = 2, S = 8, c = t => (r * x0 * Math.exp(-r * t)) / (1 - Math.exp(-r * S)); assert.ok(close(integ(c, 0, S), x0)); assert.ok(integ(t => Math.exp(-r * t) * Math.log(c(t)), 0, S) > integ(t => Math.exp(-r * t) * Math.log(x0 / S), 0, S)); });
