// Gốc: f = x − y²/2, ẋ = y − δx, bắn μ(0) để μ(T) = 0. Phá "term": μ(0) khác. Phá "conc": f = (x² − y²)/2, x ≡ 0 bị đánh bại.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['term', 'conc'];
export const RHO = 0.1, DEL = 0.2, T = 5, KK = RHO + DEL, M0 = (1 - Math.exp(-KK * T)) / KK, TC = 3;
export const mu = (t, m0) => 1 / KK + (m0 - 1 / KK) * Math.exp(KK * t);
/** Trạng thái với ẋ = μ − δx, x(0) = 1 (nghiệm đóng). */
export const state = (t, m0) => { const a = 1 / KK / DEL, b = (m0 - 1 / KK) / (KK + DEL); return a + b * Math.exp(KK * t) + (1 - a - b) * Math.exp(-DEL * t); };
export const loss = m0 => (0.5 * (m0 - M0) ** 2 * (Math.exp((2 * KK - RHO) * T) - 1)) / (2 * KK - RHO);
export const gain = s => 0.75 * s * s * (1 - (Math.PI * Math.PI) / (4 * TC * TC));

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', m0 = M0, s = 0, pv = false;
  const ui = shell(container, {
    labels: { term: { vi: 'Điều kiện cuối μ(T) = 0', en: 'End condition μ(T) = 0' }, conc: { vi: 'M lõm theo x', en: 'M is concave in x' } }, onConditionChange,
    change(k) { name = k ?? 'base'; const a = m0, b = name === 'term' ? 2 : M0; ui.animate(1100, r => { m0 = a + (b - a) * r; s = name === 'conc' ? 1.2 * r : 0; ui.draw(); }); },
  });
  ui.slider({ id: 'm0', name: { vi: 'Giá bóng ban đầu μ(0)', en: 'Initial shadow price μ(0)' }, text: () => `μ(0) = ${num(m0)}`, get: () => m0, set: v => { m0 = Math.abs(v - M0) < 0.006 ? M0 : v; }, bounds: () => [1.8, 3, 0.01], hidden: () => name === 'conc' });
  ui.slider({ id: 's', name: { vi: 'Biên độ của đường khác', en: 'Size of the other path' }, text: () => `s = ${num(s)}`, get: () => s, set: v => { s = v; }, bounds: () => [-2, 2, 0.05], hidden: () => name !== 'conc' });
  ui.button('pv', { vi: 'Đổi μ ↔ λ = e^(−ρt)μ', en: 'Switch μ ↔ λ = e^(−ρt)μ' }, () => { pv = !pv; ui.draw(); }, () => name === 'conc');
  const ok = () => Math.abs(m0 - M0) < 1e-9;
  ui.onDraw(() => {
    if (name === 'conc') { ui.text(`J(0) = 0, J(s) = ${num(gain(s))}.`, L('x = 0 thỏa mọi điều kiện bậc nhất và μ(T) = 0. Nhưng lợi ích lồi theo x, nên đi lệch ra xa mới tốt hơn.', 'x = 0 satisfies every first-order condition and μ(T) = 0. But the payoff is convex in x, so moving away is better.')); ui.conclude([[true, L('H_y = 0, phương trình μ và μ(T) = 0 đều đúng tại x = 0', 'H_y = 0, the μ equation and μ(T) = 0 all hold at x = 0'), ''], [false, '', L('x = 0 không tối ưu', 'x = 0 is not optimal')]]); return; }
    ui.text(`μ(T) = ${num(mu(T, m0))}. ${L('Mất so với tối ưu', 'Loss relative to the optimum')}: ${num(loss(m0))}.`, ok() ? L('Giá bóng về đúng 0 ở cuối kỳ: vốn để lại không còn giá trị, nên đầu tư giảm dần về 0.', 'The shadow price reaches exactly 0 at the end: leftover capital is worthless, so investment falls to 0.') : m0 < M0 ? L('Giá bóng ban đầu quá thấp: về cuối nó âm, tức là đang phá vốn trong khi vốn vẫn có ích.', 'The initial shadow price is too low: it ends negative, so capital is destroyed while it is still useful.') : L('Giá bóng ban đầu quá cao: về cuối vẫn đầu tư, dù vốn sắp vô dụng.', 'The initial shadow price is too high: investment continues at the end although capital is about to become useless.'));
    ui.conclude([[true, L('H_y = 0 và phương trình của μ đúng ở mọi t', 'H_y = 0 and the μ equation hold at every t'), ''], [ok(), L('μ(T) = 0: đường tối ưu', 'μ(T) = 0: the path is optimal'), L('μ(T) ≠ 0: đường không tối ưu', 'μ(T) ≠ 0: the path is not optimal')]]);
  });
  ui.plot(ui.column(), { vi: 'Trạng thái x(t)', en: 'State x(t)' }, [230, 340], (g, w, H) => {
    if (name === 'conc') { const P = frame(g, w, H, { x: [0, TC], y: [-2.2, 2.2], sx: 1, sy: 1, xl: 't', yl: 'x' }); P.line('main red thick', 0, 0, TC, 0); P.curve('main', range(0, TC, 80).map(t => [t, s * Math.sin((Math.PI * t) / (2 * TC))])); return; }
    const P = frame(g, w, H, { x: [0, T], y: [0, 9], sx: 1, sy: 2, xl: 't', yl: 'x' }), c = m => range(0, T, 100).map(t => [t, state(t, m)]).filter(p => p[1] >= 0 && p[1] <= 9); if (!ok()) P.curve('dash', c(M0)); P.curve(ok() ? 'main' : 'main red', c(m0)); P.dot('dot', 0, 1, 5);
  });
  ui.plot(ui.column(), { vi: 'Giá bóng (gốc: đầu tư y = μ), hoặc mục tiêu theo s', en: 'Shadow price (base: investment y = μ), or the objective in s' }, [230, 340], (g, w, H) => {
    if (name === 'conc') { const P = frame(g, w, H, { x: [-2, 2], y: [-0.3, 2.4], sx: 1, sy: 0.5, xl: 's', yl: 'J' }); P.curve('main', range(-2, 2, 80).map(v => [v, gain(v)])); P.dot('dot red', 0, 0, 6); P.dot('dot', s, gain(s), 6); return; }
    const P = frame(g, w, H, { x: [0, T], y: [-3, 4], sx: 1, sy: 1, xl: 't', yl: pv ? 'λ' : 'μ' }), h = t => (pv ? Math.exp(-RHO * t) : 1), c = m => range(0, T, 100).map(t => [t, h(t) * mu(t, m)]).filter(p => p[1] >= -3 && p[1] <= 4);
    for (const m of [2, 2.3, 2.8, 3]) P.curve('faint', c(m)); P.line('dash', 0, 0, T, 0); if (!ok()) P.curve('dash', c(M0)); P.curve(ok() ? 'main' : 'main red', c(m0)); P.dot('hole', T, 0, 6);
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
