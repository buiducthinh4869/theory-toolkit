// Diamond hai thế hệ: u = ln c₁ + β ln c₂, δ = 1. Mặc định f = k^α, có lương hưu trả theo dòng thu với thuế suất τ. Phá duy nhất: f = 9k/(1 + k), β = 1, n = 0.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';
import { nice } from '../core/dyn.js';

export const CONDITIONS = ['efficient', 'unique'];
export const wage = (s, k) => (s.k === 'unique' ? 9 * k * k / (1 + k) ** 2 : (1 - s.a) * k ** s.a);
// k(t+1) theo k(t) khi thuế suất lương hưu là tau
export const next = (s, k, tau = 0) => (s.k === 'unique' ? wage(s, k) / 2 : s.a * s.b * (1 - s.a) * (1 - tau) / ((1 + s.n) * (s.a * (1 + s.b) + tau * (1 - s.a))) * k ** s.a);
export const steady = (s, tau = 0) => next(s, 1, tau) ** (1 / (1 - s.a));
export const om = (s, tau = 0) => (s.a * (1 + s.b) + tau * (1 - s.a)) / (s.b * (1 - s.a) * (1 - tau));      // (1 + r)/(1 + n) ở trạng thái dừng
export const tauG = s => s.b / (1 + s.b) - s.a / (1 - s.a);
// Lợi ích của thế hệ trẻ ở ngày có vốn k, vốn ngày sau k1
export function utility(s, k, k1, tau) {
  const w = wage(s, k), w1 = wage(s, k1), R = s.a * k1 ** (s.a - 1), c1 = w * (1 - tau) - (1 + s.n) * k1, c2 = (1 + s.n) * (R * k1 + tau * w1);
  return Math.log(c1) + s.b * Math.log(c2);
}
// Đưa lương hưu vào từ ngày 1, xuất phát từ trạng thái dừng. [thế hệ, phần thêm quy ra % tiêu dùng trọn đời]; thế hệ 0 là người già ban đầu
export function gains(s, tau, N = 9) {
  const k0 = steady(s), u0 = utility(s, k0, k0, 0), o = [[0, 100 * tau * (1 - s.a) / s.a]]; let k = k0;
  for (let t = 1; t <= N; t++) { const k1 = next(s, k, tau); o.push([t, 100 * (Math.exp((utility(s, k, k1, tau) - u0) / (1 + s.b)) - 1)]); k = k1; }
  return o;
}
let cur = { k: null };
export const mount = simple({
  labels: { efficient: { vi: 'Lãi suất dừng r* ≥ n', en: 'Steady-state interest rate r* ≥ n' }, unique: { vi: 'w(k)/k giảm chặt', en: 'w(k)/k strictly decreasing' } },
  init: { a: 0.35, b: 0.6, n: 0.35, t: 0.05, z: 0.45 }, broken: { efficient: { a: 0.2, b: 0.9 }, unique: {} },
  sliders: [['a', { vi: 'Phần thu nhập của vốn α', en: 'Capital share α' }, s => `α = ${num(s.a, 2)}`, 0.15, 0.45, 0.01, s => s.k === 'unique'], ['b', { vi: 'Hệ số chiết khấu một thế hệ β', en: 'Discount factor per generation β' }, s => `β = ${num(s.b, 2)}`, 0.3, 1, 0.05, s => s.k === 'unique'], ['t', { vi: 'Thuế suất lương hưu τ', en: 'Pension tax rate τ' }, s => `τ = ${num(100 * s.t, 0)}%`, 0.01, 0.3, 0.01, s => s.k === 'unique'], ['z', { vi: 'Vốn ban đầu', en: 'Initial capital' }, s => `k₁ = ${num(s.z, 2)}`, 0.1, 4, 0.05, s => s.k !== 'unique']],
  say(s) {
    cur = s;
    if (s.k === 'unique') { const hi = s.z > 0.5 + 1e-9, mid = Math.abs(s.z - 0.5) < 1e-9; return [L(`Trạng thái dừng: 0; ${num(0.5, 1)}; 2. Từ k₁ = ${num(s.z, 2)}, nền kinh tế ${mid ? 'đứng yên tại điểm không ổn định' : hi ? 'về 2' : 'về 0'}.`, `Steady states: 0, ${num(0.5, 1)}, 2. From k₁ = ${num(s.z, 2)} the economy ${mid ? 'stays at the unstable point' : hi ? 'goes to 2' : 'goes to 0'}.`),
      L('Vốn và lao động khó thay nhau. Khi vốn ít, lương rất thấp nên người trẻ tiết kiệm quá ít để giữ vốn. Lịch sử quyết định đích đến.', 'Capital and labor are poor substitutes. When capital is scarce, wages are so low that the young save too little to maintain it. History decides the destination.'),
      [[false, '', L('Có hai trạng thái dừng dương', 'There are two positive steady states')], [false, '', L('Đích đến phụ thuộc vốn ban đầu', 'The destination depends on initial capital')]]]; }
    const w = om(s), G = gains(s, s.t, 60), all = G.every(v => v[1] > 0), eff = w >= 1 - 1e-12;
    return [L(`(1 + r*)/(1 + n) = ${num(w, 2)}. Với lương hưu: ${num(om(s, s.t), 2)}. Vốn dài hạn thay đổi ${num(100 * (steady(s, s.t) / steady(s) - 1), 0)}%.`, `(1 + r*)/(1 + n) = ${num(w, 2)}. With the pension: ${num(om(s, s.t), 2)}. Long-run capital changes by ${num(100 * (steady(s, s.t) / steady(s) - 1), 0)}%.`),
      eff ? L('Người già ban đầu nhận lương hưu mà chưa từng đóng. Các thế hệ sau trả giá: lương hưu sinh lời n, thấp hơn vốn, và vốn bị lấn ra.', 'The initial old receive a pension without ever paying in. Later generations bear the cost: the pension earns n, less than capital does, and capital is crowded out.') : all ? L('Vốn sinh lời kém hơn cả tăng dân số. Chuyển từ người trẻ sang người già cho mọi thế hệ lợi suất cao hơn, và bỏ bớt phần vốn thừa.', 'Capital earns less than population growth. Moving income from the young to the old gives every generation a better return, and removes excess capital.') : L('Nền kinh tế thừa vốn, nhưng lương hưu này quá lớn: nó đưa vốn xuống quá mức vàng, và có thế hệ bị thiệt. Mức nhỏ hơn có lợi cho mọi người.', 'The economy has too much capital, but this pension is too large: it pushes capital past the golden rule and some generations lose. A smaller one helps everyone.'),
      [[true, L('Có đúng một trạng thái dừng dương', 'There is exactly one positive steady state'), ''], [eff, L('Cân bằng hiệu quả Pareto', 'The equilibrium is Pareto efficient'), L('Cân bằng không hiệu quả: thừa vốn', 'The equilibrium is inefficient: too much capital')], [!all, L('Lương hưu này làm ít nhất một thế hệ thiệt', 'This pension hurts at least one generation'), L('Lương hưu này có lợi cho mọi thế hệ', 'This pension benefits every generation')]]];
  },
  plots: [[{ vi: 'Vốn ngày mai theo vốn hôm nay', en: 'Capital tomorrow against capital today' }, (s, F) => {
    if (s.k === 'unique') { const P = F({ x: [0, 4], y: [0, 4], sx: 1, sy: 1, xl: 'k(t)', yl: 'k(t+1)' }); P.line('dash', 0, 0, 4, 4); P.curve('main red', range(0, 4, 160).map(k => [k, next(s, k)])); let k = s.z; const o = [[k, 0]]; for (let i = 0; i < 25; i++) { const q = next(s, k); o.push([k, q], [q, q]); k = q; } P.curve('faint', o); P.dot('dot', 0, 0, 5); P.dot('hole', 0.5, 0.5, 5); P.dot('dot', 2, 2, 5); return; }
    const k0 = steady(s), kg = ((1 + s.n) / s.a) ** (1 / (s.a - 1)), M = 1.4 * Math.max(k0, kg), P = F({ x: [0, M], y: [0, M], sx: nice(M), sy: nice(M), xl: 'k(t)', yl: 'k(t+1)' }), X = range(0, 1, 160).map(v => M * v * v);
    P.line('dash', 0, 0, M, M); P.curve(om(s) < 1 - 1e-12 ? 'main red' : 'main', X.map(k => [k, next(s, k)])); P.curve('faint', X.map(k => [k, next(s, k, s.t)])); P.line('dash', kg, 0, kg, M); P.text('', kg, 0.08 * M, L('quy tắc vàng', 'golden rule'), { anchor: kg > 0.55 * M ? 'end' : 'start', dx: kg > 0.55 * M ? -6 : 6 });
    P.dot('dot', k0, k0, 6); P.dot('hole', steady(s, s.t), steady(s, s.t), 5); P.text('', M, 0.2 * M, L('đậm: chưa có lương hưu', 'thick: no pension'), { anchor: 'end' });
  }], [() => (cur.k === 'unique' ? L('Vốn theo thời gian', 'Capital over time') : L('Lợi hại từng thế hệ khi có lương hưu (% tiêu dùng)', 'Gain or loss by generation from the pension (% of consumption)')), (s, F) => {
    if (s.k === 'unique') { const P = F({ x: [0, 20], y: [0, 4.2], sx: 5, sy: 1, xl: 't' }); [2, 0.5].forEach(k => P.line('dash', 0, k, 20, k)); for (const [z, c] of [[0.3, 'faint'], [0.8, 'faint'], [4, 'faint'], [s.z, 'main red']]) { let k = z; P.curve(c, range(0, 20, 20).map(t => { const o = [t, k]; k = next(s, k); return o; })); } return; }
    const G = gains(s, s.t), V = G.map(v => v[1]), a = Math.min(0, ...V), b = Math.max(0, ...V), d = 0.12 * (b - a), P = F({ x: [-0.6, 9.4], y: [a - d, b + d], sx: 1, sy: nice(b - a), xl: L('thế hệ', 'generation') });
    P.line('faint', -0.6, 0, 9.4, 0); G.forEach(([t, v]) => { P.line(v < 0 ? 'main red' : 'main', t, 0, t, v); P.dot(v < 0 ? 'dot red' : 'dot', t, v, 5); }); P.text('', 0, b, L('người già ban đầu', 'initial old'), { dx: 10, dy: 4 });
  }]],
});
