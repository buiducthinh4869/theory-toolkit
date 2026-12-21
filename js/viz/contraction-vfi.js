// Value function iteration: u = ln c, k' = k^α − c. Nghiệm đóng: k' = αβk^α, V = A + B ln k.
// Lưới đều theo ln k, V nội suy tuyến tính theo ln k. Nội suy không làm tăng khoảng cách sup, nên toán tử trên lưới
// vẫn đơn điệu, có discounting β, tức là contraction hệ số β khi β < 1.
import { L, frame, num, range, shell, short } from '../core/vizkit.js';

export const CONDITIONS = ['discount'];
export function model(a, b, N = 50) {
  const ss = (a * b) ** (1 / (1 - a));
  const z = range(Math.log(ss * 0.2), Math.log(ss * 2.5), N);
  return { a, b, ss, z, k: z.map(Math.exp) };
}
function interp(m, V, z) {
  const n = m.z.length - 1, s = (z - m.z[0]) / (m.z[n] - m.z[0]) * n, i = Math.min(n - 1, Math.max(0, Math.floor(s)));
  return V[i] + (V[i + 1] - V[i]) * (s - i);
}
// Một bước Bellman. Tìm trên lưới trước, rồi golden section quanh điểm tốt nhất.
export function bellman(m, V) {
  const R = (Math.sqrt(5) - 1) / 2, out = [], pol = [];
  for (const k of m.k) {
    const y = k ** m.a, cap = Math.min(m.z.at(-1), Math.log(y * (1 - 1e-9)));
    const obj = z => Math.log(y - Math.exp(z)) + m.b * interp(m, V, z);
    let j = 0, top = -Infinity;
    for (let i = 0; i < m.z.length && m.z[i] <= cap; i++) { const v = obj(m.z[i]); if (v > top) { top = v; j = i; } }
    let lo = m.z[Math.max(0, j - 1)], hi = Math.min(cap, m.z[Math.min(m.z.length - 1, j + 1)]);
    for (let i = 0; i < 48; i++) { const p = hi - R * (hi - lo), q = lo + R * (hi - lo); if (obj(p) < obj(q)) lo = p; else hi = q; }
    const z = (lo + hi) / 2, v = obj(z);
    out.push(Math.max(v, top)); pol.push(Math.exp(v >= top ? z : m.z[j]));
  }
  return { V: out, pol };
}
export const supDist = (u, v) => Math.max(...u.map((x, i) => Math.abs(x - v[i])));
export function exact(a, b) {
  const ab = a * b, B = a / (1 - ab), A = (Math.log(1 - ab) + ab / (1 - ab) * Math.log(ab)) / (1 - b);
  return { V: k => A + B * Math.log(k), policy: k => ab * k ** a };
}

export function mount(container, { onConditionChange } = {}) {
  let a = 0.35, b = 0.8, kept = 0.8, m, Vs, ds, pol;
  const MAX = 60;
  const reset = () => { m = model(a, b); Vs = [m.k.map(() => 0)]; ds = []; pol = null; };
  const step = () => { if (ds.length >= MAX) return; const r = bellman(m, Vs.at(-1)); ds.push(supDist(r.V, Vs.at(-1))); Vs.push(r.V); pol = r.pol; };
  const run = n => { const from = ds.length; ui.animate(90 * n, s => { while (ds.length < Math.min(MAX, from + Math.ceil(n * s))) step(); ui.draw(); }); };
  const ui = shell(container, { labels: { discount: { vi: 'Chiết khấu: β < 1', en: 'Discounting: β < 1' } }, onConditionChange, change(k) { b = k ? 1.02 : kept; reset(); run(25); } });
  ui.onDraw(() => {
    const n = ds.length, bad = b >= 1, ratio = n > 1 ? ds[n - 1] / ds[n - 2] : null;
    const err = pol && !bad ? Math.max(...pol.map((p, i) => Math.abs(p - exact(a, b).policy(m.k[i])))) : null;
    ui.text(`${L('Bước', 'Step')} ${n}. ${n ? `${L('Khoảng cách', 'Distance')} ‖Vₙ − Vₙ₋₁‖ = ${num(ds[n - 1], 4)}.` : ''} ${ratio ? `${L('Tỷ số với bước trước', 'Ratio to the previous step')}: ${num(ratio, 3)}.` : ''} ${err != null ? `${L('Sai số policy lớn nhất', 'Largest policy error')}: ${num(err, 4)}.` : ''}`,
      bad ? L('β ≥ 1, toán tử Bellman không còn là contraction. Mỗi bước cộng thêm lợi ích của một kỳ mà không giảm nhẹ nó, nên Vₙ trôi đi mãi. Khoảng cách không tiến về 0.', 'With β ≥ 1 the Bellman operator is not a contraction. Each step adds the utility of one more period without shrinking it, so Vₙ keeps drifting. The distance does not tend to 0.')
        : L('Mỗi bước, khoảng cách co lại ít nhất theo hệ số β. Đồ thị log của nó nằm dưới đường dốc β. Vₙ tiến về nghiệm đóng từ bất kỳ điểm xuất phát nào.', 'At each step the distance shrinks at least by the factor β. Its log lies below the line of slope log β. Vₙ tends to the closed form from every starting point.'));
    ui.conclude([
      [!bad, L('Toán tử Bellman co lại với hệ số β', 'The Bellman operator contracts with modulus β'), L('Không có hệ số co nhỏ hơn 1', 'There is no modulus below 1')],
      [!bad, L('Vₙ hội tụ về điểm bất động duy nhất', 'Vₙ converges to the unique fixed point'), L('Vₙ không hội tụ', 'Vₙ does not converge')],
    ]);
  });
  const K = () => [0, m.k.at(-1) * 1.02], tickK = () => (m.ss * 2.5 > 0.8 ? 0.5 : m.ss * 2.5 > 0.3 ? 0.2 : 0.05);
  const nice = r => { const p = 10 ** Math.floor(Math.log10(r)); return r / p > 5 ? 2 * p : r / p > 2 ? p : p / 2; };
  ui.plot(ui.column(), { vi: 'Các hàm Vₙ(k)', en: 'The functions Vₙ(k)' }, [220, 400], (g, w, H) => {
    const bad = b >= 1, ex = exact(a, b), ends = [...Vs.at(-1), 0, ...(bad ? [] : [ex.V(m.k[0]), ex.V(m.k.at(-1))])];
    const lo = Math.min(-1, ...ends), hi = Math.max(0.3, ...ends), P = frame(g, w, H, { x: K(), y: [lo * 1.06, hi + 0.04 * (hi - lo)], sx: tickK(), sy: nice(hi - lo), xl: 'k', left: 42 });
    Vs.slice(0, -1).forEach(V => P.curve('faint', V.map((v, i) => [m.k[i], v])));
    if (!bad) { P.curve('dash', m.k.map(k => [k, ex.V(k)])); P.text('', m.k.at(-1), ex.V(m.k.at(-1)), L('nghiệm đóng', 'closed form'), { anchor: 'end', dy: 22 }); }
    P.curve(bad ? 'main red' : 'main', Vs.at(-1).map((v, i) => [m.k[i], v]));
    P.text('m', m.k[30], Vs.at(-1)[30], `V${ds.length ? 'ₙ' : '₀'}`, { dy: -10 });
  });
  const col = ui.column();
  ui.plot(col, { vi: 'log₁₀ khoảng cách giữa hai bước', en: 'log₁₀ distance between two steps' }, [150, 188], (g, w, H) => {
    const N = Math.max(20, ds.length + 1), bad = b >= 1, lg = ds.map(d => Math.log10(Math.max(d, 1e-12)));
    const lo = Math.min(-2, ...lg) - 0.2, hi = Math.max(0.4, ...lg) + 0.3, P = frame(g, w, H, { x: [0, N], y: [lo, hi], sx: N > 30 ? 20 : 5, sy: hi - lo > 5 ? 2 : 1, xl: 'n', left: 42 });
    if (ds.length) P.line('dash', 1, lg[0], N, lg[0] + (N - 1) * Math.log10(b));
    P.curve(bad ? 'main red' : 'main', lg.map((v, i) => [i + 1, v]));
    if (ds.length) P.text('', N * 0.6, lg[0] + N * 0.6 * Math.log10(b), L('dốc β', 'slope β'), { dy: -10, dx: 6 });
  });
  ui.plot(col, { vi: 'Policy k′(k) so với αβkᵅ', en: 'Policy k′(k) against αβkᵅ' }, [140, 172], (g, w, H) => {
    const ex = exact(a, b), top = ex.policy(m.k.at(-1)) * 1.25, P = frame(g, w, H, { x: K(), y: [0, top], sx: tickK(), sy: nice(top), xl: 'k', left: 42 });
    P.curve('dash', m.k.map(k => [k, ex.policy(k)]));
    if (pol) pol.forEach((p, i) => i % 5 === 0 && P.dot(b >= 1 ? 'dot red' : 'dot', m.k[i], p, 3.5));
  });
  ui.slider({ id: 'alpha', name: 'α', text: () => `α = ${num(a)}`, get: () => a, set: v => { a = v; reset(); }, bounds: () => [0.2, 0.6, 0.05] });
  ui.slider({
    id: 'beta', name: 'β', text: () => `β = ${num(b)}`, get: () => b, bounds: () => [0.5, 1.04, 0.02],
    set(v) { b = v; if (v < 1) kept = v; reset(); const k = v >= 1 ? 'discount' : null; if (k !== ui.broken) ui.mark(k); },
  });
  ui.button('step', { vi: 'Bước', en: 'Step' }, () => { ui.stop(); step(); ui.draw(); });
  ui.button('run', { vi: 'Chạy 25 bước', en: 'Run 25 steps' }, () => run(25));
  ui.button('reset', { vi: 'Về V₀ = 0', en: 'Reset to V₀ = 0' }, () => { ui.stop(); reset(); ui.draw(); });
  reset(); for (let i = 0; i < 4; i++) step();
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
