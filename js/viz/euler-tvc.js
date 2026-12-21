// Gốc: chiếc bánh, mọi đường c_t = c₀βᵗ thỏa Euler; chỉ c₀ = 1 − β ăn hết. Phá "tvc": c₀ nhỏ hơn.
// Phá "conc": f(k) = 1 + 5k²/8, đứng yên ở k = 1 thỏa Euler và TVC nhưng thua một kế hoạch tích lũy.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['tvc', 'conc'];
export const BETA = 0.8, f = k => 1 + 0.625 * k * k;
export const cake = (c0, t, b = BETA) => 1 - (c0 * (1 - b ** t)) / (1 - b);
/** Giá trị của kế hoạch 1 → k₁ → 2 → 2 → …, và tổng tới từng kỳ. */
export function climb(k1, T = 40) { const k = t => (t === 0 ? 1 : t === 1 ? k1 : 2), out = []; let s = 0; for (let t = 0; t <= T; t++) { s += BETA ** t * Math.log(f(k(t)) - k(t + 1)); out.push(s); } return { k, out }; }

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', c0 = 0.2, k1 = 1.5;
  const ui = shell(container, {
    labels: { tvc: { vi: 'Transversality', en: 'Transversality' }, conc: { vi: 'U lõm', en: 'U is concave' } }, onConditionChange,
    change(k) { name = k ?? 'base'; const a = c0, b = name === 'tvc' ? 0.1 : 0.2; ui.animate(1000, s => { c0 = a + (b - a) * s; k1 = 1.3 + 0.2 * s; ui.draw(); }); },
  });
  ui.slider({ id: 'c0', name: { vi: 'Miếng đầu tiên c₀', en: 'First bite c₀' }, text: () => `c₀ = ${num(c0)}`, get: () => c0, set: v => { c0 = v; }, bounds: () => [0.02, 0.3, 0.005], hidden: () => name === 'conc' });
  ui.slider({ id: 'k1', name: { vi: 'Vốn kỳ 1', en: 'Capital at date 1' }, text: () => `k₁ = ${num(k1)}`, get: () => k1, set: v => { k1 = v; }, bounds: () => [1.28, 1.6, 0.01], hidden: () => name !== 'conc' });
  const best = 1 - BETA, isBest = () => Math.abs(c0 - best) < 1e-6;
  ui.onDraw(() => {
    if (name === 'conc') { const v = climb(k1).out.at(-1), s = Math.log(0.625) / (1 - BETA); ui.text(`${L('Đứng yên', 'Standing still')}: ${num(s)}. ${L('Tích lũy', 'Accumulating')}: ${num(v)}.`, v > s ? L('Đứng yên thỏa mọi điều kiện bậc nhất và TVC, nhưng hy sinh hai kỳ đầu để lên k = 2 thì tốt hơn. f lồi nên U không lõm.', 'Standing still satisfies every first-order condition and the TVC, yet giving up consumption for two dates to reach k = 2 is better. f is convex, so U is not concave.') : L('Kế hoạch tích lũy này nhịn quá nhiều ở kỳ đầu. Chỉnh k₁.', 'This accumulation plan gives up too much at first. Adjust k₁.')); ui.conclude([[true, L('Euler và TVC đúng khi đứng yên', 'Euler and the TVC hold when standing still'), ''], [false, '', L('Đứng yên không tối ưu', 'Standing still is not optimal')]]); return; }
    const w = 1 - c0 / best; ui.text(`c₀ = ${num(c0, 3)}, β = 0.8. ${L('Bánh còn lại ở vô hạn', 'Cake left at infinity')}: ${num(w)}.`, isBest() ? L('Đúng 1 − β: bánh được ăn hết, và giá trị chiết khấu của phần còn lại về 0.', 'Exactly 1 − β: the whole cake is eaten, and the discounted value of what is left goes to 0.') : w > 0 ? L('Mọi kỳ đều thỏa Euler, nhưng một phần bánh không bao giờ được ăn.', 'Every date satisfies Euler, yet part of the cake is never eaten.') : L('Ăn quá nhanh: tới một kỳ nào đó bánh thành số âm, không khả thi.', 'Eating too fast: at some date the cake turns negative, which is infeasible.'));
    ui.conclude([[true, L('Euler đúng ở mọi kỳ', 'Euler holds at every date'), ''], [isBest(), L('TVC đúng: kế hoạch tối ưu', 'The TVC holds: the plan is optimal'), w > 0 ? L('TVC sai: kế hoạch lãng phí', 'The TVC fails: the plan is wasteful') : L('Kế hoạch không khả thi', 'The plan is infeasible')]]);
  });
  ui.plot(ui.column(), { vi: 'Trạng thái theo thời gian: bánh còn lại, hoặc vốn', en: 'The state over time: cake left, or capital' }, [240, 340], (g, w, H) => {
    if (name === 'conc') { const P = frame(g, w, H, { x: [0, 10], y: [0, 2.3], sx: 2, sy: 0.5, xl: 't', yl: 'k' }), c = climb(k1); P.curve('main', range(0, 10, 10).map(t => [t, c.k(t)])); P.curve('main red', [[0, 1], [10, 1]]); range(0, 10, 10).forEach(t => { P.dot('dot', t, c.k(t), 4); P.dot('dot red', t, 1, 4); }); return; }
    const P = frame(g, w, H, { x: [0, 16], y: [-0.55, 1.1], sx: 4, sy: 0.5, xl: 't', yl: 'x' });
    [0.05, 0.1, 0.15, 0.2, 0.25].forEach(c => P.curve('faint', range(0, 16, 16).map(t => [t, cake(c, t)]))); const ok = isBest(), pts = range(0, 16, 16).map(t => [t, cake(c0, t)]).filter(p => p[1] > -0.55);
    P.curve(ok ? 'main' : 'main red', pts); pts.forEach(p => P.dot(ok ? 'dot' : 'dot red', ...p, 4));
  });
  ui.plot(ui.column(), { vi: 'Giá trị chiết khấu của phần còn lại, hoặc tổng lợi ích', en: 'Discounted value of what is left, or total utility' }, [220, 340], (g, w, H) => {
    if (name === 'conc') { const P = frame(g, w, H, { x: [0, 20], y: [-3.4, 0], sx: 5, sy: 1, xl: 'T' }), c = climb(k1, 20), still = range(0, 20, 20).map(T => [T, (Math.log(0.625) * (1 - BETA ** (T + 1))) / (1 - BETA)]); P.curve('main', c.out.map((v, t) => [t, v]).filter(p => p[1] >= -3.4)); P.curve('main red', still); P.text('red', 19.6, still.at(-1)[1], L('đứng yên', 'stand still'), { anchor: 'end', dy: 18 }); P.text('m', 19.6, c.out.at(-1), L('tích lũy', 'accumulate'), { anchor: 'end', dy: -10 }); return; }
    const P = frame(g, w, H, { x: [0, 16], y: [-6, 12], sx: 4, sy: 4, xl: 't', yl: 'βᵗU₁x' }), ok = isBest(); P.line('dash', 0, 0, 16, 0); const pts = range(0, 16, 16).map(t => [t, cake(c0, t) / c0]).filter(p => p[1] <= 12 && p[1] >= -6); P.curve(ok ? 'main' : 'main red', pts); pts.forEach(p => P.dot(ok ? 'dot' : 'dot red', ...p, 4));
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
