// y = A·k^a, vốn tính theo người, k(0) = 1, n = 0. Mặc định a = 1. linear: a < 1. external: từng hãng thấy a < 1, cả nền kinh tế có số mũ 1.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['linear', 'external'];
export const A = 0.12, DEL = 0.05, RHO = 0.02, SIG = 2;
export const growth = (r, tau = 0) => ((1 - tau) * r - RHO) / SIG;
// Lợi suất ròng trước thuế mà chủ vốn nhận, và lợi suất ròng của cả nền kinh tế
export const priv = (k, x, a) => (k === 'linear' ? a * A * x ** (a - 1) : k === 'external' ? a * A : A) - DEL;
export const social = (k, x, a) => (k === 'linear' ? a * A * x ** (a - 1) : A) - DEL;
export const kstar = (a, tau) => (a * A / (DEL + RHO / (1 - tau))) ** (1 / (1 - a));
const memo = new Map();
// Đường yên ngựa của Ramsey có thuế (hoàn lại trọn gói): z = c/k theo q = ln k, đi từ trạng thái dừng về q = 0
export function saddle(a, tau) {
  const key = `${a.toFixed(4)}|${tau.toFixed(4)}`; if (memo.has(key)) return memo.get(key);
  const qs = Math.log(kstar(a, tau)), R = q => A * Math.exp((a - 1) * q), zs = R(qs) - DEL;
  const kd = (q, z) => R(q) - DEL - z, slope = (q, z) => z * (((1 - tau) * (a * R(q) - DEL) - RHO) / SIG - kd(q, z)) / kd(q, z);
  // Độ dốc tại trạng thái dừng: s(B − s) = zs(E − B + s), B = dR/dq, E = (1−τ)aB/σ
  const B = (a - 1) * R(qs), E = (1 - tau) * a * B / SIG, b = zs - B, s0 = (-b + Math.sqrt(b * b - 4 * zs * (E - B))) / 2;
  // Lưới dày dần về trạng thái dừng: q = qs(1 − e^v), v từ ln 0,001 đến 0, để bước lặp ổn định
  const n = 300, h = Math.log(1000) / n, Q = v => qs * (1 - Math.exp(v)), D = (v, z) => -qs * Math.exp(v) * slope(Q(v), z);
  let v = -Math.log(1000), z = zs + s0 * (Q(v) - qs); const pts = [[qs, zs], [Q(v), z]];
  for (let i = 0; i < n; i++) { const p1 = D(v, z), p2 = D(v + h / 2, z + h / 2 * p1), p3 = D(v + h / 2, z + h / 2 * p2), p4 = D(v + h, z + h * p3); z += h / 6 * (p1 + 2 * p2 + 2 * p3 + p4); v += h; pts.push([Q(v), z]); }
  const zAt = q => { let lo = 0, hi = n + 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if ((pts[m][0] - q) * (qs > 0 ? 1 : -1) >= 0) lo = m; else hi = m; } const [q0, z0] = pts[lo], [q1, z1] = pts[hi]; return z0 + (z1 - z0) * (q - q0) / (q1 - q0); };
  const out = { qs, zAt, g: v => kd(v, zAt(v)) }; memo.set(key, out); return out;
}
// ln sản lượng đầu người so với năm 0, và tốc độ tăng của nó, ở các năm 0, 1, ..., T
export function path(k, a, tau, T = 100, planner = false) {
  if (k !== 'linear') { const g = growth(planner ? social(k, 1, a) : priv(k, 1, a), tau); return range(0, T, T).map(t => [t, g * t, g]); }
  const s = saddle(a, tau), out = []; let q = 0; const f = v => s.g(v);
  for (let t = 0; t <= T; t++) { out.push([t, a * q, a * f(q)]); for (let i = 0; i < 4; i++) { const h = 0.25, p1 = f(q), p2 = f(q + h / 2 * p1), p3 = f(q + h / 2 * p2), p4 = f(q + h * p3); q += h / 6 * (p1 + 2 * p2 + 2 * p3 + p4); } }
  return out;
}
const pc = (v, d = 2) => `${num(100 * v, d)}%`;
export const mount = simple({
  labels: { linear: { vi: 'Lợi suất không giảm theo vốn', en: 'Constant returns to capital' }, external: { vi: 'Không có ngoại ứng', en: 'No externality' } },
  init: { tau: 0.25, a: 0.8 },
  sliders: [['tau', { vi: 'Thuế thu nhập từ vốn', en: 'Tax on capital income' }, s => L(`Thuế τ = ${num(100 * s.tau, 0)}%`, `Tax τ = ${num(100 * s.tau, 0)}%`), 0, 0.5, 0.05],
    ['a', { vi: 'Số mũ của vốn mà từng hãng thấy', en: 'Capital exponent seen by a firm' }, s => L(`Số mũ của vốn a = ${num(s.a, 2)}`, `Capital exponent a = ${num(s.a, 2)}`), 0.6, 0.9, 0.05, s => !s.k]],
  say(s) {
    const p = path(s.k, s.a, s.tau), g0 = p[0][2], g1 = p[100][2], lin = s.k === 'linear', ext = s.k === 'external', go = growth(social(s.k, 1, s.a)), gn = growth(priv(s.k, 1, s.a));
    return [L(`Tốc độ tăng của sản lượng đầu người: năm 0 là ${pc(g0)}, năm 100 là ${pc(g1)}.`, `Growth of output per person: ${pc(g0)} in year 0, ${pc(g1)} in year 100.`),
      lin ? L(`Lợi suất giảm theo vốn. Vốn dừng ở nơi lợi suất sau thuế bằng ρ = 2%: ${num(kstar(s.a, s.tau), 2)} lần mức ban đầu; không có thuế thì ${num(kstar(s.a, 0), 2)} lần. Thuế đổi mức, không đổi tốc độ dài hạn.`, `The return falls with capital. Capital settles where the return after tax equals ρ = 2%: at ${num(kstar(s.a, s.tau), 2)} times its initial level, against ${num(kstar(s.a, 0), 2)} times without the tax. The tax changes the level, not the long-run rate.`)
        : ext ? L(`Hãng chỉ thấy ${pc(priv('external', 1, s.a), 1)} trong lợi suất 7% của cả nền kinh tế. Không có thuế, cân bằng tăng ${pc(gn)} một năm, tối ưu là ${pc(go)}.`, `A firm sees only ${pc(priv('external', 1, s.a), 1)} of the economy's return of 7%. Without the tax the equilibrium grows at ${pc(gn)} a year, the optimum at ${pc(go)}.`)
          : L('Lợi suất không phụ thuộc lượng vốn, nên khoảng cách tới ρ không bao giờ khép lại và tốc độ tăng không đổi. Thuế thu hẹp khoảng cách đó mãi mãi.', 'The return does not depend on the amount of capital, so the gap to ρ never closes and growth is constant. The tax narrows that gap for ever.'),
      [[!lin, L('Tốc độ tăng như nhau ở mọi thời điểm', 'Growth is the same at every date'), L('Tăng trưởng tắt dần', 'Growth dies out')],
        [!lin, L(`Thêm 10 điểm thuế làm giảm tăng trưởng dài hạn ${num(10 * priv(s.k, 1, s.a) / SIG, 2)} điểm phần trăm`, `10 more points of tax lower long-run growth by ${num(10 * priv(s.k, 1, s.a) / SIG, 2)} percentage points`), L('Thuế không đổi tốc độ tăng dài hạn (đều bằng 0)', 'The tax does not change long-run growth (zero either way)')],
        [!ext, L('Không có thuế thì cân bằng trùng tối ưu', 'Without the tax, equilibrium equals optimum'), L('Không có thuế, cân bằng vẫn tăng chậm hơn tối ưu', 'Even without the tax, equilibrium growth is below the optimum')]]];
  },
  plots: [[{ vi: 'Lợi suất ròng theo vốn (đậm: tư nhân, sau thuế; mảnh: xã hội)', en: 'Net return against capital (thick: private, after tax; thin: social)' }, (s, F) => {
    const P = F({ x: [0, 6], y: [0, 9], sx: 1, sy: 2, xl: 'k', yl: '%' }), X = range(0.5, 6, 110), b = !!s.k;
    P.line('dash', 0, 2, 6, 2); P.text('', 0.15, 2, 'ρ', { dy: -5 });
    P.curve('faint', X.map(x => [x, 100 * social(s.k, x, s.a)])); P.curve(b ? 'main red' : 'main', X.map(x => [x, 100 * (1 - s.tau) * priv(s.k, x, s.a)])); P.dot(b ? 'dot red' : 'dot', 1, 100 * (1 - s.tau) * priv(s.k, 1, s.a), 5);
    if (s.k === 'linear') { const k = kstar(s.a, s.tau); P.dot('hole red', k, 2, 5); }
  }], [{ vi: 'ln sản lượng đầu người, năm 0 bằng 0 (mảnh: tối ưu)', en: 'ln output per person, 0 in year 0 (thin: optimum)' }, (s, F) => {
    const P = F({ x: [0, 100], y: [-0.5, 2.7], sx: 25, sy: 0.5, xl: L('năm', 'year') });
    P.curve('faint', path(s.k, s.a, 0, 100, true).map(p => [p[0], p[1]])); P.curve(s.k ? 'main red' : 'main', path(s.k, s.a, s.tau).map(p => [p[0], p[1]]));
  }]],
});
