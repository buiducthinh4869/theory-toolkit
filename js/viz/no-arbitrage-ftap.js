// Một kỳ: trái phiếu giá 1/1,25 trả 1, cổ phiếu giá S trả 8 hoặc 2 (phá "đầy đủ": thêm trạng thái trả 4). Quyền chọn mua, giá thực hiện K.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['arbitrage', 'complete'];
export const RF = 1.25;
export const states = k => (k === 'complete' ? [2, 4, 8] : [2, 8]);
export const call = (x, K) => Math.max(x - K, 0);
// Hai trạng thái: nghiệm duy nhất [giá trạng thái 2, giá trạng thái 8]. Ba trạng thái: a ∈ (0, 1) chọn một điểm trên đoạn nghiệm dương
export const two = S => { const up = (S - 2 / RF) / 6; return [1 / RF - up, up]; };
export const three = (S, a) => { const lo = Math.max(0, (4 / RF - S) / 2), hi = (8 / RF - S) / 6, t = lo + a * (hi - lo), up = (S - 4 / RF) / 4 + t / 2; return [t, 1 / RF - up - t, up]; };
// Danh mục [trái phiếu, cổ phiếu] qua hai trạng thái x, y; và các danh mục phòng hộ trên, dưới tìm bằng cách thử mọi cặp trạng thái
const through = (x, y, K) => { const b = (call(y, K) - call(x, K)) / (y - x); return [call(x, K) - b * x, b]; };
export const cost = ([a, b], S) => a / RF + b * S;
export function hedges(k, S, K) {
  const X = states(k), all = []; X.forEach((x, i) => X.slice(i + 1).forEach(y => all.push(through(x, y, K))));
  const ok = s => all.filter(([a, b]) => X.every(x => s * (a + b * x - call(x, K)) >= -1e-9)).sort((p, q) => s * (cost(p, S) - cost(q, S)))[0];
  return { up: ok(1), lo: ok(-1) };
}
const price = s => (s.k === 'arbitrage' ? s.m : s.S);
export const mount = simple({
  labels: { arbitrage: { vi: 'Không có arbitrage', en: 'No arbitrage' }, complete: { vi: 'Thị trường đầy đủ', en: 'Complete markets' } },
  init: { S: 4, K: 5, a: 0.5, m: 7 }, broken: { arbitrage: {}, complete: {} },
  sliders: [
    ['S', { vi: 'Giá cổ phiếu', en: 'Stock price' }, s => L(`Giá cổ phiếu ${num(s.S, 1)}`, `Stock price ${num(s.S, 1)}`), 1.8, 6.2, 0.1, s => s.k === 'arbitrage'],
    ['m', { vi: 'Giá cổ phiếu', en: 'Stock price' }, s => L(`Giá cổ phiếu ${num(s.m, 1)}`, `Stock price ${num(s.m, 1)}`), 6.4, 7.6, 0.1, s => s.k !== 'arbitrage'],
    ['K', { vi: 'Giá thực hiện', en: 'Strike' }, s => L(`Giá thực hiện ${num(s.K, 1)}`, `Strike ${num(s.K, 1)}`), 2.5, 7.5, 0.5, s => s.k === 'arbitrage'],
    ['a', { vi: 'Chọn giá trạng thái', en: 'Choose state prices' }, () => L('Chọn trên đoạn', 'Point on segment'), 0.05, 0.95, 0.05, s => s.k !== 'complete']],
  say(s) {
    const S = price(s);
    if (s.k === 'arbitrage') {
      const [d, u] = two(S), F = RF * S;
      return [L(`Giá trạng thái: ${num(u, 3)} (cổ phiếu trả 8) và ${num(d, 3)} (cổ phiếu trả 2). Bán khống một cổ phiếu, mua ${num(F, 2)} trái phiếu: tốn 0, trả ${num(F - 8, 2)} hoặc ${num(F - 2, 2)}.`, `State prices: ${num(u, 3)} (stock pays 8) and ${num(d, 3)} (stock pays 2). Short one stock and buy ${num(F, 2)} bonds: cost 0, payoff ${num(F - 8, 2)} or ${num(F - 2, 2)}.`),
        L('Hai phương trình giá cắt nhau ngoài vùng dương. Đường trả của danh mục vốn 0 không xuống dưới 0 ở cả hai trạng thái. Ở giá 6,4 giao điểm nằm đúng trên biên: giá trạng thái không âm, mà vẫn có arbitrage.', 'The two pricing equations meet outside the positive region. The payoff line of the zero-cost portfolio is not below 0 in either state. At a price of 6.4 the intersection is exactly on the edge: the state prices are nonnegative, yet there is an arbitrage.'),
        [[u > 1e-9 && d > 1e-9, L('Mọi giá trạng thái dương, không có arbitrage', 'All state prices positive, no arbitrage'), L('Có arbitrage', 'There is an arbitrage')], [false, '', L('Không giá nào của quyền chọn xóa được arbitrage này', 'No option price removes this arbitrage')]]];
    }
    const pi = s.k ? three(S, s.a) : two(S), X = states(s.k), h = hedges(s.k, S, s.K), hi = cost(h.up, S), lo = cost(h.lo, S), v = X.reduce((t, x, i) => t + pi[i] * call(x, s.K), 0), one = hi - lo < 1e-9;
    const list = c => X.map((_, i) => X.length - 1 - i).map(i => num(pi[i] * c, 3)).join(L('; ', ', '));
    return [L(`Giá trạng thái (${list(1)}), xác suất trung hòa rủi ro (${list(RF)}), theo thứ tự cổ phiếu trả ${s.k ? '8, 4, 2' : '8, 2'}. Quyền chọn: ${num(v, 3)}.`, `State prices (${list(1)}), risk-neutral probabilities (${list(RF)}), in the order stock pays ${s.k ? '8, 4, 2' : '8, 2'}. Option: ${num(v, 3)}.`),
      s.k ? L('Mỗi điểm trên đoạn đỏ khớp cả hai giá đang có, nhưng cho quyền chọn một giá khác. Hai đường ở hình bên phải là danh mục rẻ nhất phủ trên và đắt nhất nằm dưới ba điểm.', 'Every point of the red segment fits both market prices but gives the option a different price. The two lines in the other plot are the cheapest portfolio above and the dearest portfolio below the three points.')
        : L(`Đường thẳng qua hai điểm là ${num(h.up[1], 2)} cổ phiếu và ${num(h.up[0], 2)} trái phiếu, trả đúng như quyền chọn. Độ cao của nó ở vạch đứng, chia cho 1,25, là giá.`, `The line through the two points is ${num(h.up[1], 2)} stock and ${num(h.up[0], 2)} bonds and pays exactly what the option pays. Its height at the vertical line, divided by 1.25, is the price.`),
      [[pi.every(p => p > 0), L('Mọi giá trạng thái dương, không có arbitrage', 'All state prices positive, no arbitrage'), L('Có arbitrage', 'There is an arbitrage')], [one, L(`Quyền chọn có đúng một giá: ${num(hi, 3)}`, `The option has exactly one price: ${num(hi, 3)}`), L(`Mọi giá giữa ${num(lo, 3)} và ${num(hi, 3)} đều được`, `Every price between ${num(lo, 3)} and ${num(hi, 3)} is possible`)]]];
  },
  plots: [[{ vi: 'Giá trạng thái khớp giá thị trường (tô nền: dương)', en: 'State prices that fit market prices (shaded: positive)' }, (s, F) => {
    const P = F({ x: [-0.25, 0.9], y: [-0.25, 1.1], sx: 0.25, sy: 0.5, xl: L('khi trả 2', 'pays 2'), yl: L('khi trả 8', 'pays 8') }), S = price(s), t = 1 / RF;
    if (s.k === 'complete') {
      P.poly([[0, 0], [t, 0], [0, t]]); const a = three(S, 0), b = three(S, 1), c = three(S, s.a);
      P.line('faint', -0.25, t + 0.25, t + 0.25, -0.25); P.line('dash', -0.25, (S - 4 / RF) / 4 - 0.125, 0.9, (S - 4 / RF) / 4 + 0.45); P.curve('main red', [[a[0], a[2]], [b[0], b[2]]]); P.dot('dot red', c[0], c[2], 5);
    } else {
      P.poly([[0, 0], [0.9, 0], [0.9, 1.1], [0, 1.1]]); P.line('faint', -0.25, t + 0.25, t + 0.25, -0.25); P.line('main', -0.25, (S + 0.5) / 8, 0.9, (S - 1.8) / 8);
      const [d, u] = two(S); P.dot(s.k ? 'dot red' : 'dot', d, u, 6); P.text('', 0.9, (S - 1.8) / 8, L('cổ phiếu', 'stock'), { anchor: 'end', dy: S > 3 ? 18 : -10, dx: -4 });
    }
    P.text('', ...(S > 4.4 ? [0.62, 0.18] : [0.1, 0.7]), L('trái phiếu', 'bond'), { dx: 6, dy: -2 });
  }], [{ vi: 'Số tiền trả theo giá cổ phiếu (vạch đứng: 1,25 × giá hôm nay)', en: 'Payoff against the stock price (vertical: 1.25 × price today)' }, (s, F) => {
    const S = price(s), f = RF * S, P = F({ x: [0, 10], y: [-2, 7], sx: 2, sy: 2, xl: L('giá mai', 'price') }), seg = (c, [a, b]) => P.line(c, 0.5, a + 0.5 * b, 9.8, a + 9.8 * b);
    P.line('dash', f, -2, f, 7);
    if (s.k === 'arbitrage') { P.line('main red', 0, f, 10, f - 10); for (const x of [2, 8]) P.dot('dot red', x, f - x, 6); P.text('', 3.2, f - 3.2, L('bán cổ phiếu, mua trái phiếu', 'short stock, buy bonds'), { dx: 8, dy: -4 }); return; }
    const h = hedges(s.k, S, s.K), at = ([a, b]) => a + b * f;
    P.curve('faint', range(0, 10, 100).map(x => [x, call(x, s.K)]));
    if (s.k) { seg('main red', h.up); seg('main red', h.lo); P.line('main red', f, at(h.lo), f, at(h.up)); } else { seg('main', h.up); P.dot('hole', f, at(h.up), 6); }
    for (const x of states(s.k)) P.dot('dot', x, call(x, s.K), 5);
  }]],
});
