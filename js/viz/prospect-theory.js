// Trái: hàm trọng số, một xác suất 1/2 chia thành n phần. Phải: lợi ích của mua trừ không mua theo giá, với hai điểm tham chiếu.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['rank', 'reference'];
export const wt = (p, g) => (p <= 0 ? 0 : p >= 1 ? 1 : p ** g / (p ** g + (1 - p) ** g) ** (1 / g));
const A = 0.88, v = x => x ** A;
// Các giải dương [số tiền, xác suất], xếp giảm dần theo số tiền
export const ranked = (X, g) => { let c = 0, t = 0; for (const [x, p] of X) { t += (wt(c + p, g) - wt(c, g)) * v(x); c += p; } return t; };
export const separate = (X, g) => X.reduce((t, [x, p]) => t + wt(p, g) * v(x), 0);
export const split = n => Array.from({ length: n }, (_, i) => [100 - i, 0.5 / n]);
export const TH = 10;
const mu = (z, l) => (z >= 0 ? z : l * z);                                            // η = 1
export const util = (c, r, l) => c[0] + c[1] + mu(c[0] - r[0], l) + mu(c[1] - r[1], l);
// Mua trừ không mua. has: điểm tham chiếu là đang có hàng (hoặc đã định mua)
export const gain = (P, l, has) => { const r = has ? [TH, -P] : [0, 0]; return util([TH, -P], r, l) - util([0, 0], r, l); };
export const cut = (l, has) => { let a = 0, b = 60; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (gain(c, l, has) > 0) a = c; else b = c; } return a; };

export const mount = simple({
  labels: { rank: { vi: 'Trọng số theo hạng', en: 'Weights by rank' }, reference: { vi: 'Tham chiếu là thứ đang có', en: 'Reference is what one holds' } },
  init: { n: 4, g: 0.61, l: 2.25, P: 10 }, broken: { rank: {}, reference: {} },
  sliders: [['n', { vi: 'Số phần', en: 'Number of parts' }, s => L(`Chia thành ${s.n} phần`, `Split into ${s.n}`), 1, 8, 1], ['g', { vi: 'Độ cong của trọng số', en: 'Curvature of weights' }, s => `γ = ${num(s.g, 2)}`, 0.4, 1, 0.01],
    ['l', { vi: 'Hệ số ngại mất mát', en: 'Loss aversion' }, s => `λ = ${num(s.l, 2)}`, 1.25, 3, 0.05], ['P', { vi: 'Giá', en: 'Price' }, s => L(`Giá ${num(s.P, 1)}`, `Price ${num(s.P, 1)}`), 0, 22, 0.5]],
  say(s) {
    const Y = split(s.n), f = s.k === 'rank' ? separate : ranked, x = f([[100, 0.5]], s.g), y = f(Y, s.g), a = cut(s.l, false), b = cut(s.l, true), buy = gain(s.P, s.l, true) >= 0, not = gain(s.P, s.l, false) <= 0;
    const lo = num(a, 1), hi = num(b, 1);
    return [L(`X: 100 với xác suất ½, giá trị ${num(x, 1)}. Y: cùng cơ hội chia thành ${s.n} giải từ 100 xuống ${101 - s.n}, giá trị ${num(y, 1)}. Món hàng đáng 10: hai ngưỡng giá ${lo} và ${hi}.`, `X: 100 with probability ½, value ${num(x, 1)}. Y: the same chance split into ${s.n} prizes from 100 down to ${101 - s.n}, value ${num(y, 1)}. A good worth 10: price cutoffs ${lo} and ${hi}.`),
      s.k === 'rank' ? L(`Mỗi phần được tính riêng: ${s.n} phần cộng lại nặng ${num(s.n * wt(0.5 / s.n, s.g), 2)}, so với w(½) = ${num(wt(0.5, s.g), 2)}.`, `Each part is weighted on its own: the ${s.n} parts together weigh ${num(s.n * wt(0.5 / s.n, s.g), 2)}, against w(½) = ${num(wt(0.5, s.g), 2)}.`)
        : s.k === 'reference' ? (buy && not ? L('Ai đã định mua thì mua, vì bỏ lỡ là mất hàng. Ai không định mua thì không mua, vì trả tiền là mất tiền. Cả hai kế hoạch tự xác nhận.', 'Whoever planned to buy buys, because giving up the good is a loss. Whoever did not plan to does not, because paying is a loss. Both plans confirm themselves.') : L('Ở giá này chỉ một kế hoạch tự xác nhận. Kéo giá vào giữa hai ngưỡng để thấy cả hai.', 'At this price only one plan confirms itself. Move the price between the cutoffs to see both.'))
          : L(`Trọng số của các phần là hiệu của w tại các chấm liền nhau, nên cộng lại đúng bằng w(½). Người chưa có hàng mua khi giá dưới ${lo}; người đang có hàng chỉ bán khi giá trên ${hi}.`, `The weights of the parts are differences of w at successive dots, so they add up to w(½). A non-owner buys below ${lo}; an owner sells only above ${hi}.`),
      [[y <= x + 1e-9, L('X tốt hơn ở mọi khả năng và không bị xếp dưới Y', 'X is better in every respect and is not ranked below Y'), L('Y kém hơn mà được xếp trên X', 'Y is worse but is ranked above X')],
        [s.k !== 'reference', L('Giá và thứ đang có quyết định lựa chọn', 'The price and what one holds decide the choice'), L(`Từ ${lo} đến ${hi}: kỳ vọng mới quyết định`, `From ${lo} to ${hi}: expectations decide`)]]];
  },
  plots: [[{ vi: 'Trọng số của xác suất', en: 'Weight of a probability' }, (s, F) => {
    const P = F({ x: [0, 1], y: [0, 1.5], sx: 0.25, sy: 0.5, xl: 'p' }), h = s.n * wt(0.5 / s.n, s.g), bad = s.k === 'rank';
    P.line('dash', 0, 0, 1, 1); P.curve('main', range(0, 1, 300).map(p => [p, wt(p, s.g)]));
    if (bad) { P.line('main red', 0, 0, 0.5, h); P.line('dash', 0.5, 0, 0.5, h); P.dot('dot red', 0.5, h, 5); P.dot('hole', 0.5 / s.n, wt(0.5 / s.n, s.g), 5); P.text('red', 0.5, h, L('tổng tính riêng', 'separate total'), { dx: 10, dy: 5 }); } else for (let i = 1; i < s.n; i++) P.dot('hole', 0.5 * i / s.n, wt(0.5 * i / s.n, s.g), 4);
    P.dot('dot', 0.5, wt(0.5, s.g), 5);
  }], [{ vi: 'Có hàng trừ không có hàng, theo giá', en: 'Having the good minus not having it, by price' }, (s, F) => {
    const P = F({ x: [0, 22], y: [-30, 40], sx: 5, sy: 10, xl: L('giá', 'price') }), ref = s.k === 'reference', a = cut(s.l, false), b = cut(s.l, true), X = [0, 22];
    if (ref) P.poly([[a, -30], [b, -30], [b, 40], [a, 40]]);
    P.curve('faint', X.map(p => [p, gain(p, s.l, true)])); P.curve('main', X.map(p => [p, gain(p, s.l, false)]));
    if (ref) P.line('main red', a, 0, Math.min(b, 22), 0);
    P.dot('hole', s.P, gain(s.P, s.l, true), 5); P.dot(ref ? 'dot red' : 'dot', s.P, gain(s.P, s.l, false), 5);
    P.text('', 21.5, 37, ref ? L('nét mảnh: đã định mua', 'thin: planned to buy') : L('nét mảnh: đang có hàng', 'thin: owner'), { anchor: 'end' }); P.text('', 0.4, -27, ref ? L('nét đậm: không định mua', 'thick: did not plan to') : L('nét đậm: chưa có hàng', 'thick: non-owner'));
  }]],
});
