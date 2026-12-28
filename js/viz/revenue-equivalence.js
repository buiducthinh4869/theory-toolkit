// Đấu giá giá thứ nhất và giá thứ hai. Mặc định: n người mua, giá trị đều trên [0,1]. Phá: CRRA; v_i = s_i + κt (hai người); đều trên [0,1] và [0,ω].
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['neutral', 'independent', 'symmetric'];
const cut = x => Math.min(1, Math.max(0, x)), T = range(0.0125, 0.9875, 39);
const simpson = (f, a, b, n = 40) => { if (b <= a) return 0; let t = f(a) + f(b); for (let i = 1; i < n; i++) t += f(a + (b - a) * i / n) * (i % 2 ? 4 : 2); return t * (b - a) / (3 * n); };
// Giá trả trong đấu giá thứ nhất
export const bidCRRA = (v, n, sig = 0) => { const m = (n - 1) / (1 - sig); return m * v / (m + 1); };
// v_i = s_i + κt: nghiệm của B' = (x − B)·r(x), r = 2/x trên [0,κ], 1/(x − κ/2) trên [κ,1], 2/(x − κ + 1) trên [1,1+κ]
export function bidAff(x, k) {
  const mid = y => y / 2 + k / 4 - k * k / (24 * (y - k / 2)); if (x <= k) return 2 * x / 3; if (x <= 1) return mid(x);
  const w = x - k + 1, one = k < 1 ? mid(1) : 2 / 3; return 2 * w / 3 + k - 1 + (one - 2 * (2 - k) / 3 - (k - 1)) * (2 - k) ** 2 / (w * w);
}
// Mật độ đồng thời của (v1, v2) tại y ≤ x, và giá trung bình của người đứng sau khi thắng với giá trị x
export const dens = (x, y, k) => Math.max(0, Math.min(y, k) - Math.max(0, x - 1)) / k;
export function second(x0, k) { const x = Math.min(x0, 1 + k - 1e-6), lo = Math.max(0, x - 1), c = Math.min(x, Math.max(lo, k)), I = f => simpson(f, lo, c) + simpson(f, c, x); return I(y => y * dens(x, y, k)) / I(y => dens(x, y, k)); }
// Đều [0,1] và [0,ω]: k1 = 1 − 1/ω² với người 1, −k1 với người 2
export const bidAsym = (v, w, i) => { const k = (i === 1 ? 1 : -1) * (1 - 1 / (w * w)); return Math.abs(k * v * v) < 1e-9 ? v / 2 : (1 - Math.sqrt(1 - k * v * v)) / (k * v); };
const inv = (b, w, i) => { const k = (i === 1 ? 1 : -1) * (1 - 1 / (w * w)); return 2 * b / (1 + k * b * b); };
export const pays = (s, v, i = 1) => s.k === 'independent' ? [bidAff(v, s.c), second(v, s.c)] : s.k === 'symmetric' ? [bidAsym(v, s.w, i), i === 1 || v <= 1 ? v / 2 : 0.5] : [bidCRRA(v, s.n, s.k ? s.r : 0), (s.n - 1) * v / s.n];
// Hàm phân phối của giá phải trả: [giá thứ nhất, giá thứ hai]
export function cdf(s, p) {
  const { n, c, w } = s;
  if (s.k === 'symmetric') return [p >= w / (1 + w) ? 1 : inv(p, w, 1) * inv(p, w, 2) / w, 1 - (1 - cut(p)) * (1 - p / w) * (p < 1)];
  if (s.k === 'independent') { let a = 0, b = 1 + c; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (bidAff(m, c) < p) a = m; else b = m; } const avg = f => T.reduce((t, x) => t + f(x), 0) / T.length; return [avg(t => cut(b - c * t) ** 2), 1 - avg(t => (1 - cut(p - c * t)) ** 2)]; }
  const q = cut(p); return [cut(p / bidCRRA(1, n, s.k ? s.r : 0)) ** n, n * q ** (n - 1) - (n - 1) * q ** n];
}
export const revenue = s => { const N = 600, d = 2 / N; let a = 0, b = 0; for (let i = 0; i < N; i++) { const [x, y] = cdf(s, (i + 0.5) * d); a += (1 - x) * d; b += (1 - y) * d; } return [a, b]; };
let memo = {}; const rev = s => { const key = [s.k, s.n, s.r, s.c, s.w].join(); if (memo.key !== key) memo = { key, v: revenue(s) }; return memo.v; };
export const top = s => (s.k === 'independent' ? 1 + s.c : 1);
export const mount = simple({
  labels: { neutral: { vi: 'Người mua trung lập với rủi ro', en: 'Risk-neutral buyers' }, independent: { vi: 'Giá trị độc lập', en: 'Independent values' }, symmetric: { vi: 'Người mua đối xứng', en: 'Symmetric buyers' } },
  init: { n: 2, u: 0.8, r: 0.5, c: 1, w: 2 },
  sliders: [['u', { vi: 'Giá trị v, theo phần trăm của mức cao nhất', en: 'Value v, as a percentage of the highest' }, s => L(`Giá trị v = ${num(s.u * top(s))}`, `Value v = ${num(s.u * top(s))}`), 0.1, 1, 0.05],
    ['n', { vi: 'Số người mua', en: 'Number of buyers' }, s => L(`${s.n} người mua`, `${s.n} buyers`), 2, 6, 1, s => s.k === 'independent' || s.k === 'symmetric'],
    ['r', { vi: 'Mức ngại rủi ro', en: 'Risk aversion' }, s => L(`Mức ngại rủi ro σ = ${num(s.r)}`, `Risk aversion σ = ${num(s.r)}`), 0.1, 0.9, 0.1, s => s.k !== 'neutral'],
    ['c', { vi: 'Trọng số của phần chung', en: 'Weight of the common part' }, s => L(`v = s + ${num(s.c)}·t`, `v = s + ${num(s.c)}·t`), 0.25, 1, 0.25, s => s.k !== 'independent'],
    ['w', { vi: 'Giá trị cao nhất của người 2', en: 'Highest value of buyer 2' }, s => L(`Người 2: đều trên [0; ${num(s.w)}]`, `Buyer 2: uniform on [0, ${num(s.w)}]`), 1.25, 3, 0.25, s => s.k !== 'symmetric']],
  say(s) {
    const v = s.u * top(s), [a, b] = pays(s, v), [x, y] = rev(s), same = Math.abs(x - y) < 1e-3, asym = s.k === 'symmetric', z = asym ? pays(s, v, 2)[0] : 0;
    return [L(`Khi thắng với giá trị ${num(v)}${asym ? ' (người 1)' : ''}: trả ${num(a, 3)} ở giá thứ nhất, trung bình ${num(b, 3)} ở giá thứ hai.${asym ? ` Người 2 có cùng giá trị trả ${num(z, 3)}.` : ''} Doanh thu kỳ vọng: ${num(x, 3)} và ${num(y, 3)}.`, `Winning with value ${num(v)}${asym ? ' (buyer 1)' : ''}: pays ${num(a, 3)} under first price, ${num(b, 3)} on average under second price.${asym ? ` Buyer 2 with the same value bids ${num(z, 3)}.` : ''} Expected revenue: ${num(x, 3)} and ${num(y, 3)}.`),
      s.k === 'neutral' ? L('Người ngại rủi ro trả thêm một chút để chắc thắng hơn. Ở đấu giá thứ hai, trả đúng giá trị vẫn là chiến lược trội, nên không có gì đổi. Đấu giá thứ nhất thu nhiều hơn.', 'Risk-averse buyers pay a little more to win more often. In the second-price auction bidding one\'s value is still dominant, so nothing changes. The first-price auction raises more.')
        : s.k === 'independent' ? L('Các giá trị có chung phần t. Ai có giá trị trên 1 biết t cao, nên đối thủ có lẽ cũng cao: ở giá thứ hai người đó trả nhiều hơn. Với giá trị dưới 1, hai đường trùng nhau.', 'Values share the part t. A buyer with a value above 1 knows that t is high, so the rival is probably high too, and pays more under second price. For values below 1 the two curves coincide.')
          : asym ? L('Người 1 yếu hơn nên trả sát giá trị hơn người 2. Có lúc người 1 thắng dù giá trị thấp hơn. Hai thể lệ không còn cùng phân bổ, nên không có gì buộc doanh thu bằng nhau.', 'Buyer 1 is weaker and bids closer to the value than buyer 2, so buyer 1 sometimes wins with the lower value. The two formats no longer share an allocation, and nothing forces revenues to be equal.')
            : L('Ở giá thứ nhất, người mua hạ giá xuống đúng bằng mức trung bình của người đứng sau. Hai thể lệ thu như nhau về trung bình, nhưng giá thứ hai dao động nhiều hơn.', 'Under first price, buyers lower their bids to exactly the average value of the runner-up. The two formats raise the same on average, but the second price varies more.'),
      [[same, L('Doanh thu kỳ vọng bằng nhau', 'Expected revenues are equal'), x > y ? L('Giá thứ nhất thu nhiều hơn', 'First price raises more') : L('Giá thứ hai thu nhiều hơn', 'Second price raises more')], [!s.k, L('Giá trị nào cũng trả trung bình như nhau', 'Every value pays the same on average'), L('Có những giá trị trả khác nhau giữa hai thể lệ', 'Some values pay different amounts in the two formats')], [!asym, L('Hàng luôn về người có giá trị cao nhất', 'The object always goes to the highest value'), L('Ở giá thứ nhất, người có giá trị thấp hơn có lúc thắng', 'Under first price the lower value sometimes wins')]]];
  },
  plots: [[{ vi: 'Người thắng trả trung bình (liền: giá thứ nhất, đứt: giá thứ hai)', en: 'Average payment of a winner (solid: first price, dashed: second)' }, (s, F) => {
    const aff = s.k === 'independent', asym = s.k === 'symmetric', X = aff ? 2.05 : asym ? 3.1 : 1.02, P = F({ x: [0, X], y: [0, aff ? 1.55 : 1], sx: X > 2 ? 1 : 0.5, sy: 0.5, xl: 'v' }), v = s.u * top(s), cls = s.k ? 'main red' : 'main';
    for (const i of asym ? [1, 2] : [1]) { const V = range(1e-3, asym ? (i === 1 ? 1 : s.w) : top(s), 120); P.curve(cls, V.map(x => [x, pays(s, x, i)[0]])); P.curve('dash', V.map(x => [x, pays(s, x, i)[1]])); const [a, b] = pays(s, v, i); P.dot('hole', v, b, 5); P.dot(s.k ? 'dot red' : 'dot', v, a, 5); }
    if (asym) { P.text('red', 1, pays(s, 1, 1)[0], L('người 1', 'buyer 1'), { dy: -8, anchor: 'middle' }); P.text('red', s.w, pays(s, s.w, 2)[0], L('người 2', 'buyer 2'), { dy: s.w < 1.7 ? 22 : -8, dx: s.w < 1.7 ? 6 : 0, anchor: s.w < 1.7 ? 'start' : 'middle' }); }
  }], [{ vi: 'Xác suất giá phải trả không quá p (vạch đứng: doanh thu kỳ vọng)', en: 'Probability that the price is at most p (vertical lines: expected revenue)' }, (s, F) => {
    const aff = s.k === 'independent', M = aff ? 2.05 : 1.02, P = F({ x: [0, M], y: [0, 1.05], sx: aff ? 1 : 0.5, sy: 0.5, xl: 'p' }), X = range(0, M, 160), C = X.map(p => cdf(s, p)), [a, b] = rev(s), same = Math.abs(a - b) < 1e-3;
    P.curve(s.k ? 'main red' : 'main', X.map((p, i) => [p, C[i][0]])); P.curve('dash', X.map((p, i) => [p, C[i][1]]));
    P.line('dash', b, 0, b, 1.05); if (!same) P.line('faint red', a, 0, a, 1.05); P.dot('hole', b, 0, 5); P.dot(s.k ? 'dot red' : 'dot', a, 0, same ? 3.5 : 5);
  }]],
});
