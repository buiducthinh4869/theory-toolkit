// Hai lần mua: p1 = (1, 2), p2 = (2, 1), mỗi lần tiêu 5. Kéo hai rổ dọc theo đường ngân sách. Khi GARP đúng, vẽ hàm Afriat.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['garp'];
export const PR = [[1, 2], [2, 1]], M = 5, dot = (p, x) => p.reduce((s, v, i) => s + v * x[i], 0);
export const bundles = (a, b) => [[a, (M - a) / 2], [b, M - 2 * b]];
export const gaps = (P, X) => P.map((p, t) => X.map(x => { const v = dot(p, x) - dot(p, X[t]); return Math.abs(v) < 1e-9 ? 0 : v; }));
export function closure(A) { const n = A.length, R = A.map(r => r.map(v => v <= 0)); for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) R[i][j] ||= R[i][k] && R[k][j]; return R; }
export const garp = A => { const R = closure(A); return A.every((r, t) => r.every((_, s) => !(R[t][s] && A[s][t] < 0))); };
// Cách dựng trong chứng minh: xếp lớp từ trên xuống rồi gán U và λ
export function afriat(A) {
  const R = closure(A), U = [], lam = [], done = []; let I = A.map((_, i) => i);
  while (I.length) {
    const m = I.find(m => I.every(s => !R[s][m] || R[m][s])), J = I.filter(s => s === m || R[s][m]);
    const u = done.length ? Math.min(...done.flatMap(i => J.map(j => Math.min(U[i], U[i] + lam[i] * A[i][j])))) : 0;
    for (const j of J) { U[j] = u; lam[j] = Math.max(1, ...done.map(i => (U[i] - u) / A[j][i])); }
    done.push(...J); I = I.filter(i => !J.includes(i));
  }
  return { U, lam };
}
export const utility = (P, X, { U, lam }) => x => Math.min(...P.map((p, t) => U[t] + lam[t] * (dot(p, x) - dot(p, X[t]))));
export const efficiency = X => Math.max(dot(PR[0], X[1]), dot(PR[1], X[0])) / M;
const get = s => { const X = bundles(s.a, s.b), A = gaps(PR, X); return { X, A, ok: garp(A) }; };
export const mount = simple({
  labels: { garp: { vi: 'GARP', en: 'GARP' } }, init: { a: 3, b: 1 }, broken: { garp: { a: 1, b: 2 } },
  sliders: [['a', { vi: 'Hàng 1 trong lần mua 1', en: 'Good 1 in purchase 1' }, s => L(`Lần 1: x¹ = (${num(s.a, 1)}; ${num((M - s.a) / 2)})`, `Purchase 1: x¹ = (${num(s.a, 1)}, ${num((M - s.a) / 2)})`), 0, 5, 0.1], ['b', { vi: 'Hàng 1 trong lần mua 2', en: 'Good 1 in purchase 2' }, s => L(`Lần 2: x² = (${num(s.b, 1)}; ${num(M - 2 * s.b)})`, `Purchase 2: x² = (${num(s.b, 1)}, ${num(M - 2 * s.b)})`), 0, 2.5, 0.1]],
  say(s) {
    const { X, A, ok } = get(s), f = ok && afriat(A);
    return [L(`p¹·x² = ${num(dot(PR[0], X[1]))}, p²·x¹ = ${num(dot(PR[1], X[0]))}, mỗi lần tiêu 5.`, `p¹·x² = ${num(dot(PR[0], X[1]))}, p²·x¹ = ${num(dot(PR[1], X[0]))}; each purchase costs 5.`) + (ok ? ` U = (${num(f.U[0])}; ${num(f.U[1])}), λ = (${num(f.lam[0])}; ${num(f.lam[1])}).` : ` ${L('Chỉ số hiệu quả', 'Efficiency index')}: ${num(efficiency(X))}.`),
      ok ? L('Không có vòng nào chứa một bước tốt hơn hẳn. Các đường liền là đường bàng quan của hàm Afriat đi qua hai rổ.', 'There is no cycle with a strict step. The solid curves are indifference curves of the Afriat function through the two bundles.') : L('Mỗi rổ mua được khi rổ kia được chọn, và ít nhất một lần còn rẻ hơn hẳn. Không hàm lợi ích không bão hòa nào chịu được điều này.', 'Each bundle was affordable when the other was chosen, and at least once strictly cheaper. No locally nonsatiated utility can accommodate this.'),
      [[ok, L('Dữ liệu thỏa GARP', 'The data satisfy GARP'), L('Dữ liệu vi phạm GARP', 'The data violate GARP')], [ok, L('Có hàm lõm, tăng ngặt giải thích dữ liệu', 'A concave, strictly increasing function explains the data'), L('Không hàm không bão hòa nào giải thích dữ liệu', 'No locally nonsatiated function explains the data')]]];
  },
  plots: [[{ vi: 'Hai đường ngân sách và hai rổ', en: 'Two budget lines and two bundles' }, (s, F) => {
    const P = F({ x: [0, 5.2], y: [0, 5.2], sx: 1, sy: 1, xl: 'x₁', yl: 'x₂' }), { X, A, ok } = get(s);
    P.line('dash', 0, 2.5, 5, 0); P.line('dash', 0, 5, 2.5, 0);
    if (ok) { const fit = afriat(A), u = utility(PR, X, fit); X.forEach(x0 => { const v = u(x0); P.curve('main', range(0, 5.2, 160).map(a => [a, Math.max(...PR.map((p, t) => ((v - fit.U[t]) / fit.lam[t] + dot(p, X[t]) - p[0] * a) / p[1]))])); }); }
    X.forEach((x, i) => { P.dot(ok ? 'dot' : 'dot red', ...x); P.text('', ...x, i ? 'x²' : 'x¹', { dx: 9, dy: -7 }); });
  }], [{ vi: 'Chi thêm nếu mua rổ kia (âm: rẻ hơn hẳn)', en: 'Extra cost of the other bundle (negative: strictly cheaper)' }, (s, F) => {
    const P = F({ x: [-3, 5.5], y: [-3, 5.5], sx: 1, sy: 1, xl: 'a₁₂', yl: 'a₂₁' }), { A, ok } = get(s);
    P.poly([[-3, -3], [0, -3], [0, 0], [-3, 0]]); P.text('', -2.9, -2.6, L('vi phạm', 'violation')); P.dot(ok ? 'dot' : 'dot red', A[0][1], A[1][0], 7);
  }]],
});
