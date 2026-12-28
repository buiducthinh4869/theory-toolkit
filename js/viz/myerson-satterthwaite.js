// Người bán c đều trên [0,1], người mua v đều trên [d, 1 + d]. Người bán giữ phần r của tài sản (mặc định r = 1). Trợ cấp nhỏ nhất tính bằng tích phân số.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['overlap', 'extreme'];
const cut = x => Math.min(1, Math.max(0, x)), N = 400, mids = (a, b, n = N) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n);
// E[∫ từ loại khó nhất tới x của (q(t) − share) dt], x đều trên [a, a + 1], q không giảm: phần phải để lại cho một người
export function rent(q, share, a) { let acc = 0, low = 0, sum = 0; for (const t of mids(a, a + 1)) { const h = (q(t) - share) / N; acc += h / 2; low = Math.min(low, acc); sum += acc / N; acc += h / 2; low = Math.min(low, acc); } return sum - low; }
// Mật độ của D = v − c là 1 − |D − d| trên [d − 1, d + 1]
export const mass = (f, a, d) => (a >= 1 + d ? 0 : mids(a, 1 + d).reduce((t, x) => t + f(x) * Math.max(0, 1 - Math.abs(x - d)), 0) * (1 + d - a) / N);
export const gains = (d, r = 1) => mass(x => x, Math.max(0, d - 1), d) - (1 - r) * d;       // E max(v, c) − r·E c − (1 − r)·E v
export const subsidy = (d, r = 1) => rent(t => cut(t - d), r, 0) + rent(cut, 1 - r, d) - gains(d, r);
// Tốt thứ hai (r = 1): giao dịch khi v − c ≥ α, với E[(2(v − c) − 1 − d); v − c ≥ α] = 0
export function second(d) { if (subsidy(d) <= 0) return 0; const f = a => mass(x => 2 * x - 1 - d, a, d); let a = 0, b = (1 + d) / 2; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; } return (a + b) / 2; }
export const shift = s => (s.k === 'overlap' ? s.e : s.k ? 0 : s.d);
export const own = s => (s.k === 'extreme' ? s.r : 1);
export const mount = simple({
  labels: { overlap: { vi: 'Hai khoảng giá trị giao nhau', en: 'The ranges of values overlap' }, extreme: { vi: 'Một bên giữ toàn bộ tài sản', en: 'One side owns the whole asset' } },
  init: { d: 0, e: 1.25, r: 0.5 },
  sliders: [['d', { vi: 'Giá trị của người mua cao hơn', en: 'Upward shift of the buyer\'s value' }, s => L(`v đều trên [${num(s.d)}; ${num(1 + s.d)}]`, `v uniform on [${num(s.d)}, ${num(1 + s.d)}]`), 0, 0.9, 0.05, s => s.k], ['e', { vi: 'Giá trị của người mua cao hơn', en: 'Upward shift of the buyer\'s value' }, s => L(`v đều trên [${num(s.e)}; ${num(1 + s.e)}]`, `v uniform on [${num(s.e)}, ${num(1 + s.e)}]`), 1.05, 1.5, 0.05, s => s.k !== 'overlap'], ['r', { vi: 'Phần của người bán', en: 'Share of the seller' }, s => L(`Người bán giữ ${num(100 * s.r, 0)}%`, `The seller owns ${num(100 * s.r, 0)}%`), 0, 1, 0.05, s => s.k !== 'extreme']],
  say(s) {
    const d = shift(s), r = own(s), S = subsidy(d, r), g = gains(d, r), need = S > 1e-6, a = r === 1 && !s.k ? second(d) : 0;
    return [L(`Phân bổ hiệu quả tạo thêm ${num(g, 3)}. ${need ? 'Trợ cấp kỳ vọng ít nhất' : 'Không cần trợ cấp, còn dư'} ${num(Math.abs(S), 3)}.${s.k ? '' : ` Không trợ cấp: tốt nhất là giao dịch khi v ≥ c + ${num(a, 3)}, tạo ${num(mass(x => x, a, d), 3)}.`}`, `The efficient allocation creates ${num(g, 3)}. ${need ? 'The smallest expected subsidy is' : 'No subsidy is needed; the surplus is'} ${num(Math.abs(S), 3)}.${s.k ? '' : ` Without a subsidy the best rule trades when v ≥ c + ${num(a, 3)} and creates ${num(mass(x => x, a, d), 3)}.`}`),
      s.k === 'overlap' ? L('Người mua luôn định giá cao hơn người bán, và ai cũng biết điều đó. Một giá niêm yết nằm giữa hai khoảng được cả hai đồng ý mọi lúc.', 'The buyer always values the good more than the seller, and everyone knows it. A posted price between the two ranges is accepted by both every time.')
        : s.k ? (need ? L('Sở hữu còn quá lệch: với phần lớn giá trị, người giữ nhiều có nhiều để bán hơn để mua nên muốn nói cao, còn bên kia muốn nói thấp.', 'Ownership is still too unequal: for most values the larger owner has more to sell than to buy and wants to overstate, while the other wants to understate.') : L('Mỗi người có thể là bên mua hoặc bên bán, nên nói quá và nói bớt đều có rủi ro. Phần phải để lại cho hai bên đủ nhỏ để tự cân đối.', 'Each may end up as buyer or as seller, so both overstating and understating are risky. What has to be left to the two sides is small enough to be financed from within.'))
          : L('Muốn hai bên nói thật, phải để lại cho mỗi bên một phần lợi ích, và hai phần đó cộng lại lớn hơn lợi ích có thật. Không có tiền từ ngoài thì các giao dịch trong dải giữa hai đường bị mất.', 'To make both honest, each side must be left a share of the gain, and the two shares add up to more than the gain that exists. Without outside money the trades in the band between the two lines are lost.'),
      [[need, L('Hiệu quả thì phải có trợ cấp', 'Efficiency requires a subsidy'), L('Hiệu quả mà không cần trợ cấp', 'Efficiency without a subsidy')], [need, L('Không trợ cấp thì mất một số giao dịch có lợi', 'Without a subsidy some beneficial trades are lost'), L('Tài sản luôn về người có giá trị cao nhất', 'The asset always goes to the highest value')]]];
  },
  plots: [[{ vi: 'Các cặp giá trị (tô nền: nên chuyển cho người mua)', en: 'Pairs of values (shaded: the buyer should have it)' }, (s, F) => {
    const d = shift(s), far = s.k === 'overlap', P = F({ x: [0, 1.02], y: [0, far ? 2.55 : 1.95], sx: 0.5, sy: 0.5, xl: 'c', yl: 'v' }), top = 1 + d;
    P.poly([[0, d], [0, top], [1, top], ...(d < 1 ? [[1, Math.max(1, d)], [d, d]] : [[1, d]])]); for (const l of [[0, d, 1, d], [0, top, 1, top], [1, d, 1, top], [0, d, 0, top]]) P.line('faint', ...l); P.line('dash', 0, 0, 1, 1); P.text('m', 0.98, 0.98, 'v = c', { anchor: 'end', dy: d > 0.4 ? 24 : 24 });
    if (!s.k) { const a = second(d); P.line('main', Math.max(0, d - a), Math.max(a, d), 1, 1 + a); P.text('', 0.02, Math.max(a, d), L(`v = c + ${num(a)}`, `v = c + ${num(a)}`), { dy: -26 - 90 * a }); }
    if (far) { const p = (1 + d) / 2; P.line('main red', 0, p, 1, p); P.text('red', 0.5, p, L(`giá niêm yết ${num(p, 3)}`, `posted price ${num(p, 3)}`), { dy: 20, anchor: 'middle' }); }
    if (s.k === 'extreme') P.line('main red', 0, 0, 1, 1);
  }], [{ vi: 'Trợ cấp nhỏ nhất theo phần người bán đang giữ', en: 'Smallest subsidy against the share owned by the seller' }, (s, F) => {
    const d = shift(s), r = own(s), P = F({ x: [0, 1.02], y: [-0.5, 0.6], sx: 0.5, sy: 0.25, xl: 'r', left: 42 }), R = range(0, 1, 40).map(x => [x, subsidy(d, x)]); P.curve(s.k ? 'main red' : 'main', R); P.line('dash', r, -0.5, r, 0.6); P.dot(s.k ? 'dot red' : 'dot', r, subsidy(d, r), 6);
    P.text('', 0.04, 0.5, L('cần tiền từ ngoài', 'outside money needed')); P.text('', 0.04, -0.42, L('tự cân đối được', 'self-financing'));
  }]],
});
