// Sản lượng y = năng lực + nỗ lực + nhiễu (phương sai nhiễu r = 1), T = 10 kỳ, chi phí a²/2 nên nỗ lực bằng lợi ích biên R_t. Phá: năng lực đã biết (p = q = 0); không coi trọng tương lai (β = 0).
import { L, num, range } from '../core/vizkit.js';
import { normal, rng, simple } from '../core/simple.js';

export const CONDITIONS = ['uncertain', 'horizon'];
export const T = 10;
// Phương sai hậu nghiệm p_t, hệ số cập nhật k_t và lợi ích biên R_t của nỗ lực. q: phương sai thay đổi năng lực mỗi kỳ
export function returns(p, q, b, n = T, r = 1) {
  const P = [p]; for (let t = 1; t < n; t++) P.push(r * P[t - 1] / (P[t - 1] + r) + q);
  const k = P.map(x => x / (x + r));
  return { P, k, R: k.map((w, t) => { let sum = 0, d = 1; for (let s = t + 1; s < n; s++) { d *= b; sum += d * w; w *= 1 - k[s]; } return sum; }) };
}
// Một sự nghiệp ngẫu nhiên có hạt giống. dev: thay đổi nỗ lực ở kỳ t0 mà thị trường không biết. Trả về năng lực thật và ước lượng của thị trường ở đầu mỗi kỳ
export function career(p, q, dev = 0, t0 = 1, seed = 12, n = T, r = 1) {
  const g = rng(seed), { k } = returns(p, q, 0, n, r), eta = [Math.sqrt(p) * 0.7], m = [0];
  for (let t = 1; t < n; t++) { m.push(m[t - 1] + k[t - 1] * (eta[t - 1] + Math.sqrt(r) * normal(g) + (t === t0 ? dev : 0) - m[t - 1])); eta.push(eta[t - 1] + Math.sqrt(q) * normal(g)); }
  return { eta, m };
}
const par = s => (s.k === 'uncertain' ? [0, 0, s.b] : [s.p, s.q, s.k === 'horizon' ? 0 : s.b]);
export const mount = simple({
  labels: { uncertain: { vi: 'Năng lực chưa biết', en: 'Ability is uncertain' }, horizon: { vi: 'Còn tương lai (β > 0)', en: 'There is a future (β > 0)' } },
  init: { t: 1, p: 1, q: 0, b: 0.95 }, broken: { uncertain: { t: 3 }, horizon: { t: 3 } },
  sliders: [['t', { vi: 'Kỳ đang xét', en: 'Chosen period' }, s => L(`Kỳ t = ${s.t}`, `Period t = ${s.t}`), 1, T - 1, 1],
    ['p', { vi: 'Phương sai ban đầu của năng lực', en: 'Initial variance of ability' }, s => `p₁ = ${num(s.p, 1)}`, 0.7, 3, 0.1, s => s.k === 'uncertain'],
    ['q', { vi: 'Phương sai của thay đổi năng lực mỗi kỳ', en: 'Variance of the change in ability per period' }, s => `q = ${num(s.q, 2)}`, 0, 0.25, 0.05, s => s.k === 'uncertain'],
    ['b', { vi: 'Hệ số chiết khấu', en: 'Discount factor' }, s => `β = ${num(s.b, 2)}`, 0.5, 0.99, 0.01, s => s.k === 'horizon']],
  say(s) {
    const { R } = returns(...par(s)), a = R[s.t - 1], works = R.slice(0, -1).every(x => x > 1e-12), falls = R.every((x, i) => !i || x < R[i - 1] - 1e-12);
    return [L(`Phương sai của năng lực: ban đầu p₁ = ${num(par(s)[0], 1)}, thay đổi thêm q = ${num(par(s)[1], 2)} mỗi kỳ. Kỳ ${s.t}: một đơn vị nỗ lực đem về ${num(a, 2)} đơn vị lương về sau (đã chiết khấu), nên nỗ lực là ${num(a, 2)}. Mức hiệu quả là 1.${a ? ` Nghỉ hẳn kỳ này tiết kiệm ${num(a * a / 2, 2)} và mất ${num(a * a, 2)}.` : ''}`, `Variance of ability: p₁ = ${num(par(s)[0], 1)} at the start, plus changes of q = ${num(par(s)[1], 2)} per period. Period ${s.t}: a unit of effort brings ${num(a, 2)} units of later wages (discounted), so effort is ${num(a, 2)}. The efficient level is 1.${a ? ` Doing nothing this period saves ${num(a * a / 2, 2)} and loses ${num(a * a, 2)}.` : ''}`),
      s.k === 'uncertain' ? L('Năng lực đã biết rõ. Làm nhiều hay ít ở kỳ này cũng không làm thị trường đổi ý: hai đường trùng nhau. Không có lý do gì để làm.', 'Ability is known. Working more or less this period does not change the market view: the two lines coincide. There is no reason to work.')
        : s.k ? L('Thị trường vẫn đang học, và làm thêm 1 đơn vị vẫn nâng được ước lượng (đường đứt). Nhưng phần thưởng đến sau, mà người này không coi trọng tương lai. Kỳ cuối của bất kỳ ai cũng giống vậy.', 'The market is still learning, and one more unit of effort would raise the estimate (dashed line). But the reward comes later and this person does not value the future. The last period is like this for everyone.')
          : L('Thị trường chờ đúng mức nỗ lực đó và trừ nó ra, nên đường liền bám quanh năng lực thật. Nếu lén nghỉ kỳ này, kết quả thấp bị đọc thành năng lực thấp: đường đứt nằm dưới, rồi gần lại dần khi có kết quả mới.', 'The market expects exactly this effort and subtracts it, so the solid line stays around true ability. If the worker secretly rests this period, the low result is read as low ability: the dashed line lies below and then slowly closes in as new results arrive.'),
      [[works, L('Người lao động làm việc dù không được trả theo sản lượng', 'The worker works without being paid by output'), L('Không làm gì ở mọi kỳ', 'No effort in any period')], [falls, L('Nỗ lực giảm dần theo tuổi, bằng 0 ở kỳ cuối', 'Effort falls with age and is 0 in the last period'), L('Nỗ lực bằng 0 ngay từ đầu', 'Effort is 0 from the start')], [true, L('Trên đường cân bằng, ước lượng của thị trường không lệch', 'On the equilibrium path the market estimate is unbiased'), '']]];
  },
  plots: [[{ vi: 'Nỗ lực theo kỳ', en: 'Effort by period' }, (s, F) => {
    const P = F({ x: [0.5, 10.6], y: [0, 2.6], sx: 1, sy: 0.5, xl: L('kỳ', 'period') }), { R } = returns(...par(s)), pts = R.map((a, i) => [i + 1, a]);
    P.line('dash', 0.5, 1, 10.6, 1); P.text('', 10.5, 1, L('mức hiệu quả', 'efficient level'), { anchor: 'end', dy: -7 });
    if (s.k) { const { R: R0 } = returns(s.p, s.q, s.b); P.curve('faint', R0.map((a, i) => [i + 1, a])); P.text('', 10.5, R0[4], L('khi điều kiện đúng', 'when the condition holds'), { anchor: 'end', dy: -6 }); }
    P.curve(s.k ? 'main red' : 'main', pts); pts.forEach(([t, a]) => P.dot(t === s.t ? (s.k ? 'dot red' : 'dot') : 'hole', t, a, t === s.t ? 7 : 3.5));
  }], [{ vi: 'Ước lượng của thị trường về năng lực (mảnh: năng lực thật)', en: 'The market estimate of ability (thin: true ability)' }, (s, F) => {
    const [p, q, b] = par(s), a = returns(p, q, b).R[s.t - 1], dev = s.k ? 1 : -a, c = career(p, q), d = career(p, q, dev, s.t), M = 2.4, at = v => v.map((y, i) => [i + 1, y]);
    const P = F({ x: [0.5, 10.6], y: [-M, M], sx: 1, sy: 1, xl: L('kỳ', 'period') }); P.curve('faint', at(c.eta)); P.curve('main', at(c.m)); P.curve(s.k ? 'dash red' : 'dash', at(d.m).slice(s.t - 1));
    c.m.forEach((y, i) => P.dot('dot', i + 1, y, 3)); d.m.forEach((y, i) => i >= s.t && P.dot('hole', i + 1, y, 3.5)); P.line('faint', s.t, -M, s.t, M);
    P.text('', 10.5, -M, s.k ? L('nét đứt: nếu làm thêm 1 ở kỳ đang xét', 'dashed: with 1 more in the chosen period') : L('nét đứt: nếu lén nghỉ kỳ đang xét', 'dashed: after secretly resting'), { anchor: 'end', dy: -8 });
  }]],
});
