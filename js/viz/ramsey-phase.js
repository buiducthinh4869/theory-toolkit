// Ramsey: k̇ = k^α − δk − c,  ċ/c = (αk^{α−1} − δ − ρ)/σ. Không tăng dân số, không tiến bộ kỹ thuật.
import { L, frame, num, range, shell, short } from '../core/vizkit.js';

export const CONDITIONS = ['feasible', 'tvc'];
export const flow = ({ a, r, d, s }, k, c) => [k ** a - d * k - c, c * (a * k ** (a - 1) - d - r) / s];
export function steady({ a, r, d }) { const k = (a / (d + r)) ** (1 / (1 - a)); return { k, c: k ** a - d * k }; }
export function eigen(p) {                                     // [ổn định < 0, không ổn định > 0]
  const { k, c } = steady(p), det = c * p.a * (p.a - 1) * k ** (p.a - 2) / p.s, root = Math.sqrt(p.r * p.r - 4 * det);
  return [(p.r - root) / 2, (p.r + root) / 2];
}
// RK4 theo (k, ln c); dir = −1 là chạy ngược thời gian. Bước nhỏ lại khi k hoặc c đổi nhanh.
function march(p, k, c, dir, stopAt, tMax = Infinity) {
  const rate = (k, l) => { const x = Math.max(k, 1e-9), v = flow(p, x, Math.exp(l)); return [dir * v[0], dir * v[1] / Math.exp(l)]; };
  const cap = 0.1 / eigen(p)[1], pts = [[k, c, 0]];
  let l = Math.log(c), t = 0;
  for (let i = 0; i < 20000 && !stopAt(k, Math.exp(l)) && t < tMax; i++) {
    const g = rate(k, l), h = Math.min(cap, tMax - t || cap, 0.02 / Math.max(Math.abs(g[0] / k), Math.abs(g[1]), 1e-12));
    const g2 = rate(k + h / 2 * g[0], l + h / 2 * g[1]), g3 = rate(k + h / 2 * g2[0], l + h / 2 * g2[1]), g4 = rate(k + h * g3[0], l + h * g3[1]);
    k += h / 6 * (g[0] + 2 * g2[0] + 2 * g3[0] + g4[0]); l += h / 6 * (g[1] + 2 * g2[1] + 2 * g3[1] + g4[1]); t += h;
    pts.push([k, Math.exp(l), t]);
  }
  return pts;
}
// Saddle path: đi ngược thời gian từ sát trạng thái dừng, dọc véctơ riêng ổn định dc = (ρ − λ)dk.
export function saddle(p, kLo = 0.08, kHi = 3.2) {
  const ss = steady(p), slope = p.r - eigen(p)[0], e = 1e-4 * ss.k;
  const arm = sgn => march(p, ss.k + sgn * e, ss.c + sgn * e * slope, -1, k => k < kLo * ss.k || k > kHi * ss.k);
  return [...arm(-1).reverse(), [ss.k, ss.c], ...arm(1)].map(([k, c]) => [k, c]);
}
export function onSaddle(path, k) {
  const i = Math.min(path.length - 1, Math.max(1, path.findIndex(q => q[0] >= k))), [a, b] = [path[i - 1], path[i]];
  return a[1] + (b[1] - a[1]) * (k - a[0]) / (b[0] - a[0]);
}
// Đường đi từ (k0, c0). Trên saddle: 'optimal'. Cao hơn: k về 0 sau thời gian hữu hạn. Thấp hơn: c → 0, k → k̄, phá TVC.
export function shoot(p, path, k0, c0, T) {
  const ss = steady(p), cs = onSaddle(path, k0);
  if (Math.abs(c0 / cs - 1) < 1e-3) {
    const pts = [[k0, cs, 0]]; let k = k0; const n = 400, h = T / n;
    for (let i = 1; i <= n; i++) { const f = x => x ** p.a - p.d * x - onSaddle(path, x), g = f(k); k += h * f(k + h / 2 * g); pts.push([k, onSaddle(path, k), i * h]); }
    return { kind: 'optimal', pts };
  }
  if (c0 > cs) return { kind: 'feasible', pts: march(p, k0, c0, 1, k => k < 0.004 * ss.k) };
  return { kind: 'tvc', pts: march(p, k0, c0, 1, k => k > 40 * ss.k, Math.max(T, 250)) };
}

export function mount(container, { onConditionChange } = {}) {
  const p = { a: 0.35, r: 0.05, d: 0.08, s: 1.5 };
  let x0 = 0.35, m = 1, ss, path, run, T;                      // k0 = x0·k*, c0 = m·c_saddle(k0)
  const ui = shell(container, {
    labels: { feasible: { vi: 'Khả thi: k ≥ 0', en: 'Feasible: k ≥ 0' }, tvc: 'Transversality' }, onConditionChange,
    change(k) { const a = 1, b = k === 'feasible' ? 1.15 : k === 'tvc' ? 0.85 : 1; ui.animate(k ? 1100 : 1, u => { m = a + (b - a) * u; ui.draw(); }); },
  });
  const choose = v => { m = Math.abs(v - 1) < 0.012 ? 1 : v; const k = m === 1 ? null : m > 1 ? 'feasible' : 'tvc'; if (k !== ui.broken) ui.mark(k); };
  ui.onDraw(() => {
    ss = steady(p); path = saddle(p); T = 6 / -eigen(p)[0];
    const cs = onSaddle(path, x0 * ss.k); run = shoot(p, path, x0 * ss.k, m * cs, T);
    const bar = p.d ** (-1 / (1 - p.a)), end = run.pts.at(-1)[2];
    ui.text(L(`Trạng thái dừng: k* = ${short(ss.k)}, c* = ${short(ss.c)}. k(0) = ${short(x0 * ss.k)}, c(0) = ${num(m * cs, 3)}, saddle path cần ${num(cs, 3)}.`, `Steady state: k* = ${short(ss.k)}, c* = ${short(ss.c)}. k(0) = ${short(x0 * ss.k)}, c(0) = ${num(m * cs, 3)}, the saddle path needs ${num(cs, 3)}.`), {
      optimal: L('Trên saddle path. Đường đi thỏa Euler, khả thi, và thỏa transversality. Nó hội tụ về trạng thái dừng và là nghiệm tối ưu.', 'On the saddle path. The path satisfies Euler, is feasible and satisfies transversality. It converges to the steady state and is the solution.'),
      feasible: L(`Tiêu dùng ban đầu quá cao. Đường đi vẫn thỏa Euler, nhưng vốn cạn về 0 sau khoảng ${num(end, 0)} đơn vị thời gian. Sau đó không thể tiếp tục, nên đường này không khả thi.`, `Initial consumption is too high. The path satisfies Euler, but capital runs out after about ${num(end, 0)} units of time. It cannot be continued, so it is not feasible.`),
      tvc: L(`Tiêu dùng ban đầu quá thấp. Vốn tích lũy mãi, tiến về mức tối đa ${short(bar, 1)}, còn c về 0. e^(−ρt)·u′(c)·k không về 0, nên transversality bị phá. Tiêu dùng thêm ngay từ đầu sẽ tốt hơn.`, `Initial consumption is too low. Capital keeps growing towards its largest sustainable level ${short(bar, 1)} and c tends to 0. e^(−ρt)·u′(c)·k does not tend to 0, so transversality fails. Consuming more from the start is better.`),
    }[run.kind]);
    ui.conclude([
      [true, L('Đường đi thỏa phương trình Euler', 'The path satisfies the Euler equation'), ''],
      [run.kind === 'optimal', L('Đường đi tối ưu và hội tụ về (k*, c*)', 'The path is optimal and converges to (k*, c*)'), run.kind === 'feasible' ? L('Chạm k = 0', 'Hits k = 0') : L('Vi phạm transversality', 'Violates transversality')],
    ]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Sơ đồ pha. Chạm để chọn c(0)', en: 'Phase diagram. Tap to choose c(0)' }, [270, 400], (g, w, H) => {
    const kM = 2.2 * ss.k, cM = 1.75 * ss.c, n = r => (r > 6 ? 2 : r > 2.5 ? 1 : r > 1.2 ? 0.5 : 0.2);
    const P = frame(g, w, H, { x: [0, kM], y: [0, cM], sx: kM > 20 ? 10 : kM > 10 ? 5 : n(kM), sy: n(cM), xl: 'k', yl: 'c' });
    for (const i of range(1, 6, 5)) for (const j of range(1, 5, 4)) {
      const k = kM * i / 6.6, c = cM * j / 5.6, [dk, dc] = flow(p, k, c), u = dk / kM, v = dc / cM, L = Math.hypot(u, v) || 1;
      P.line('faint', k, c, k + kM * 0.035 * u / L, c + cM * 0.05 * v / L); P.dot('mini', k, c, 2);
    }
    P.curve('faint thin2', range(0, kM, 120).map(k => [k, k ** p.a - p.d * k]));
    P.line('faint thin2', ss.k, 0, ss.k, cM);
    P.text('m', 1.95 * ss.k, (1.95 * ss.k) ** p.a - p.d * 1.95 * ss.k, 'k̇ = 0', { anchor: 'middle', dy: 24 });
    P.text('m', ss.k, cM * 0.94, 'ċ = 0', { dx: 8 });
    P.curve('dash', path);
    P.text('', 1.8 * ss.k, onSaddle(path, 1.8 * ss.k), 'saddle path', { anchor: 'end', dx: -4, dy: -12 });
    P.curve(run.kind === 'optimal' ? 'main' : 'main red', run.pts);
    P.line('dash', x0 * ss.k, 0, x0 * ss.k, cM);
    P.dot('dot', ss.k, ss.c, 6); P.dot(m === 1 ? 'hole' : 'hole red', ...run.pts[0], 8);
    if (run.kind === 'feasible') P.text('red', 0.02 * kM, Math.min(cM * 0.9, run.pts.at(-1)[1]), 'k = 0', { dy: -10 });
    if (run.kind === 'tvc') P.text('red', kM, cM * 0.08, 'c → 0', { anchor: 'end', dy: 0 });
  });
  ui.drag(svg, (_, c) => choose(Math.min(1.9, Math.max(0.15, c / onSaddle(path, x0 * ss.k)))), true);
  ui.plot(ui.column(), { vi: 'Theo thời gian, so với trạng thái dừng', en: 'Over time, relative to the steady state' }, [170, 400], (g, w, H) => {
    const P = frame(g, w, H, { x: [0, T], y: [0, 2.2], sx: T > 60 ? 50 : T > 25 ? 20 : 5, sy: 1, xl: 't' });
    P.line('dash', 0, 1, T, 1);
    const cls = run.kind === 'optimal' ? '' : ' red';
    P.curve(`main${cls}`, run.pts.map(q => [q[2], q[0] / ss.k])); P.curve(`faint thin2${cls}`, run.pts.map(q => [q[2], q[1] / ss.c]));
    P.text('m', 0, x0, 'k/k*', { dx: 8, dy: run.pts[0][1] / ss.c > x0 ? 18 : -8 }); P.text('m', 0, run.pts[0][1] / ss.c, 'c/c*', { dx: 8, dy: run.pts[0][1] / ss.c > x0 ? -10 : 18 });
  });
  const S = (id, name, key, bounds) => ui.slider({ id, name, text: () => `${name} = ${num(p[key])}`, get: () => p[key], set: v => { p[key] = v; }, bounds: () => bounds });
  ui.slider({ id: 'k0', name: { vi: 'Vốn ban đầu so với k*', en: 'Initial capital relative to k*' }, text: () => `k(0) = ${num(x0)}k*`, get: () => x0, set: v => { x0 = v; }, bounds: () => [0.15, 2, 0.05] });
  S('alpha', 'α', 'a', [0.25, 0.5, 0.05]); S('rho', 'ρ', 'r', [0.02, 0.1, 0.01]); S('delta', 'δ', 'd', [0.04, 0.12, 0.01]); S('sigma', 'σ', 's', [0.5, 4, 0.25]);
  ui.button('opt', { vi: 'Đặt c(0) lên saddle path', en: 'Put c(0) on the saddle path' }, () => { ui.stop(); choose(1); ui.draw(); });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
