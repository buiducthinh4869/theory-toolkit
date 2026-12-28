// Hai trạng thái, niềm tin μ. Ba mô hình của v̂: công tố viên (ngưỡng 0,5); ba mức (ngưỡng 0,4 và 0,8, lợi ích 0; 0,7; 1); hành động liên tục a = μ với v = 3a² − 2a³. Phá: không cam kết; người nhận từ chối khi bàng quan.
import { L, num } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['commitment', 'tie'];
const N = 1000, G = Array.from({ length: N + 1 }, (_, i) => i / N);
export const vhat = (m, x) => (m === 1 ? +(x >= 0.5 - 1e-12) : m === 2 ? (x >= 0.8 - 1e-12 ? 1 : x >= 0.4 - 1e-12 ? 0.7 : 0) : 3 * x * x - 2 * x ** 3);
// Đỉnh của bao lõm trên lưới
const memo = {};
export function hull(m) {
  if (memo[m]) return memo[m];
  const h = [];
  for (const x of G) { const p = [x, vhat(m, x)]; while (h.length > 1) { const [a, b] = h.slice(-2); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= -1e-12) h.pop(); else break; } h.push(p); }
  return (memo[m] = h);
}
// Thí nghiệm tối ưu: [[xác suất, hậu nghiệm], ...] và giá trị
export function optimal(m, mu) {
  const h = hull(m), i = h.findIndex(p => p[0] >= mu - 1e-12), b = h[i];
  if (Math.abs(b[0] - mu) < 1e-9 || Math.abs(vhat(m, mu) - at(h, mu)) < 1e-9) return { split: [[1, mu]], value: vhat(m, mu) };
  const a = h[i - 1], q = (mu - a[0]) / (b[0] - a[0]);
  return { split: [[1 - q, a[0]], [q, b[0]]], value: (1 - q) * a[1] + q * b[1] };
}
export const at = (h, x) => { const i = Math.max(1, h.findIndex(p => p[0] >= x - 1e-12)), [a, b] = [h[i - 1], h[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
export function state(s) {
  const m = s.k === 'tie' ? 1 : s.m, best = optimal(m, s.mu);
  if (s.k === 'commitment') return { m, cav: best.value, value: vhat(m, s.mu), split: [[1, s.mu]] };
  if (s.k === 'tie' && s.mu <= 0.5) { const q = s.mu / (0.5 + s.e); return { m, cav: best.value, value: q, split: [[1 - q, 0], [q, 0.5 + s.e]] }; }
  return { m, cav: best.value, value: best.value, split: best.split };
}
const NAME = [null, { vi: 'công tố viên', en: 'prosecutor' }, { vi: 'ba hành động', en: 'three actions' }, { vi: 'hành động liên tục', en: 'continuous action' }];
export const mount = simple({
  labels: { commitment: { vi: 'Người gửi cam kết được', en: 'The sender can commit' }, tie: { vi: 'Bàng quan thì theo người gửi', en: 'Ties go to the sender' } },
  init: { mu: 0.3, m: 1, e: 0.05 },
  sliders: [['mu', { vi: 'Niềm tin ban đầu', en: 'Prior' }, s => `μ₀ = ${num(s.mu, 2)}`, 0.05, 0.95, 0.01], ['m', { vi: 'Ví dụ', en: 'Example' }, s => L(`Ví dụ ${s.m}: ${NAME[s.m].vi}`, `Example ${s.m}: ${NAME[s.m].en}`), 1, 3, 1, s => s.k === 'tie'],
    ['e', { vi: 'Phần vượt ngưỡng', en: 'Margin above the threshold' }, s => L(`Vượt ngưỡng ${num(s.e, 2)}`, `Margin ${num(s.e, 2)}`), 0.01, 0.3, 0.01, s => s.k !== 'tie']],
  say(s) {
    const r = state(s), none = s.k === 'tie' && s.mu <= 0.5 ? 0 : vhat(r.m, s.mu), gain = r.cav - none > 1e-9, list = r.split.map(([q, x]) => `${num(x, 2)} (${num(100 * q, 0)}%)`).join('; ');
    return [L(`Hậu nghiệm: ${list}. Lợi ích của người gửi ${num(r.value, 3)}; khi im lặng ${num(none, 3)}; bao lõm ${num(r.cav, 3)}.`, `Posteriors: ${list}. Sender payoff ${num(r.value, 3)}; under silence ${num(none, 3)}; concave closure ${num(r.cav, 3)}.`),
      s.k === 'commitment' ? (gain ? L('Người gửi luôn nói câu có lợi nhất, nên không câu nào làm người nhận đổi hành động theo hướng đó. Kết quả tốt nhất chỉ bằng khi im lặng.', 'The sender always says whatever pays most, so no message can move the receiver that way. The best outcome is the same as silence.') : L('Ở niềm tin ban đầu này, cam kết cũng không giúp gì thêm.', 'At this prior even commitment would not help.'))
        : s.k && s.mu <= 0.5 ? L('Đúng ở 0,5 thẩm phán tha, nên phải vượt ngưỡng một chút. Vượt càng ít càng tốt, nhưng bằng 0 thì mất tất cả: không có lựa chọn tốt nhất.', 'At exactly 0.5 the judge acquits, so the posterior has to exceed the threshold. The smaller the margin the better, but with none all is lost: there is no best choice.')
          : gain ? L('Người gửi tách niềm tin ban đầu thành hai điểm mà bao lõm chạm đường lợi ích. Diện tích tô nền ở hình thứ hai luôn bằng μ₀: muốn có cột cao phải có cột thấp.', 'The sender splits the prior into the two points where the closure touches the payoff. The shaded area in the second plot always equals μ₀: a tall column has to be paid for with a low one.') : L('Đường lợi ích chạm bao lõm ngay tại μ₀, nên im lặng đã là tốt nhất.', 'The payoff touches its closure at μ₀, so silence is already best.'),
      [[r.value >= r.cav - 1e-9, L('Người gửi đạt tới bao lõm', 'The sender attains the concave closure'), L('Người gửi không đạt tới bao lõm', 'The sender does not attain the concave closure')], [!(s.k === 'tie' && s.mu <= 0.5), L('Có một cách tiết lộ tốt nhất', 'A best way to disclose exists'), L('Không có cách tiết lộ tốt nhất', 'No best way to disclose exists')], [true, L('Trung bình các hậu nghiệm bằng niềm tin ban đầu', 'The posteriors average to the prior'), '']]];
  },
  plots: [[{ vi: 'Lợi ích của người gửi theo niềm tin (đứt: bao lõm)', en: 'Sender payoff against the belief (dashed: closure)' }, (s, F) => {
    const r = state(s), P = F({ x: [0, 1.02], y: [0, 1.1], sx: 0.2, sy: 0.2, xl: 'μ' }), cuts = r.m === 1 ? [0, 0.5, 1] : r.m === 2 ? [0, 0.4, 0.8, 1] : null;
    if (cuts) cuts.slice(0, -1).forEach((a, i) => { const y = vhat(r.m, a); P.line('main', a, y, cuts[i + 1], y); if (i) P.line('faint', a, vhat(r.m, cuts[i - 1]), a, y); }); else P.curve('main', G.filter((_, i) => i % 10 === 0).map(x => [x, vhat(r.m, x)]));
    P.curve('dash', hull(r.m)); if (s.k === 'tie') P.dot('hole red', 0.5, 1, 5);
    if (r.split.length > 1) P.curve(s.k ? 'main red' : 'faint', r.split.map(([, x]) => [x, vhat(r.m, x)])); r.split.forEach(([, x]) => P.dot('dot', x, vhat(r.m, x), 5));
    P.line('faint', s.mu, 0, s.mu, Math.max(r.value, r.cav)); P.dot(s.k ? 'dot red' : 'dot', s.mu, r.value, 7); if (r.cav > r.value + 1e-9) P.dot('hole', s.mu, r.cav, 6);
  }], [{ vi: 'Các tin nhắn: rộng là tần suất, cao là hậu nghiệm', en: 'Messages: width is frequency, height is the posterior' }, (s, F) => {
    const r = state(s), P = F({ x: [0, 1], y: [0, 1.1], sx: 0.25, sy: 0.25, xl: L('tần suất', 'share') }); let a = 0;
    for (const [q, x] of r.split) { const b = Math.min(1, a + q); P.poly([[a, 0], [b, 0], [b, x], [a, x]]); P.curve(s.k ? 'main red' : 'main', [[a, 0], [a, x], [b, x], [b, 0]]); P.text('', (a + b) / 2, x, num(x, 2), { anchor: 'middle', dy: -8 }); a = b; }
    P.line('dash', 0, s.mu, 1, s.mu); for (const t of r.m === 1 ? [0.5] : r.m === 2 ? [0.4, 0.8] : []) { P.line('faint', 0, t, 1, t); P.text('', 0.01, t, L('ngưỡng', 'threshold'), { dy: -6 }); }
  }]],
});
