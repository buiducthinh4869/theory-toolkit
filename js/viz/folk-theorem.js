// Thế lưỡng nan của người tù: hợp tác mất 1, cho người kia 2. Xổ số cố định mỗi kỳ, ai lệch thì phản bội mãi mãi.
// Phá patience: β < 1/2. Phá dimension: ba người có lợi ích giống hệt nhau (Fudenberg–Maskin).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['patience', 'dimension'];
export const g = (a, b) => [2 * b - a, 2 * a - b];                 // a, b = 1 nếu hợp tác
// Xác suất hợp tác của hai người để có lợi ích trung bình v (duy nhất)
export const coop = ([v, u]) => [(v + 2 * u) / 3, (2 * v + u) / 3];
export const feasible = v => coop(v).every(x => x >= -1e-9 && x <= 1 + 1e-9);
// Người có hợp tác được lợi 1 khi lệch, mất β/(1 − β)·v về sau
export const loss = (v, b) => b / (1 - b) * v;
export const holds = (v, b) => feasible(v) && [0, 1].every(i => v[i] >= -1e-9 && (coop(v)[i] < 1e-9 || loss(v[i], b) >= 1 - 1e-9));
export const threshold = v => 1 / (1 + Math.min(...v));
// Cắt đa giác bởi nửa mặt phẳng p[i] ≥ c
const clip = (P, i, c) => P.flatMap((p, k) => { const q = P[(k + 1) % P.length], out = p[i] >= c ? [p] : []; if ((p[i] - c) * (q[i] - c) < 0) { const t = (c - p[i]) / (q[i] - p[i]); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } return out; });
export const V = [g(0, 0), g(0, 1), g(1, 1), g(1, 0)];
export const region = c => clip(clip(V, 0, c), 1, c);
// Ba người chọn A với xác suất p: mức mà người đáp lại tốt nhất có thể tự bảo đảm, nhỏ nhất theo p, tính trên lưới
let memo = null;
export function floor3() {
  if (memo !== null) return memo; const X = range(0, 1, 20); let m = 1;
  for (const p of X) for (const q of X) for (const r of X) m = Math.min(m, Math.max(...[[p, q], [p, r], [q, r]].map(([a, b]) => Math.max(a * b, (1 - a) * (1 - b))))); return (memo = m);
}
export const escape = (w, b) => (1 - b) * floor3() + b * w;       // lợi ích ít nhất của người phá hình phạt có mức w
let K = null;
const title = (base, dim) => () => (K === 'dimension' ? L(...dim) : L(...base));
export const mount = simple({
  labels: { patience: { vi: 'β đủ gần 1', en: 'β close enough to 1' }, dimension: { vi: 'V có phần trong', en: 'V has nonempty interior' } },
  init: { b: 0.75, v: 0.9, u: 0.8, w: 0.1 }, broken: { patience: { b: 0.4 }, dimension: {} },
  sliders: [['b', { vi: 'Hệ số chiết khấu', en: 'Discount factor' }, s => `β = ${num(s.b, 2)}`, 0.05, 0.95, 0.05],
    ['v', { vi: 'Mục tiêu cho người 1', en: 'Target for player 1' }, s => `v₁ = ${num(s.v, 2)}`, 0.05, 1.5, 0.05, s => s.k === 'dimension'], ['u', { vi: 'Mục tiêu cho người 2', en: 'Target for player 2' }, s => `v₂ = ${num(s.u, 2)}`, 0.05, 1.5, 0.05, s => s.k === 'dimension'],
    ['w', { vi: 'Mức hình phạt định áp', en: 'Intended punishment level' }, s => L(`Mức phạt ${num(s.w, 2)}`, `Punishment ${num(s.w, 2)}`), 0, 1, 0.05, s => s.k !== 'dimension']],
  say(s) {
    K = s.k;
    if (s.k === 'dimension') {
      const f = floor3(), e = escape(s.w, s.b), ok = s.w >= f - 1e-9;
      return [L(`Hình phạt cho mọi người ${num(s.w, 2)}. Có người phá được ít nhất ${num(1 - s.b, 2)} × ${num(f, 2)} + ${num(s.b, 2)} × ${num(s.w, 2)} = ${num(e, 3)}.`, `The punishment gives everyone ${num(s.w, 2)}. Somebody can break it and get at least ${num(1 - s.b, 2)} × ${num(f, 2)} + ${num(s.b, 2)} × ${num(s.w, 2)} = ${num(e, 3)}.`),
        ok ? L('Mức này không thấp hơn ¼, nên giữ được: cả ba tung đồng xu cho ¼, cùng chọn A cho 1, xổ số cho mọi mức ở giữa.', 'This level is not below ¼, so it can be held: three coin tosses give ¼, all choosing A gives 1, and a lottery gives every level in between.')
          : L('Dù rút thăm thế nào, luôn có một người đáp lại được ít nhất ¼ hôm nay. Muốn phạt người đó nặng thêm thì cả ba cùng chịu, nên không thể thưởng cho người đi phạt. Hình phạt dưới ¼ tự sụp.', 'However the three randomize, somebody can reply and get at least ¼ today. Punishing that player harder hurts all three alike, so the punishers cannot be rewarded. Any punishment below ¼ collapses.'),
        [[ok, L('Mức phạt này đứng vững', 'This punishment level can be held'), L('Mức phạt này có người muốn phá', 'Somebody wants to break this punishment')], [false, '', L('Các mức trên 0 và dưới ¼ khả thi, trên minmax, nhưng không là lợi ích SPE', 'Levels between 0 and ¼ are feasible and above the minmax, but are not SPE payoffs')]]];
    }
    const v = [s.v, s.u], ok = feasible(v), h = holds(v, s.b), t = threshold(v), m = Math.min(...v), any = s.b >= 0.5 - 1e-9;
    return [ok ? L(`Lệch được thêm 1 hôm nay. Người ít được hơn mất về sau β/(1 − β) × ${num(m, 2)} = ${num(loss(m, s.b), 2)}. Ngưỡng cho mục tiêu này: β ≥ ${num(t, 3)}.`, `Departing gains 1 today. The player with less loses β/(1 − β) × ${num(m, 2)} = ${num(loss(m, s.b), 2)} later. Threshold for this target: β ≥ ${num(t, 3)}.`) : L('Mục tiêu nằm ngoài V: không cách chơi nào cho lợi ích này.', 'The target lies outside V: no way of playing gives these payoffs.'),
      !any ? L('β dưới ½. Ngay cả điểm (1; 1), nơi có nhiều để mất nhất cho cả hai, cũng không giữ được. Chỉ còn (0; 0).', 'β is below ½. Even (1, 1), where both have the most to lose, cannot be held. Only (0, 0) is left.') : L(`Vùng tô là các mục tiêu mà kế hoạch này giữ được: mỗi người phải được ít nhất (1 − β)/β = ${num((1 - s.b) / s.b, 2)}. Tăng β thì vùng này lan ra gần hết phần dương của V.`, `The shaded region holds the targets that this plan can sustain: each player needs at least (1 − β)/β = ${num((1 - s.b) / s.b, 2)}. As β rises it spreads over almost all of the positive part of V.`),
      [[h, L('Kế hoạch quay về phản bội giữ được mục tiêu', 'Reverting to defection holds the target'), ok ? L('Kế hoạch này không giữ được mục tiêu', 'This plan does not hold the target') : L('Mục tiêu không khả thi', 'The target is not feasible')], [any, L('Có hợp tác trong một SPE', 'Some SPE has cooperation'), L('SPE thuần duy nhất là luôn phản bội', 'The only pure SPE is to defect always')]]];
  },
  plots: [[title(['Được hôm nay (đứt) và mất về sau (liền), theo β', 'Gain today (dashed) and loss later (solid), against β'], ['Lợi ích ít nhất khi phá, theo mức phạt', 'Least payoff from breaking, against the punishment level']), (s, F) => {
    if (s.k === 'dimension') { const f = floor3(), P = F({ x: [0, 1.03], y: [0, 1.03], sx: 0.25, sy: 0.25, xl: L('phạt', 'level') }); P.line('dash', 0, 0, 1, 1); P.line('main red', 0, escape(0, s.b), f, f); P.line('main', f, f, 1, escape(1, s.b)); P.dot('hole', f, f, 5); P.dot(s.w < f - 1e-9 ? 'dot red' : 'dot', s.w, escape(s.w, s.b), 6); P.text('', 0.98, 0.98, L('45°: chịu phạt', '45°: accept it'), { anchor: 'end', dx: -22, dy: 4 }); return; }
    const m = Math.min(s.v, s.u), P = F({ x: [0, 1.02], y: [0, 4], sx: 0.25, sy: 1, xl: 'β' }), t = threshold([s.v, s.u]), X = range(0, 0.98, 200).filter(b => loss(m, b) <= 4), y = loss(m, s.b), c = y < 1 - 1e-9 ? 'red' : '';
    P.line('dash', 0, 1, 1.02, 1); P.curve('main', X.map(b => [b, loss(m, b)])); P.line('faint', t, 0, t, 1); P.dot('hole', t, 1, 5); if (y <= 4) P.line(`main ${c}`, s.b, 1, s.b, y); P.dot(`dot ${c}`, s.b, Math.min(4, y), 6); P.text('', 0.02, 1, L('được hôm nay: 1', 'gain today: 1'), { dy: -8 });
  }], [title(['Mặt phẳng lợi ích (tô nền: kế hoạch giữ được)', 'The payoff plane (shaded: held by the plan)'], ['Lợi ích của người 1 và người 2 (người 3 giống hệt)', 'Payoffs of players 1 and 2 (player 3 is identical)']), (s, F) => {
    if (s.k === 'dimension') { const f = floor3(), P = F({ x: [-0.05, 1.05], y: [-0.05, 1.05], sx: 0.25, sy: 0.25, xl: 'v₁', yl: 'v₂' }); P.line('main red', 0, 0, f, f); P.line('main', f, f, 1, 1); P.dot('hole', f, f, 6); P.dot(s.w < f - 1e-9 ? 'dot red' : 'dot', s.w, s.w, 5); P.text('', 0.62, 0.62, L('lợi ích SPE', 'SPE payoffs'), { dx: 12, dy: 12 }); P.text('red', 0.12, 0.12, L('khả thi, không phải SPE', 'feasible, not SPE'), { dx: 14, dy: 10 }); return; }
    const P = F({ x: [-1.6, 2.15], y: [-1.35, 2.35], sx: 1, sy: 1, xl: 'v₁', yl: 'v₂' }), R = region((1 - s.b) / s.b), h = holds([s.v, s.u], s.b); P.curve('faint', [...V, V[0]]); P.curve('dash', [...region(0), region(0)[0]]);
    if (R.length > 2) { P.poly(R); P.curve('main', [...R, R[0]]); } P.dot('dot', 0, 0, 4); P.dot(h ? 'dot' : 'dot red', s.v, s.u, 6); P.text('', 1.75, -1.05, L('chỉ 1 phản bội', 'only 1 defects'), { anchor: 'end', dy: 4 }); P.text('', 0, 0, L('cùng phản bội', 'both defect'), { anchor: 'end', dx: -8, dy: -8 });
  }]],
});
