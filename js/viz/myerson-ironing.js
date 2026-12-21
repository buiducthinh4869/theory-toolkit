// Virtual value φ(v) = v − (1−F(v))/f(v) trên [0,1], và ironing trong quantile space.
// Với q = F(v): H(q) = ∫₀^q φ(F⁻¹(r))dr = −v(1−F(v)). G là bao lồi của H, φ̄(v) = G′(F(v)).
import { L, frame, num, range, shell, short } from '../core/vizkit.js';

export const CONDITIONS = ['regular'];
const fact = n => (n < 2 ? 1 : n * fact(n - 1));
const beta = (a, b) => { const k = fact(a + b - 1) / (fact(a - 1) * fact(b - 1)); return v => k * v ** (a - 1) * (1 - v) ** (b - 1); };
const low = beta(8, 14), high = beta(22, 4);
export const density = m => v => 1 - m + m * (0.72 * low(v) + 0.28 * high(v));      // m = 0: phân phối đều

// Trả về các mảng trên lưới v. f phải dương trên [0,1].
export function iron(f, N = 1200) {
  const v = range(0, 1, N), fs = v.map(f), F = [0];
  for (let i = 1; i <= N; i++) { const mid = f((v[i] + v[i - 1]) / 2); F.push(F[i - 1] + (fs[i - 1] + 4 * mid + fs[i]) / (6 * N)); }
  const Z = F[N]; F.forEach((x, i) => { F[i] = x / Z; });
  const phi = v.map((x, i) => x - (1 - F[i]) / (fs[i] / Z)), H = v.map((x, i) => -x * (1 - F[i]));
  const hull = [];                                             // bao lồi dưới của (F, H)
  for (let i = 0; i <= N; i++) {
    while (hull.length > 1) { const a = hull.at(-2), b = hull.at(-1); if ((H[b] - H[a]) * (F[i] - F[b]) >= (H[i] - H[b]) * (F[b] - F[a])) hull.pop(); else break; }
    hull.push(i);
  }
  const G = [...H], bar = [...phi], pools = [];
  for (let j = 1; j < hull.length; j++) {
    const a = hull[j - 1], b = hull[j]; if (b - a < 3) continue;   // khe 1–2 ô chỉ là sai số lưới
    const s = (H[b] - H[a]) / (F[b] - F[a]); pools.push({ a: v[a], b: v[b], qa: F[a], qb: F[b], level: s });
    for (let i = a; i <= b; i++) { G[i] = H[a] + s * (F[i] - F[a]); bar[i] = s; }
  }
  return { v, f: fs.map(x => x / Z), F, phi, H, G, bar, pools, reserve: v[bar.findIndex(x => x >= -1e-9)] };
}
// Xác suất thắng khi có 2 người mua: dùng φ̄ (đúng) và dùng thẳng φ (có thể không đơn điệu, phá incentive compatibility)
export function winProb(r) {
  const good = r.v.map((v, i) => { if (r.bar[i] < 0) return 0; const p = r.pools.find(p => v >= p.a && v <= p.b); return p ? (p.qa + p.qb) / 2 : r.F[i]; });
  const order = r.v.map((_, i) => i).sort((i, j) => r.phi[i] - r.phi[j]), naive = []; let acc = 0;
  const w = i => ((r.F[i + 1] ?? 1) - (r.F[i - 1] ?? 0)) / 2;
  for (const i of order) { naive[i] = r.phi[i] < 0 ? 0 : acc + w(i) / 2; acc += w(i); }
  return { good, naive };
}

export function mount(container, { onConditionChange } = {}) {
  let m = 0, r, win, last = -1;
  const ui = shell(container, {
    labels: { regular: { vi: 'Regular: φ không giảm', en: 'Regular: φ nondecreasing' } }, onConditionChange,
    change(k) { const a = m, b = k ? 0.85 : 0; ui.animate(1500, u => { m = u === 1 ? b : a + (b - a) * u; ui.draw(); }); },
  });
  const calc = () => { if (m !== last) { r = iron(density(m), 600); win = winProb(r); last = m; } };
  ui.onDraw(() => {
    calc();
    const p = r.pools[0];
    ui.text(`Reserve price r = ${num(r.reserve)}.${r.pools.length ? L(` Gộp trên [${num(p.a)}; ${num(p.b)}] ở mức ${num(p.level)}.`, ` Pooled on [${num(p.a)}, ${num(p.b)}] at the level ${num(p.level)}.`) : ''}`,
      !r.pools.length ? (m === 0 ? L('Phân phối đều: φ(v) = 2v − 1, tăng theo v. Bán cho người có φ cao nhất, miễn là φ ≥ 0, tức v ≥ 1/2. H đã lồi sẵn, nên không cần ironing.', 'Uniform distribution: φ(v) = 2v − 1 increases in v. Sell to the buyer with the highest φ, provided φ ≥ 0, that is v ≥ 1/2. H is already convex, so no ironing is needed.') : L('φ vẫn không giảm, nên quy tắc dùng φ là tối ưu.', 'φ is still nondecreasing, so the rule based on φ is optimal.'))
        : L('Ở vùng thưa giữa hai đỉnh, f nhỏ nên φ tụt xuống. Nếu bán theo φ, người trả cao hơn lại ít cơ hội thắng hơn, và họ sẽ khai thấp. Ironing thay H bằng bao lồi G. Trên đoạn gộp, mọi người mua được đối xử như nhau.', 'In the thin region between the two peaks f is small, so φ falls. If the good is sold by φ, a buyer with a higher value wins less often and would report a lower value. Ironing replaces H by its convex hull G. All types in the pooled interval are treated alike.'));
    ui.conclude([
      [!r.pools.length, L('Bán theo φ là incentive compatible', 'Selling by φ is incentive compatible'), L('Bán theo φ làm xác suất thắng giảm theo v', 'Selling by φ makes the winning probability fall in v')],
      [true, L('Bán theo φ đã ironed là tối ưu', 'Selling by the ironed φ is optimal'), ''],
    ]);
  });
  const every = (ys, fn = i => r.v[i]) => ys.map((y, i) => [fn(i), y]);
  const left = ui.column(), right = ui.column();
  ui.plot(left, { vi: 'Mật độ f(v)', en: 'Density f(v)' }, [110, 130], (g, w, H) => { const P = frame(g, w, H, { x: [0, 1], y: [0, 4], sx: 0.5, sy: 2, xl: 'v' }); P.curve('main', every(r.f)); });
  ui.plot(left, { vi: 'Virtual value φ, trước và sau ironing', en: 'Virtual value φ before and after ironing' }, [200, 280], (g, w, H) => {
    const P = frame(g, w, H, { x: [0, 1], y: [-1.6, 1.1], sx: 0.5, sy: 1, xl: 'v' });
    P.curve(r.pools.length ? 'faint red thin2' : 'main', every(r.phi));
    if (r.pools.length) { P.curve('main', every(r.bar)); P.text('red', 0.62, r.phi[Math.round(0.62 * 600)], 'φ', { dx: 10, dy: 6 }); P.text('m', r.pools[0].a, r.pools[0].level, L('đã ironed', 'ironed'), { dx: -6, dy: -22 }); } else P.text('m', 0.8, r.phi[480], 'φ', { dx: -16, dy: -6, anchor: 'end' });
    P.line('dash', r.reserve, -1.6, r.reserve, 0); P.dot('dot', r.reserve, Math.max(0, r.bar[Math.round(r.reserve * 600)]), 6); P.text('m', r.reserve, -1.3, 'r', { dx: 8 });
  });
  ui.plot(right, { vi: 'Quantile space: H(q) và bao lồi G(q)', en: 'Quantile space: H(q) and its convex hull G(q)' }, [180, 205], (g, w, H) => {
    const P = frame(g, w, H, { x: [0, 1], y: [-0.4, 0.05], sx: 0.5, sy: 0.2, xl: 'q', left: 42 }), q = i => r.F[i];
    P.curve(r.pools.length ? 'faint red thin2' : 'main', every(r.H, q));
    if (r.pools.length) { P.curve('main', every(r.G, q)); for (const p of r.pools) { P.dot('dot', p.qa, -p.a * (1 - p.qa), 4); P.dot('dot', p.qb, -p.b * (1 - p.qb), 4); } }
    P.text('m', 0.12, -0.02, r.pools.length ? L('H và G', 'H and G') : 'H = G', { dx: 10, dy: 8 });
  });
  ui.plot(right, { vi: 'Xác suất thắng khi có 2 người mua', en: 'Winning probability with two buyers' }, [160, 205], (g, w, H) => {
    const P = frame(g, w, H, { x: [0, 1], y: [0, 1.05], sx: 0.5, sy: 0.5, xl: 'v', left: 42 });
    if (r.pools.length) { P.curve('faint red thin2', every(win.naive)); P.text('red', 0.2, 0.9, L('đỏ: bán theo φ', 'red: selling by φ'), {}); }
    P.curve('main', every(win.good));
  });
  ui.slider({
    id: 'mix', name: { vi: 'Tỷ trọng hỗn hợp hai đỉnh', en: 'Weight on the two-peaked mixture' }, text: () => `${L('Hai đỉnh', 'Two peaks')} ${num(m * 100, 0)}%`, get: () => m, bounds: () => [0, 0.9, 0.05],
    set(x) { m = x; calc(); const k = r.pools.length ? 'regular' : null; if (k !== ui.broken) ui.mark(k); },
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
