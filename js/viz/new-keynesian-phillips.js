// Giá Calvo, lợi ích log, φ = 1, ε = 6, β = 0,99. Lạm phát 1% mỗi quý, ngày 0 báo trước sẽ giảm đều về 0 trong T quý.
// Nghiệm chính xác: từ đường lạm phát suy ra giá đặt lại, rồi điều kiện bậc nhất cho chi phí biên, rồi chênh lệch sản lượng. Không tuyến tính hóa.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['sticky', 'forward'];
export const beta = 0.99, eps = 6, phi = 1, PI0 = 0.01, H = 20;
export const slope = th => { const lam = (1 - th) * (1 - beta * th) / th; return { lam, kap: lam * (1 + phi) }; };
// Lạm phát (log) ở quý t
export const plan = (T, t) => t < 0 ? PI0 : PI0 * Math.max(0, 1 - t / T);
// Giá đặt lại chia mức giá, và phân tán giá, khi lạm phát gộp là G
export const reset = (th, G) => ((1 - th * G ** (eps - 1)) / (1 - th)) ** (1 / (1 - eps));
export const spread = (th, G, d) => th * G ** eps * d + (1 - th) * reset(th, G) ** -eps;
export const spread0 = (th, G) => (1 - th) * reset(th, G) ** -eps / (1 - th * G ** eps);
const root = (f, a, b) => { for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (f(c) > 0) b = c; else a = c; } return (a + b) / 2; };
// Chi phí biên thực (nhân M) khi hãng ngoại suy: lạm phát mãi bằng G0, chi phí biên giữ như hôm nay
const naive = (th, G, G0) => reset(th, G) * G * (1 - beta * th * G0 ** eps) / (G0 * (1 - beta * th * G0 ** (eps - 1)));
// Mỗi phần tử: t, lạm phát, chênh lệch sản lượng chính xác x, xấp xỉ bậc nhất lin, và zero = lạm phát khi x = 0. base: x nếu giữ nguyên lạm phát
export function solve(k, th, T) {
  const ts = range(-4, H, H + 4), G = t => Math.exp(plan(T, t)), G0 = Math.exp(PI0), gap = (mc, d) => (Math.log(mc) - phi * Math.log(d)) / (1 + phi);
  if (k === 'sticky') return { base: 0, rows: ts.map(t => ({ t, pi: plan(T, t), x: 0, lin: 0, zero: plan(T, t) })) };
  const bt = beta * th, F0 = 1 / (1 - bt * G0 ** (eps - 1)), D0 = spread0(th, G0), base = gap(reset(th, G0) * F0 * (1 - bt * G0 ** eps), D0), { kap } = slope(th);
  const F = [], K = []; F[H + 1] = K[H + 1] = 1 / (1 - bt);
  for (let t = H; t >= 0; t--) { F[t] = 1 + bt * G(t + 1) ** (eps - 1) * F[t + 1]; K[t] = reset(th, G(t)) * F[t]; }
  let d = D0; const lim = -Math.log(th) / (eps - 1);
  const rows = ts.map(t => {
    if (t < 0) return { t, pi: PI0, x: base, lin: (1 - beta) * PI0 / kap, zero: null };
    const old = d, g = G(t), gp = G(t - 1); d = spread(th, g, old);
    const mc = k === 'forward' ? naive(th, g, gp) : K[t] - bt * G(t + 1) ** eps * K[t + 1];
    const need = h => (k === 'forward' ? naive(th, h, gp) : reset(th, h) * F[t] - bt * G(t + 1) ** eps * K[t + 1]) - spread(th, h, old) ** phi;
    return { t, pi: plan(T, t), x: gap(mc, d), zero: root(q => need(Math.exp(q)), -0.05, lim * 0.999),
      lin: k === 'forward' ? (plan(T, t) - (1 - th) / (1 - bt) * plan(T, t - 1)) / ((1 - th) * (1 + phi)) : (plan(T, t) - beta * plan(T, t + 1)) / kap };
  });
  return { base, rows };
}
// Chênh lệch sản lượng trung bình từ quý 0 tới quý T
export const average = (r, T) => r.rows.filter(q => q.t >= 0 && q.t <= T).reduce((s, q) => s + q.x, 0) / (T + 1);
export const mount = simple({
  labels: { sticky: { vi: 'Giá dính', en: 'Sticky prices' }, forward: { vi: 'Hãng nhìn về phía trước', en: 'Forward-looking firms' } },
  init: { th: 0.75, T: 4 }, broken: { sticky: {}, forward: {} },
  sliders: [['th', { vi: 'Phần hãng không đổi được giá', en: 'Share of firms that cannot reset' }, s => L(`Không đổi được giá mỗi quý: θₚ = ${num(s.th, 2)}`, `Cannot reset in a quarter: θₚ = ${num(s.th, 2)}`), 0.4, 0.85, 0.05, s => s.k === 'sticky'],
    ['T', { vi: 'Số quý để lạm phát về 0', en: 'Quarters until inflation is zero' }, s => L(`Lạm phát về 0 sau ${s.T} quý`, `Zero after ${s.T} quarters`), 1, 12, 1]],
  say(s) {
    const r = solve(s.k, s.th, s.T), at0 = r.rows.find(q => q.t === 0), at1 = r.rows.find(q => q.t === 1), { lam, kap } = slope(s.th);
    return [s.k === 'sticky' ? L('Mọi hãng đổi giá mỗi quý. Chênh lệch sản lượng: 0% ở mọi quý.', 'Every firm resets every quarter. Output gap: 0% in every quarter.')
      : L(`λ = ${num(lam, 3)}, κ = ${num(kap, 3)}. Chênh lệch sản lượng: ${num(100 * at0.x, 2)}% ở quý 0, ${num(100 * at1.x, 2)}% ở quý 1; nếu giữ nguyên lạm phát: ${num(100 * r.base, 2)}%.`, `λ = ${num(lam, 3)}, κ = ${num(kap, 3)}. Output gap: ${num(100 * at0.x, 2)}% in quarter 0, ${num(100 * at1.x, 2)}% in quarter 1; with inflation kept as it was: ${num(100 * r.base, 2)}%.`),
    s.k === 'sticky' ? L('Giá đi theo kế hoạch ngay, nên lạm phát nào cũng đi với mức sản lượng tự nhiên. Tiền không tác động tới sản lượng.', 'Prices follow the plan at once, so any inflation goes with natural output. Money does not move output.')
      : s.k === 'forward' ? L('Hãng cho rằng lạm phát sẽ mãi như quý trước, nên đặt giá cao. Nếu sản lượng ở mức tự nhiên, lạm phát cao hơn kế hoạch (nét mảnh bên trái). Muốn đạt kế hoạch phải hạ cầu.', 'Firms think that inflation will stay as in the last quarter, so they set high prices. At natural output, inflation would exceed the plan (thin line on the left). Meeting the plan takes lower demand.')
        : L('Hãng biết lạm phát sắp giảm nên đặt giá thấp hơn ngay từ bây giờ. Trong lúc giảm, nếu sản lượng ở mức tự nhiên thì lạm phát thấp hơn kế hoạch (nét mảnh bên trái). Muốn đúng kế hoạch, cầu phải cao hơn.', 'Firms know that inflation is about to fall, so they set lower prices already now. On the way down, natural output would put inflation below the plan (thin line on the left). Meeting the plan takes higher demand.'),
    [[s.k !== 'sticky', L('Đường Phillips có độ dốc hữu hạn: đổi lạm phát so với kỳ vọng thì sản lượng đổi', 'The Phillips curve has a finite slope: moving inflation relative to expectations moves output'), L('Đường Phillips thẳng đứng: sản lượng không đổi dù lạm phát ra sao', 'The Phillips curve is vertical: output stays put whatever inflation does')],
      [average(r, s.T) > 1e-6, L('Giảm lạm phát báo trước và được tin: sản lượng trung bình trên mức tự nhiên', 'Announced and believed disinflation: average output is above its natural level'), s.k === 'sticky' ? L('Giảm lạm phát báo trước không làm sản lượng vượt mức tự nhiên', 'Announced disinflation does not raise output above its natural level') : L('Cùng kế hoạch đó đưa sản lượng trung bình xuống dưới mức tự nhiên', 'The same plan takes average output below its natural level')]]];
  },
  plots: [[{ vi: 'Lạm phát mỗi quý, % (liền: kế hoạch; mảnh: nếu chênh lệch sản lượng bằng 0)', en: 'Inflation per quarter, % (solid: plan; thin: if the output gap were zero)' }, (s, F) => {
    const r = solve(s.k, s.th, s.T).rows, lo = Math.min(-0.2, ...r.map(q => 100 * (q.zero ?? 0) - 0.1)), P = F({ x: [-4, H], y: [lo, 1.6], sx: 4, sy: 0.5, xl: L('quý', 'quarter') });
    P.line('dash', 0, lo, 0, 1.6); P.curve('main', r.map(q => [q.t, 100 * q.pi])); const z = r.filter(q => q.t >= 0); P.curve('faint', z.map(q => [q.t, 100 * q.zero])); P.text('', 0.4, 1.5, L('ngày công bố', 'announcement'));
  }], [{ vi: 'Chênh lệch sản lượng, % (liền: chính xác; mảnh: xấp xỉ bậc nhất; đứt: giữ nguyên lạm phát)', en: 'Output gap, % (solid: exact; thin: first-order; dashed: unchanged inflation)' }, (s, F) => {
    const q = solve(s.k, s.th, s.T), v = q.rows.flatMap(r => [100 * r.x, 100 * r.lin]), top = Math.max(1, ...v) * 1.15, lo = Math.min(-1, ...v) * 1.15, st = [0.5, 1, 2, 5, 10].find(u => (top - lo) / u <= 7) ?? 20, P = F({ x: [-4, H], y: [lo, top], sx: 4, sy: st, xl: L('quý', 'quarter') });
    P.curve('faint', q.rows.map(r => [r.t, 100 * r.lin])); P.line('dash', -4, 100 * q.base, H, 100 * q.base); P.curve(s.k ? 'main red' : 'main', q.rows.map(r => [r.t, 100 * r.x]));
  }]],
});
