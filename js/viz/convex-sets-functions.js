// Dây cung và khoảng cách Jensen. Gốc: f(x) = 0,4(x − 0,3)² + 0,2 trên S = [−2, 2].
// Phá "miền lồi": S = [−2; −0,8] ∪ [0,8; 2]. Phá "f lồi": f(x) = (x² − 1)² + 0,3x. Cả hai cho một cực tiểu địa phương không toàn cục.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['domain', 'f'];
export const base = x => 0.4 * (x - 0.3) ** 2 + 0.2;
export const wavy = x => (x * x - 1) ** 2 + 0.3 * x;
export const GAP = 0.8;
export const inS = (name, x) => x >= -2 && x <= 2 && (name !== 'domain' || Math.abs(x) >= GAP);
export const fOf = name => (name === 'f' ? wavy : base);
export const gap = (f, a, b, t) => t * f(a) + (1 - t) * f(b) - f(t * a + (1 - t) * b);
// Các cực tiểu địa phương trên lưới (gồm điểm biên của các khúc của S).
export function localMins(name, h = 1e-3) {
  const f = fOf(name), xs = []; for (let x = -2; x <= 2 + 1e-12; x += h) if (inS(name, x)) xs.push(+x.toFixed(6));
  return xs.filter((x, i) => { const l = xs[i - 1], r = xs[i + 1], okL = l === undefined || x - l > 1.5 * h || f(l) >= f(x), okR = r === undefined || r - x > 1.5 * h || f(r) >= f(x); return okL && okR; });
}

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', a = -1.5, b = 1.5, t = 0.5;
  const ui = shell(container, {
    labels: { domain: { vi: 'Miền S lồi', en: 'The domain S is convex' }, f: { vi: 'f lồi', en: 'f is convex' } }, onConditionChange,
    change(k) { name = k ?? 'base'; if (name === 'f') { a = -1; b = 1; t = 0.5; } else if (name === 'domain') { a = -1.4; b = 1.4; t = 0.5; } else { a = -1.5; b = 1.5; t = 0.5; } ui.draw(); },
  });
  ui.onDraw(() => {
    const f = fOf(name), m = t * a + (1 - t) * b, inside = inS(name, m), g = inside ? gap(f, a, b, t) : NaN;
    const mins = localMins(name), best = Math.min(...mins.map(f)), bad = mins.filter(x => f(x) > best + 1e-9);
    ui.text(`a = ${num(a)}, b = ${num(b)}, θ = ${num(t)}. θa + (1 − θ)b = ${num(m)}. ${inside ? `${L('Khoảng cách Jensen', 'Jensen gap')} θf(a) + (1 − θ)f(b) − f(θa + (1 − θ)b) = ${num(g, 3)}.` : L('Điểm này không thuộc S.', 'This point is not in S.')}`,
      name === 'domain' ? L(`S có một khe. f vẫn lồi trên ℝ, nhưng x = ${num(-GAP)} là cực tiểu địa phương với f = ${num(f(-GAP), 3)}, còn f(${num(GAP)}) = ${num(f(GAP), 3)} nhỏ hơn. Đoạn nối hai điểm đi qua khe.`, `S has a gap. f is still convex on ℝ, but x = ${num(-GAP)} is a local minimizer with f = ${num(f(-GAP), 3)}, while f(${num(GAP)}) = ${num(f(GAP), 3)} is smaller. The segment between them crosses the gap.`)
        : name === 'f' ? L(`f không lồi: với a = −1, b = 1, dây cung ở dưới đồ thị tại 0 và khoảng cách Jensen âm. Có cực tiểu địa phương gần x = ${num(bad[0] ?? 0.96)} không toàn cục.`, `f is not convex: with a = −1, b = 1, the chord lies below the graph at 0 and the Jensen gap is negative. There is a local minimizer near x = ${num(bad[0] ?? 0.96)} that is not global.`)
          : L('Dây cung luôn ở trên đồ thị, nên khoảng cách Jensen không âm với mọi θ. Chỉ có một cực tiểu, và nó là toàn cục.', 'The chord always lies above the graph, so the Jensen gap is nonnegative for every θ. There is one minimizer, and it is global.'));
    ui.conclude([[!bad.length, L('Mọi cực tiểu địa phương là toàn cục', 'Every local minimizer is global'), L('Có cực tiểu địa phương không toàn cục', 'A local minimizer is not global')]]);
  });
  ui.plot(ui.column(), { vi: 'f trên S, dây cung từ a tới b', en: 'f on S, the chord from a to b' }, [260, 340], (gr, w, H) => {
    const f = fOf(name), P = frame(gr, w, H, { x: [-2.1, 2.1], y: [-0.6, 3.2], sx: 0.5, sy: 0.5, xl: 'x', yl: 'f' });
    const pieces = name === 'domain' ? [[-2, -GAP], [GAP, 2]] : [[-2, 2]];
    pieces.forEach(([l, r]) => { P.line('thick', l, -0.55, r, -0.55); P.curve('main', range(l, r, 120).map(x => [x, f(x)])); });
    if (name === 'domain') P.curve('faint dash', range(-GAP, GAP, 40).map(x => [x, f(x)]));
    const m = t * a + (1 - t) * b, cm = t * f(a) + (1 - t) * f(b), ok = inS(name, m) && cm >= f(m) - 1e-12;
    P.line(ok ? 'dash' : 'dash red', a, f(a), b, f(b)); P.dot('dot', a, f(a), 5); P.dot('dot', b, f(b), 5);
    P.dot(ok ? 'hole' : 'hole red', m, cm, 5); if (inS(name, m)) P.dot(ok ? 'dot' : 'dot red', m, f(m), 4);
    const mins = localMins(name), best = Math.min(...mins.map(f));
    mins.forEach(x => P.dot(f(x) > best + 1e-9 ? 'dot red' : 'dot', x, -0.55, 6));
  });
  ui.plot(ui.column(), { vi: 'Khoảng cách Jensen theo θ', en: 'Jensen gap against θ' }, [200, 340], (gr, w, H) => {
    const f = fOf(name), P = frame(gr, w, H, { x: [0, 1], y: [-1.2, 1.6], sx: 0.2, sy: 0.4, xl: 'θ' });
    P.line('faint', 0, 0, 1, 0);
    let run = []; const flush = () => { if (run.length) P.curve(run.some(p => p[1] < -1e-9) ? 'main red' : 'main', run); run = []; };
    range(0, 1, 120).forEach(s => { if (inS(name, s * a + (1 - s) * b)) run.push([s, gap(f, a, b, s)]); else flush(); }); flush();
    if (inS(name, t * a + (1 - t) * b)) P.dot(gap(f, a, b, t) < -1e-9 ? 'dot red' : 'dot', t, gap(f, a, b, t), 5);
  });
  ui.slider({ id: 'a', name: { vi: 'Điểm a', en: 'Point a' }, text: () => `a = ${num(a)}`, get: () => a, set: v => { if (inS(name, v)) a = v; }, bounds: () => [-2, 2, 0.05] });
  ui.slider({ id: 'b', name: { vi: 'Điểm b', en: 'Point b' }, text: () => `b = ${num(b)}`, get: () => b, set: v => { if (inS(name, v)) b = v; }, bounds: () => [-2, 2, 0.05] });
  ui.slider({ id: 't', name: { vi: 'Trọng số θ', en: 'Weight θ' }, text: () => `θ = ${num(t)}`, get: () => t, set: v => { t = v; }, bounds: () => [0, 1, 0.01] });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
