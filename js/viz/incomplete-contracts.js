// v_i(x) = V_i x, d_i(x; A) = λ V_i x, chi phí x²/2, V1 = 1. λ = 0 khi không có tài sản, l khi có một, l + e khi có cả hai. Phá: đầu tư ghi được vào hợp đồng; λ = 1 (không đặc thù).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['noncontract', 'specific'];
export const NAMES = ['one', 'sep', 'two', 'joint'];
export const lambdas = (l, e) => ({ one: [l + e, 0], sep: [l, l], two: [0, l + e], joint: [0, 0] });
// Đầu tư cân bằng: (v' + d')/2 = x
export const invest = (V, lam) => V.map((v, i) => v * (1 + lam[i]) / 2);
export const surplus = (V, x) => V.reduce((s, v, i) => s + v * x[i] - x[i] ** 2 / 2, 0);
export function table(k, v2, l, e) {
  const V = [1, v2], best = surplus(V, V), lam = lambdas(l, e);
  return NAMES.map(n => { const x = k === 'noncontract' ? V : invest(V, k === 'specific' ? [1, 1] : lam[n]); return { n, x, lost: 1 - surplus(V, x) / best }; });
}
export const top = t => t.reduce((a, b) => (b.lost < a.lost - 1e-12 ? b : a));
const name = n => ({ one: L('bên 1 giữ cả hai', 'party 1 owns both'), sep: L('mỗi bên một', 'each owns one'), two: L('bên 2 giữ cả hai', 'party 2 owns both'), joint: L('sở hữu chung', 'joint ownership') })[n];
export const mount = simple({
  labels: { noncontract: { vi: 'Đầu tư không ghi được vào hợp đồng', en: 'Investments cannot be contracted' }, specific: { vi: 'Đầu tư đặc thù', en: 'Investment is specific' } },
  init: { v: 0.7, l: 0.3, e: 0.3 },
  sliders: [['v', { vi: 'Tầm quan trọng của đầu tư bên 2 (bên 1 là 1)', en: 'Importance of the investment of party 2 (party 1 is 1)' }, s => `V₂ = ${num(s.v, 2)}`, 0.4, 1.6, 0.05],
    ['l', { vi: 'Phần giá trị giữ được khi có một tài sản', en: 'Share of value kept with one asset' }, s => L(`Có một: λ = ${num(s.l, 2)}`, `With one: λ = ${num(s.l, 2)}`), 0, 0.5, 0.05, s => s.k],
    ['e', { vi: 'Tài sản thứ hai làm λ tăng thêm', en: 'The second asset adds to λ' }, s => L(`Thêm: ${num(s.e, 2)}`, `Second adds ${num(s.e, 2)}`), 0, 0.45, 0.05, s => s.k]],
  say(s) {
    const t = table(s.k, s.v, s.l, s.e), b = top(t), under = t.every(r => r.x[0] < 1 - 1e-9 && r.x[1] < s.v - 1e-9), pc = r => `${num(100 * r.lost, 1)}%`, ties = t.filter(r => r.lost < b.lost + 1e-12);
    const all = ties.length === 4, which = all ? L('mọi cấu trúc như nhau', 'all structures alike') : ties.map(r => name(r.n)).join(L(' hoặc ', ' or '));
    return [L(`Mức hiệu quả: (1; ${num(s.v, 2)}). Tốt nhất: ${which}, đầu tư (${num(b.x[0], 2)}; ${num(b.x[1], 2)}), mất ${pc(b)} thặng dư. ${all ? '' : `Sở hữu chung mất ${pc(t[3])}.`}`, `Efficient: (1, ${num(s.v, 2)}). Best: ${which}, investing (${num(b.x[0], 2)}, ${num(b.x[1], 2)}) and losing ${pc(b)} of surplus. ${all ? '' : `Joint ownership loses ${pc(t[3])}.`}`),
      s.k === 'noncontract' ? L('Hợp đồng ghi thẳng mức đầu tư và khoản phạt. Mọi cấu trúc sở hữu cùng tới mức hiệu quả, nên ai giữ tài sản không còn quan trọng.', 'The contract states the investment and a penalty. Every ownership structure reaches the efficient point, so it no longer matters who holds the assets.')
        : s.k ? L('Đầu tư đáng giá như nhau ở trong và ngoài quan hệ (λ = 1). Bên kia không ép được phần nào, nên không còn hold-up.', 'Investment is worth the same inside and outside the relationship (λ = 1). The other side cannot squeeze any of it, so there is no hold-up.')
          : all ? L('Tài sản không giữ lại được gì khi đổ vỡ (λ = 0), nên ai giữ cũng vậy. Mỗi bên chỉ được một nửa lợi ích biên.', 'The assets save nothing after a breakdown (λ = 0), so it does not matter who holds them. Each party gets only half of its marginal return.')
            : L('Mỗi bên chỉ hưởng (1 + λ)/2 lợi ích biên, nên mọi điểm nằm phía trong mức hiệu quả. Giao tài sản cho bên nào thì điểm dịch về phía bên đó. Cấu trúc tốt nhất nằm trên đường cùng thặng dư gần mức hiệu quả nhất.', 'Each party keeps only (1 + λ)/2 of its marginal return, so every point lies inside the efficient one. Giving a party an asset moves the point in its direction. The best structure lies on the surplus curve closest to the efficient point.'),
      [[under, L('Cả hai bên đầu tư thiếu ở mọi cấu trúc', 'Both parties underinvest under every structure'), L('Cả hai bên đầu tư đúng mức hiệu quả', 'Both parties invest the efficient amount')], [!s.k, L('Quyền sở hữu tác động qua những gì còn lại khi đổ vỡ', 'Ownership works through what is left after a breakdown'), L('Quyền sở hữu không còn ảnh hưởng gì', 'Ownership no longer has any effect')], [t[3].lost >= Math.min(...t.slice(0, 3).map(r => r.lost)) - 1e-12, L('Sở hữu chung không tốt hơn chặt', 'Joint ownership is never strictly better'), '']]];
  },
  plots: [[{ vi: 'Đầu tư (1, 2: bên giữ cả hai; 1|2: mỗi bên một; 0: chung)', en: 'Investments (1, 2: who owns both; 1|2: one each; 0: joint)' }, (s, F) => {
    const t = table(s.k, s.v, s.l, s.e), b = top(t), P = F({ x: [0, 1.5], y: [0, 1.75], sx: 0.5, sy: 0.5, xl: 'x₁', yl: 'x₂' }), W = range(0, 2 * Math.PI, 120), dist = r => Math.hypot(1 - r.x[0], s.v - r.x[1]);
    const ring = (cls, d) => P.curve(cls, W.map(w => [1 + d * Math.cos(w), s.v + d * Math.sin(w)]).map(([x, y]) => [Math.max(0, x), Math.max(0, y)]));
    if (!s.k) { ring('faint', dist(b)); ring('dash', dist(t[3])); }
    P.dot('hole', 1, s.v, 7); P.text('', 1, s.v, L('hiệu quả', 'efficient'), { dx: 11, dy: 4 });
    if (s.k) { P.dot('dot red', 1, s.v, 4); return; }
    const tag = { one: ['1', 10, 5], sep: ['1|2', 9, -7], two: ['2', -5, -10], joint: ['0', -16, 14] };
    for (const r of t) { P.dot('dot', r.x[0], r.x[1], r === b ? 7 : 4); P.text('m', r.x[0], r.x[1], tag[r.n][0], { dx: tag[r.n][1], dy: tag[r.n][2] }); }
  }], [{ vi: 'Phần thặng dư bị mất theo V₂ (đậm: cấu trúc tốt nhất)', en: 'Share of surplus lost against V₂ (bold: best structure)' }, (s, F) => {
    const P = F({ x: [0.4, 1.6], y: [0, 0.29], sx: 0.2, sy: 0.05, xl: 'V₂', left: 40 }), X = range(0.4, 1.6, 120), T = X.map(v => table(s.k, v, s.l, s.e));
    if (s.k) { P.curve('main red', X.map(v => [v, 0])); P.dot('dot red', s.v, 0, 6); NAMES.forEach((_, i) => P.curve('faint', X.map(v => [v, table(null, v, s.l, s.e)[i].lost]))); P.text('', 1.58, 0, L('mọi cấu trúc', 'every structure'), { anchor: 'end', dy: -8 }); return; }
    NAMES.forEach((_, i) => P.curve('faint', X.map((v, j) => [v, T[j][i].lost]))); P.curve('main', X.map((v, j) => [v, top(T[j]).lost])); P.dot('dot', s.v, top(table(null, s.v, s.l, s.e)).lost, 6);
    P.text('m', 0.42, T[0][0].lost, '1', { dy: 15 }); P.text('m', 1.58, T.at(-1)[2].lost, '2', { anchor: 'end', dy: 15 }); P.text('m', 1, T[60][1].lost, '1|2', { anchor: 'middle', dy: -8 }); P.text('m', 1, 0.25, '0', { anchor: 'middle', dy: -6 });
  }]],
});
