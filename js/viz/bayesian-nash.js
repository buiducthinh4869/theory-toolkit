// Hai người cân nhắc cược vào tài sản trả ω ∈ {0, 1} với giá p. Mỗi người thấy riêng x = ω + nhiễu và nói có hoặc không; cược khi cả hai nói có.
// Vòng 0: ai cũng nhận lời. Vòng n: phản ứng tốt nhất trước vòng n − 1. Phá prior: người mua tin 1/2 + d, người bán tin 1/2 − d. Phá crossing: nhiễu Cauchy.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['prior', 'crossing'];
// Hàm phân phối chuẩn, sai số tương đối dưới 2e-7 cả ở đuôi (khai triển Chebyshev của erfc)
const erfc = x => { const z = Math.abs(x), t = 1 / (1 + z / 2), c = [1.00002368, 0.37409196, 0.09678418, -0.18628806, 0.27886807, -1.13520398, 1.48851587, -0.82215223, 0.17087277], r = t * Math.exp(-z * z - 1.26551223 + c.reduceRight((s, a) => t * (a + s), 0)); return x >= 0 ? r : 2 - r; };
export const Phi = z => erfc(-z / Math.SQRT2) / 2;
const cdf = (k, s) => (k === 'crossing' ? x => (x === Infinity ? 1 : x === -Infinity ? 0 : 0.5 + Math.atan(x) / Math.PI) : x => Phi(x / s));
export const price = k => (k === 'crossing' ? 0.6 : 0.5);
const prior = (k, d) => (k === 'prior' ? [0.5 + d, 0.5 - d] : [0.5, 0.5]);          // niềm tin ban đầu rằng ω = 1 của [người mua, người bán]
// Tỷ số hợp lý f(x | ω = 1) / f(x | ω = 0)
export const ratio = (k, s, x) => (k === 'crossing' ? (1 + x * x) / (1 + (x - 1) ** 2) : Math.exp((x - 0.5) / (s * s)));
// Các khoảng tín hiệu có tỷ số hợp lý ≥ c (up) hoặc ≤ c
export function where(k, s, c, up) {
  const I = Infinity, half = t => [up ? [t, I] : [-I, t]];
  if (k !== 'crossing') return half(0.5 + s * s * Math.log(c));
  if (Math.abs(c - 1) < 1e-12) return half(0.5);
  const D = -c * c + 3 * c - 1; if (D < 0) return (c < 1) === up ? [[-I, I]] : [];
  const [a, b] = [-1, 1].map(e => (c + e * Math.sqrt(D)) / (c - 1)).sort((x, y) => x - y);
  return (c > 1) === up ? [[a, b]] : [[-I, a], [b, I]];
}
// Xác suất của một tập tín hiệu khi ω = w. Ở nửa phải dùng đuôi đối xứng để không mất chữ số.
const mass = (k, s, set, w) => { const F = cdf(k, s); return set.reduce((t, [a, b]) => t + (a - w > 0 ? F(w - a) - F(w - b) : F(b - w) - F(a - w)), 0); };
// Vòng 1..N: tập nhận lời của người mua và người bán, xác suất cược (ω cân bằng 1/2), lãi kỳ vọng mỗi bên khi cược theo niềm tin của mình
export function rounds(k, s, d, N) {
  const p = price(k), P = p / (1 - p), [m1, m2] = prior(k, d), out = [{ buy: [[-Infinity, Infinity]], sell: [[-Infinity, Infinity]], seen: 1, trade: 1, gain: [m1 - p, p - m2] }];
  let R1 = 1, R2 = 1;
  for (let n = 1; n <= N; n++) {
    const last = out[n - 1]; if (!last.trade) { out.push(last); continue; }
    const buy = where(k, s, P * (1 - m1) / m1 / R2, true), sell = where(k, s, P * (1 - m2) / m2 / R1, false), [b0, b1, s0, s1] = [mass(k, s, buy, 0), mass(k, s, buy, 1), mass(k, s, sell, 0), mass(k, s, sell, 1)];
    const both = m => m * b1 * s1 + (1 - m) * b0 * s0, one = m => m * b1 * s1 / both(m), trade = both(0.5);
    out.push({ buy, sell, seen: R2, trade, gain: trade ? [one(m1) - p, p - one(m2)] : [0, 0] }); R1 = b1 / b0; R2 = s1 / s0;
  }
  return out;
}
// Hậu nghiệm của người mua khi thấy x và biết người bán thuộc tập nhận lời có tỷ số hợp lý R
export const belief = (k, s, d, x, R) => { const m = prior(k, d)[0], o = m / (1 - m) * ratio(k, s, x) * R; return o / (1 + o); };
export const isThreshold = set => !set.length || (set.length === 1 && set[0][1] === Infinity);
const memo = {}, all = (k, s, d) => (memo[[k, s, d]] ??= rounds(k, s, d, 300));

// Có cân bằng cược hay không. Khi bất đồng nhỏ, tín hiệu rõ, xác suất chỉ cỡ 1e-12 nhưng vẫn dương; khi xác suất ban đầu chung, giới hạn là 0 (sau 300 vòng dưới 1e-200)
export const bets = v => v > 1e-100;
const few = v => (v < 0.0005 ? L('dưới 0,001', 'below 0.001') : num(v, 3));
const words = (set, v) => !set.length ? L('không bao giờ', 'never') : set.map(([a, b]) => a === -Infinity && b === Infinity ? L('luôn luôn', 'always') : a === -Infinity ? `${v} ≤ ${num(b, 2)}` : b === Infinity ? `${v} ≥ ${num(a, 2)}` : `${num(a, 2)} ≤ ${v} ≤ ${num(b, 2)}`).join(L(' hoặc ', ' or '));
export const mount = simple({
  labels: { prior: { vi: 'Xác suất ban đầu chung', en: 'Common prior' }, crossing: { vi: 'Single crossing', en: 'Single crossing' } },
  init: { n: 2, s: 1, d: 0 }, broken: { prior: { d: 0.2, n: 4 }, crossing: { n: 1 } },
  sliders: [['n', { vi: 'Vòng suy luận', en: 'Round of reasoning' }, s => L(`Vòng suy luận ${s.n}`, `Round of reasoning ${s.n}`), 1, 6, 1],
    ['s', { vi: 'Độ lệch chuẩn của nhiễu', en: 'Standard deviation of the noise' }, s => L(`Độ lệch chuẩn của nhiễu ${num(s.s, 1)}`, `Noise standard deviation ${num(s.s, 1)}`), 0.5, 2, 0.1, s => s.k],
    ['d', { vi: 'Bất đồng ban đầu', en: 'Initial disagreement' }, s => L(`Người mua tin ${num(0.5 + s.d, 2)}, người bán tin ${num(0.5 - s.d, 2)}`, `Buyer believes ${num(0.5 + s.d, 2)}, seller ${num(0.5 - s.d, 2)}`), 0.1, 0.3, 0.05, s => s.k !== 'prior']],
  say(s) {
    const A = all(s.k, s.s, s.d), r = A[s.n], end = A.at(-1).trade, thr = A.every(x => isThreshold(x.buy)), sum = Math.max(...A.map(x => Math.abs(x.gain[0] + x.gain[1])));
    return [L(`Tài sản trả ω bằng 0 hoặc 1, giá ${num(price(s.k), 1)}. Người mua nhận lời: ${words(r.buy, 'x₁')}. Người bán nhận lời: ${words(r.sell, 'x₂')}. Xác suất cả hai nhận lời: ${num(r.trade, 3)}.`, `The asset pays ω, either 0 or 1, and costs ${num(price(s.k), 1)}. The buyer accepts: ${words(r.buy, 'x₁')}. The seller accepts: ${words(r.sell, 'x₂')}. Probability that both accept: ${num(r.trade, 3)}.`),
      s.k === 'crossing' ? L('Nhiễu Cauchy có đuôi rất dày: số đo quá cao gần như chỉ phản ánh nhiễu, nên xác suất tăng rồi lại giảm. ', 'Cauchy noise has very thick tails: a very high reading is almost pure noise, so the probability rises and then falls. ') + (r.buy.length ? L('Người mua nhận lời ở khoảng giữa và từ chối số đo rất cao.', 'The buyer accepts in the middle and rejects very high readings.') : L('Ở vòng này, tin xấu từ việc người bán nhận lời đủ để người mua từ chối mọi số đo.', 'In this round the bad news in the seller’s acceptance is enough for the buyer to reject every reading.'))
        : s.k === 'prior' ? L(`Việc bên kia nhận lời vẫn là tin xấu, nhưng không đủ xóa bất đồng ban đầu. Các ngưỡng dừng lại và vụ cược còn sống với xác suất ${few(end)}.`, `The other side's acceptance is still bad news, but not enough to remove the initial disagreement. The thresholds settle and the bet survives with probability ${few(end)}.`)
          : L('Vòng 1 coi bên kia luôn nhận lời. Từ vòng 2, người mua hiểu rằng người bán chỉ nhận lời khi có tin xấu, nên niềm tin dời từ nét mảnh xuống nét đậm và ngưỡng tăng lên. Người bán cũng vậy. Cứ thế, vụ cược biến mất.', 'Round 1 treats the other side as always accepting. From round 2 on, the buyer understands that the seller accepts only with bad news, so the belief moves from the thin curve down to the bold one and the threshold rises. The seller reasons in the same way. Step by step the bet disappears.'),
      [[thr, L('Phản ứng tốt nhất của người mua là một ngưỡng', 'The best reply of the buyer is a threshold'), L('Phản ứng tốt nhất của người mua không phải một ngưỡng', 'The best reply of the buyer is not a threshold')],
        [!bets(end), L('Không có cân bằng nào mà hai người cược với nhau', 'There is no equilibrium in which the two bet'), L('Có cân bằng mà hai người cược với xác suất dương', 'There is an equilibrium in which they bet with positive probability')],
        [sum < 1e-6, L('Lãi kỳ vọng của hai bên cộng lại bằng 0', 'The expected gains of the two sides add up to 0'), L(`Khi cược, mỗi bên kỳ vọng lãi ${num(r.gain[0], 2)} theo niềm tin của mình`, `When they bet, each side expects to gain ${num(r.gain[0], 2)} by its own belief`)]]];
  },
  plots: [[{ vi: 'Niềm tin của người mua vào ω = 1 (tô nền: nhận lời)', en: 'The buyer’s belief in ω = 1 (shaded: accepts)' }, (s, F) => {
    const r = all(s.k, s.s, s.d)[s.n], p = price(s.k), P = F({ x: [-3, 7], y: [0, 1.04], sx: 2, sy: 0.2, xl: L('tín hiệu x₁', 'signal x₁') }), q = R => x => [x, belief(s.k, s.s, s.d, x, R)], X = range(-3, 7, 300), f = q(r.seen);
    for (const [a, b] of r.buy) { const u = Math.max(a, -3), v = Math.min(b, 7); if (v > u) P.poly([[u, p], ...range(u, v, 100).map(f), [v, p]]); }
    P.line('dash', -3, p, 7, p); if (s.n > 1) P.curve('faint', X.map(q(1))); P.curve(s.k === 'crossing' ? 'main red' : 'main', X.map(f));
    for (const [a, b] of r.buy) for (const t of [a, b]) if (Math.abs(t) < 7) P.dot('dot', t, p, 5);
    P.text('', -2.9, p, L(`giá ${num(p, 1)}`, `price ${num(p, 1)}`), { dy: -7 });
  }], [{ vi: 'Xác suất cả hai nhận lời, theo vòng', en: 'Probability that both accept, by round' }, (s, F) => {
    const A = all(s.k, s.s, s.d), P = F({ x: [0, 10.4], y: [0, 1.04], sx: 2, sy: 0.2, xl: L('vòng', 'round') }), bet = bets(A.at(-1).trade);
    if (bet) P.line('dash', 0, A.at(-1).trade, 10.4, A.at(-1).trade);
    P.curve(bet ? 'main red' : 'main', range(0, 10, 10).map(n => [n, A[n].trade])); for (let n = 0; n <= 10; n++) P.dot(n === s.n ? (bet ? 'dot red' : 'dot') : 'hole', n, A[n].trade, n === s.n ? 6 : 3.5);
    if (bet) P.text('', 10.2, A.at(-1).trade, L(`cân bằng ${few(A.at(-1).trade)}`, `equilibrium ${few(A.at(-1).trade)}`), { anchor: 'end', dy: A.at(-1).trade < 0.1 ? -10 : 18 });
  }]],
});
