// Kiểm tra số trong thẻ bellman-principle và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { N, plan, replan, wait } from '../js/viz/bellman-principle.js';
const close = (a, b, e = 1e-9) => Math.abs(a - b) < e, sum = a => a.reduce((x, y) => x + y, 0);

test('Chiết khấu cấp số nhân: lập lại ở kỳ nào cũng không đổi kế hoạch', () => { for (const be of [0.7, 0.9, 1]) for (let s = 0; s < N; s++) { const p = plan(1, 0, 1, be), q = replan(s, 1, be); assert.equal(q.length, N); assert.ok(close(sum(q), 1)); p.forEach((v, i) => assert.ok(close(v, q[i]))); } });
test('Phá geo: (1/2, 1/4, 1/4) thành (1/2, 1/3, 1/6)', () => {
  const p = plan(1, 0, 0.5, 1, 3), q = replan(1, 0.5, 1, 3); [0.5, 0.25, 0.25].forEach((v, i) => assert.ok(close(p[i], v))); [0.5, 1 / 3, 1 / 6].forEach((v, i) => assert.ok(close(q[i], v)));
});
test('Phá bound: đẳng thức đúng, hoãn mãi thu 0, hoãn hữu hạn thu 1', () => {
  const be = 0.9, o = wait(20, be, 12); for (let t = 0; t < 12; t++) assert.ok(close(o[t].x - be * o[t + 1].x, 0)); assert.equal(o.at(-1).got, 0); assert.equal(wait(3, be, 12).at(-1).got, 1);
  let s = 0; const z = wait(3, be, 12); for (let t = 0; t < 12; t++) s += be ** t * (z[t].x - be * z[t + 1].x); assert.ok(close(s, 1));
});
test('Bài tập 1: tối ưu trên lưới', () => { const be = 0.8, J = (a, b) => Math.log(a) + be * Math.log(b) + be * be * Math.log(1 - a - b), a = 1 / (1 + be + be * be); for (let i = 1; i < 100; i++) for (let j = 1; i + j < 100; j++) assert.ok(J(i / 100, j / 100) <= J(a, be * a) + 1e-12); });
test('Bài tập 2: A, B thỏa phương trình Bellman', () => {
  const be = 0.9, A = 1 / (1 - be), B = Math.log(1 - be) / (1 - be) + (be * Math.log(be)) / (1 - be) ** 2, V = x => A * Math.log(x) + B; for (const x of [0.3, 1, 4]) { assert.ok(close(V(x), Math.log((1 - be) * x) + be * V(be * x), 1e-9)); for (let c = 0.01; c < 1; c += 0.01) assert.ok(Math.log(c * x) + be * V(x * (1 - c)) <= V(x) + 1e-9); }
});
test('Bài tập 3: 0,059 và 2,9%', () => {
  const com = Math.log(0.5) + Math.log(0.25), no = Math.log(0.5) + 0.5 * Math.log(1 / 3) + 0.5 * Math.log(1 / 6); assert.ok(close(com - no, 0.059, 5e-4)); const W = Math.exp((no - com) / 2); assert.ok(close(W, 0.971, 5e-4) && close(1 - W, 0.029, 5e-4));
  const J = c => Math.log(c) + 0.5 * Math.log((2 * (1 - c)) / 3) + 0.5 * Math.log((1 - c) / 3); for (let c = 0.01; c < 1; c += 0.01) assert.ok(J(c) <= J(0.5) + 1e-12);
});
