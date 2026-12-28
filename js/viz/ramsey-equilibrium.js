// Ramsey phi tập trung theo đơn vị hiệu quả: k̇ = k^α − m k − c, ċ/c = [(1 − τ)(αk^{α−1} − δ) − ρ − σg]/σ, m = n + g + δ. Thuế τ được công bố ở t = 0, áp dụng từ t = T.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';
import { nice } from '../core/dyn.js';

export const CONDITIONS = ['ponzi', 'finite'];
export const al = 1 / 3, de = 0.05, n = 0.01, g = 0.02, m = n + g + de;
export const f = k => k ** al, mpk = k => al * k ** (al - 1);
export const steady = (p, tau = 0) => { const k = (al / (de + (p.r + p.s * g) / (1 - tau))) ** (1 / (1 - al)); return { k, c: f(k) - m * k }; };
export const rhat = p => p.r - n - (1 - p.s) * g;
export function stable(p, tau = 0) { const { k, c } = steady(p, tau), t = mpk(k) - m, d = c * (1 - tau) * al * (al - 1) * k ** (al - 2) / p.s; return (t - Math.sqrt(t * t - 4 * d)) / 2; }
const flow = (p, tau, k, l) => { const x = Math.max(k, 1e-9); return [f(x) - m * x - Math.exp(l), ((1 - tau) * (mpk(x) - de) - p.r - p.s * g) / p.s]; };
function rk(p, tau, k, l, h) {
  const a = flow(p, tau, k, l), b = flow(p, tau, k + h / 2 * a[0], l + h / 2 * a[1]), c = flow(p, tau, k + h / 2 * b[0], l + h / 2 * b[1]), d = flow(p, tau, k + h * c[0], l + h * c[1]);
  return [k + h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]), l + h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1])];
}
// Đường yên ngựa khi có thuế: đi ngược thời gian từ sát trạng thái dừng. Trả về các điểm (k, c) với k tăng dần
export function saddle(p, tau, lo = 0.15, hi = 1.7) {
  const S = steady(p, tau), v = mpk(S.k) - m - stable(p, tau), K = steady(p, 0).k, arm = sg => { let k = S.k * (1 + sg * 1e-3), l = Math.log(S.c + sg * 1e-3 * S.k * v); const o = [[k, Math.exp(l)]]; for (let i = 0; i < 3000 && k > lo * K && k < hi * K; i++) { [k, l] = rk(p, tau, k, l, -0.1); o.push([k, Math.exp(l)]); } return o; };
  return [...arm(-1).reverse(), [S.k, S.c], ...arm(1)];
}
export function on(path, k) { let a = 0, b = path.length - 1; while (b - a > 1) { const i = (a + b) >> 1; if (path[i][0] > k) b = i; else a = i; } const [u, v] = [path[a], path[b]]; return u[1] + (v[1] - u[1]) * (k - u[0]) / (v[0] - u[0]); }
// Chạy từ (k*, c0) theo hệ không thuế trong T năm
export function before(p, c0, T, h = 0.1) { let k = steady(p).k, l = Math.log(c0); const o = [[0, k, c0]], N = Math.round(T / h); for (let i = 1; i <= N && k > 0; i++) { [k, l] = rk(p, 0, k, l, h); o.push([i * h, k, Math.exp(l)]); } return o; }
export function reform(p, tau, T, end = 80) {
  const old = steady(p), sp = saddle(p, tau, 0.05); let a = old.c, b = on(sp, old.k); const top = b;
  if (T > 0) for (let i = 0; i < 45; i++) { const c = (a + b) / 2, z = before(p, c, T).at(-1); if (z[1] <= 0 || z[2] > on(sp, z[1])) b = c; else a = c; } else a = b;
  const o = before(p, a, T); let [t, k] = o.at(-1); const h = 0.2, F = x => f(x) - m * x - on(sp, x);
  while (t < end) { const q = F(k); k += h * F(k + h / 2 * q); t += h; o.push([t, k, on(sp, k)]); }
  return { old, now: steady(p, tau), sp, path: o, c0: a, sudden: top };
}
// Một hộ ở giá trạng thái dừng, tiêu dùng nhiều hơn x (tỷ lệ) mãi mãi, trả bằng nợ mới
export const assets = (p, x, t) => { const S = steady(p), h = rhat(p); return S.k - x * S.c * (Math.exp(h * t) - 1) / h; };
export const wealth = (h, t) => (Math.abs(h) < 1e-12 ? t : (1 - Math.exp(-h * t)) / h);      // giá trị hiện tại của tiền lương tới t, theo số năm lương
const P0 = s => ({ r: s.r, s: s.s });
let cur = { k: null };
const ttl = i => () => (cur.k === 'ponzi' ? [L('Tài sản của hộ, tính theo vốn dừng k*', 'Household assets, relative to steady-state k*'), L('Lợi ích thêm, quy ra % tiêu dùng', 'Extra utility, as % of consumption')] : cur.k === 'finite' ? [L('Đường tiêu dùng dừng f(k) − (n+g+δ)k', 'Steady-state consumption f(k) − (n+g+δ)k'), L('Giá trị hiện tại của tiền lương tới năm t', 'Present value of wages up to year t')] : [L('Sơ đồ pha theo đơn vị hiệu quả', 'Phase diagram in efficiency units'), L('So với trạng thái dừng cũ (đậm: c, mảnh: k)', 'Relative to the old steady state (thick: c, thin: k)')])[i];

export const mount = simple({
  labels: { ponzi: { vi: 'Không được vay cuốn chiếu mãi', en: 'No Ponzi schemes' }, finite: { vi: 'ρ − n > (1 − σ)g', en: 'ρ − n > (1 − σ)g' } },
  init: { r: 0.02, s: 2, tau: 0.3, T: 10, x: 10 }, broken: { ponzi: {}, finite: { r: 0.01, s: 0.75 } },
  sliders: [['tau', { vi: 'Thuế thu nhập vốn', en: 'Capital income tax' }, s => L(`Thuế thu nhập vốn ${num(100 * s.tau, 0)}%`, `Capital income tax ${num(100 * s.tau, 0)}%`), 0.05, 0.5, 0.05, s => s.k], ['T', { vi: 'Áp dụng sau (năm)', en: 'In force after (years)' }, s => (s.T ? L(`Áp dụng sau ${s.T} năm`, `In force after ${s.T} years`) : L('Áp dụng ngay', 'In force at once')), 0, 20, 1, s => s.k], ['s', { vi: 'Hệ số CRRA σ', en: 'CRRA coefficient σ' }, s => `σ = ${num(s.s, 2)}`, 0.75, 4, 0.25, s => s.k === 'ponzi'], ['r', { vi: 'Tỷ lệ chiết khấu ρ', en: 'Discount rate ρ' }, s => `ρ = ${num(s.r, 3)}`, 0.01, 0.05, 0.005, s => s.k !== 'finite'], ['x', { vi: 'Tiêu dùng thêm mãi mãi', en: 'Extra consumption forever' }, s => L(`Tiêu dùng thêm ${s.x}% mãi mãi`, `Consume ${s.x}% more forever`), 0, 30, 1, s => s.k !== 'ponzi']],
  say(s) {
    cur = s; const p = P0(s), S = steady(p), h = rhat(p), R = p.r + p.s * g, pc = (v, d = 1) => `${num(100 * v, d)}%`;
    const rows = (hh, eq, low) => [[hh, L('Bài toán của hộ có nghiệm', 'The household problem has a solution'), L('Bài toán của hộ không có nghiệm', 'The household problem has no solution')], [eq, L('Cân bằng trùng với kế hoạch xã hội', 'Equilibrium coincides with the planner'), L('Không có cân bằng như vậy', 'There is no such equilibrium')], [low, L(`Lãi suất ${pc(R)} cao hơn n + g = ${pc(n + g)}`, `Interest rate ${pc(R)} is above n + g = ${pc(n + g)}`), L(`Lãi suất ${pc(R)} không cao hơn n + g = ${pc(n + g)}`, `Interest rate ${pc(R)} is not above n + g = ${pc(n + g)}`)]];
    if (s.k === 'ponzi') return [L(`Giá ở trạng thái dừng. Hộ tiêu thêm ${s.x}% và vay mới để trả cả gốc lẫn lãi. Sau 60 năm, tài sản bằng ${num(assets(p, s.x / 100, 60) / S.k, 1)} lần k*.`, `Prices are at the steady state. The household consumes ${s.x}% more and borrows anew to repay principal and interest. After 60 years its assets are ${num(assets(p, s.x / 100, 60) / S.k, 1)} times k*.`),
      s.x ? L('Nợ tăng cùng tốc độ với lãi suất và không bao giờ được trả. Tiêu thêm bao nhiêu cũng được, và thêm nữa luôn tốt hơn, nên không có lựa chọn tốt nhất.', 'Debt grows at the interest rate and is never repaid. Any amount of extra consumption is allowed, and more is always better, so there is no best choice.') : L('Kế hoạch này đúng là tối ưu khi cấm vay cuốn chiếu. Kéo thanh trượt để xem điều gì xảy ra khi không cấm.', 'This plan is optimal when rolling over debt forever is ruled out. Move the slider to see what happens when it is not.'), rows(false, false, true)];
    if (s.k === 'finite') { const ok = h > 1e-12; return [L(`ρ − n = ${pc(p.r - n)}, (1 − σ)g = ${pc((1 - p.s) * g)}. Lương 100 năm đầu đáng giá ${num(wealth(h, 100), 0)} năm lương, 200 năm đầu ${num(wealth(h, 200), 0)}.`, `ρ − n = ${pc(p.r - n)}, (1 − σ)g = ${pc((1 - p.s) * g)}. Wages of the first 100 years are worth ${num(wealth(h, 100), 0)} years of wages, of the first 200 years ${num(wealth(h, 200), 0)}.`),
      ok ? L('Với các tham số này điều kiện lại đúng: giá trị của tiền lương bị chặn, và vốn dừng nằm dưới quy tắc vàng.', 'With these parameters the condition holds again: the value of wages is bounded, and steady-state capital is below the golden rule.') : L('Điểm dừng theo Euler có vốn không dưới quy tắc vàng, và lãi suất không vượt tốc độ tăng của nền kinh tế. Tiền lương tương lai đáng giá vô hạn, nên ngân sách của hộ không có giới hạn.', 'The Euler steady state has capital at or above the golden rule, and the interest rate does not exceed the growth rate of the economy. Future wages are worth an infinite amount, so the household budget has no limit.'), rows(ok, ok, ok)]; }
    const q = reform(p, s.tau, s.T), j = q.c0 / q.old.c - 1;
    return [L(`Lúc công bố, tiêu dùng nhảy ${pc(j)}. Nếu thuế áp dụng ngay, bước nhảy là ${pc(q.sudden / q.old.c - 1)}. Dài hạn: vốn ${pc(q.now.k / q.old.k - 1)}, tiêu dùng ${pc(q.now.c / q.old.c - 1)}.`, `On announcement consumption jumps by ${pc(j)}. If the tax applied at once, the jump would be ${pc(q.sudden / q.old.c - 1)}. Long run: capital ${pc(q.now.k / q.old.k - 1)}, consumption ${pc(q.now.c / q.old.c - 1)}.`),
      s.T ? L('Trong thời gian chờ, nền kinh tế đi theo hệ cũ, rồi chạm đường yên ngựa mới đúng ngày thuế có hiệu lực. Ngày đó không có bước nhảy nào, vì ai cũng đã biết trước.', 'While waiting, the economy follows the old dynamics and reaches the new saddle path exactly on the day the tax takes effect. Nothing jumps on that day, because everyone knew.') : L('Thuế bất ngờ: tiêu dùng nhảy thẳng lên đường yên ngựa mới, rồi vốn giảm dần.', 'A surprise tax: consumption jumps straight to the new saddle path, and capital then declines.'), rows(true, true, true).map((v, i) => (i === 1 ? [true, L('Khi chưa có thuế, cân bằng trùng với kế hoạch xã hội', 'Without the tax, equilibrium coincides with the planner'), ''] : v))];
  },
  plots: [[ttl(0), (s, F) => {
    const p = P0(s), S = steady(p);
    if (s.k === 'ponzi') { const x = s.x / 100, lo = Math.min(-1, Math.floor(assets(p, x, 60) / S.k)), P = F({ x: [0, 60], y: [lo, 2], sx: 20, sy: nice(2 - lo), xl: L('năm', 'years') }), X = range(0, 60, 120); P.line('dash', 0, 1, 60, 1); P.curve(x ? 'main red' : 'main', X.map(t => [t, assets(p, x, t) / S.k])); return; }
    if (s.k === 'finite') { const kg = (al / m) ** (1 / (1 - al)), kM = 2 * Math.max(kg, S.k), cg = f(kg) - m * kg, bad = rhat(p) <= 1e-12, P = F({ x: [0, kM], y: [0, 1.25 * cg], sx: nice(kM), sy: 0.5, xl: 'k' }); P.curve('main', range(0, kM, 200).map(k => [k, f(k) - m * k])); P.line('dash', kg, 0, kg, cg); P.text('', kg, 0.12 * cg, L('quy tắc vàng', 'golden rule'), { anchor: 'end', dx: -6 }); P.dot('hole', kg, cg, 5); P.dot(bad ? 'dot red' : 'dot', S.k, S.c, 6); P.text(bad ? 'red' : '', S.k, S.c, L('Euler dừng', 'Euler rest point'), { anchor: S.k >= kg ? 'start' : 'end', dx: S.k >= kg ? 6 : -4, dy: -14 }); return; }
    const q = reform(p, s.tau, s.T), lo = Math.max(0, q.now.k - 0.8 * (q.old.k - q.now.k)), hi = q.old.k + 0.6 * (q.old.k - q.now.k), X = range(lo, hi, 120), Y = [...q.sp.filter(v => v[0] >= lo && v[0] <= hi).map(v => v[1]), ...q.path.map(v => v[2])], a = Math.min(...Y), b = Math.max(...Y), P = F({ x: [lo, hi], y: [a, b + 0.12 * (b - a)], sx: nice(hi - lo), sy: nice(b - a), xl: 'k', yl: 'c' });
    P.curve('faint', X.map(k => [k, f(k) - m * k])); P.curve('dash', q.sp.filter(v => v[0] >= lo && v[0] <= hi)); P.line('faint', q.old.k, a, q.old.k, b + 0.12 * (b - a)); P.line('dash', q.now.k, a, q.now.k, b + 0.12 * (b - a));
    P.curve('main', [[q.old.k, q.old.c], ...q.path.map(v => [v[1], v[2]])]); P.dot('hole', q.old.k, q.old.c, 6); P.dot('dot', q.now.k, q.now.c, 6); if (s.T) { const z = q.path[s.T * 10]; P.dot('hole', z[1], z[2], 5); P.text('', z[1], z[2], L(`năm ${s.T}`, `year ${s.T}`), { anchor: 'end', dx: -8, dy: -8 }); }
    P.text('m', hi, f(hi) - m * hi, 'k̇ = 0', { anchor: 'end', dy: 20 });
  }], [ttl(1), (s, F) => {
    const p = P0(s);
    if (s.k === 'ponzi') { const P = F({ x: [0, 30], y: [0, 32], sx: 10, sy: 10, xl: L('% tiêu thêm', '% extra') }); P.line('main red', 0, 0, 30, 30); P.dot('dot red', s.x, s.x, 6); return; }
    if (s.k === 'finite') { const h = rhat(p), top = Math.max(120, 1.1 * wealth(h, 200)), P = F({ x: [0, 200], y: [0, top], sx: 50, sy: nice(top), xl: L('năm', 'years') }), X = range(0, 200, 200); P.curve(h > 1e-12 ? 'main' : 'main red', X.map(t => [t, wealth(h, t)])); P.curve('dash', X.map(t => [t, wealth(rhat({ r: 0.02, s: 2 }), t)])); P.text('', 200, wealth(0.03, 200), 'ρ = ' + num(0.02, 2) + ', σ = 2', { anchor: 'end', dy: -8 }); return; }
    const q = reform(p, s.tau, s.T), V = q.path.flatMap(v => [v[1] / q.old.k, v[2] / q.old.c]), a = Math.min(...V) - 0.03, b = Math.max(1.02, ...V) + 0.03, P = F({ x: [-5, 80], y: [a, b], sx: 20, sy: nice(b - a), xl: L('năm', 'years') });
    P.line('dash', -5, 1, 80, 1); if (s.T) P.line('faint', s.T, a, s.T, b); P.curve('faint', [[-5, 1], ...q.path.map(v => [v[0], v[1] / q.old.k])]); P.line('main', -5, 1, 0, 1); P.curve('main', q.path.map(v => [v[0], v[2] / q.old.c]));
    const e = q.path.at(-1); P.text('m', 80, e[1] / q.old.k, 'k', { anchor: 'end', dy: -8 }); P.text('m', 80, e[2] / q.old.c, 'c', { anchor: 'end', dy: -8 });
  }]],
});
