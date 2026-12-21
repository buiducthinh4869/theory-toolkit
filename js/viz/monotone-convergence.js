// Hội tụ đơn điệu trên mô hình Solow rời rạc k(t+1) = (1−δ)k + λk^α.
// Phá "bị chặn": bỏ khấu hao, dãy tăng mãi. Phá "đơn điệu": k(t+1) = 2k* − k(t), dãy bị chặn nhưng nhảy qua lại.
import { L, frame, num, shell, short } from '../core/vizkit.js';
import { drawCobweb, drawPath, nice, orbit } from '../core/dyn.js';

export const CONDITIONS = ['bounded', 'monotone'];
export const ALPHA = 0.4, LAMBDA = 0.6, T = 30;
export const kstar = d => (LAMBDA / d) ** (1 / (1 - ALPHA));
export const MAPS = {
  base: d => k => (1 - d) * k + LAMBDA * k ** ALPHA,
  bounded: () => k => k + LAMBDA * k ** ALPHA,
  monotone: d => k => 2 * kstar(d) - k,
};
export const path = (name, d, k0) => orbit(MAPS[name](d), k0, T);
// Kiểu đơn điệu của một dãy hữu hạn: 1 tăng, −1 giảm, 0 không đơn điệu.
export const monotoneType = xs => {
  const s = xs.slice(1).map((x, i) => Math.sign(x - xs[i]));
  return s.every(v => v >= 0) ? 1 : s.every(v => v <= 0) ? -1 : 0;
};

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', d = 0.2, k0 = 0.4, steps = T;
  const ui = shell(container, {
    labels: { bounded: { vi: 'Dãy bị chặn', en: 'Bounded sequence' }, monotone: { vi: 'Dãy đơn điệu', en: 'Monotone sequence' } }, onConditionChange,
    change(k) { name = k ?? 'base'; play(); },
  });
  const play = () => ui.animate(2400, s => { steps = Math.max(1, Math.round(T * s)); ui.draw(); });
  let xs = [];
  ui.onDraw(() => {
    xs = path(name, d, k0);
    const ks = kstar(d), last = xs[steps], type = monotoneType(xs.slice(0, steps + 1));
    const kind = type === 1 ? L('tăng', 'increasing') : type === -1 ? L('giảm', 'decreasing') : L('không đơn điệu', 'not monotone');
    ui.text(`k* = ${num(ks)}. k(${steps}) = ${num(last)}. ${L('Dãy', 'The sequence is')} ${kind}.`, {
      base: k0 <= ks ? L('f không giảm và k₀ ≤ k*, nên dãy tăng và không vượt k*. Một dãy tăng bị chặn trên hội tụ về supremum, ở đây là k*.', 'f is nondecreasing and k₀ ≤ k*, so the sequence increases and never passes k*. An increasing sequence bounded above converges to its supremum, here k*.')
        : L('k₀ > k*, nên dãy giảm và không xuống dưới k*. Một dãy giảm bị chặn dưới hội tụ về infimum, ở đây là k*.', 'k₀ > k*, so the sequence decreases and never drops below k*. A decreasing sequence bounded below converges to its infimum, here k*.'),
      bounded: L('Không có khấu hao: mỗi năm vốn tăng ít nhất λk₀ᵅ. Dãy vẫn tăng nhưng không có trần, nên tiến ra vô cùng.', 'No depreciation: capital rises by at least λk₀ᵅ every year. The sequence still increases but has no ceiling, so it goes to infinity.'),
      monotone: L('k(t+1) = 2k* − k(t): dãy bị chặn nhưng nhảy qua lại giữa hai giá trị. Không đơn điệu thì bị chặn không đủ để hội tụ.', 'k(t+1) = 2k* − k(t): the sequence is bounded but alternates between two values. Without monotonicity, boundedness is not enough for convergence.'),
    }[name]);
    ui.conclude([[!ui.broken, L('Dãy hội tụ về k*', 'The sequence converges to k*'), name === 'bounded' ? L('Dãy không hội tụ: tăng ra vô cùng', 'No limit: the sequence goes to infinity') : L('Dãy không hội tụ: có hai giá trị tụ', 'No limit: two accumulation values')]]);
  });
  const top = () => Math.max(...xs.slice(0, steps + 1), kstar(d)) * 1.15;
  const svg = ui.plot(ui.column(), { vi: 'Mạng nhện: k(t+1) theo k(t)', en: 'Cobweb: k(t+1) against k(t)' }, [260, 340], (g, w, H) => {
    const hi = top(), P = frame(g, w, H, { x: [0, hi], y: [0, hi], sx: nice(hi), sy: nice(hi), xl: 'k(t)', yl: 'k(t+1)' });
    drawCobweb(P, MAPS[name](d), xs, [0, hi], { cls: ui.broken ? 'main red' : 'main', steps });
    if (name !== 'bounded') { P.line('dash', kstar(d), 0, kstar(d), kstar(d)); P.text('', kstar(d), 0, 'k*', { dy: -8, dx: 4 }); }
  });
  ui.drag(svg, x => { k0 = Math.max(0.05, Math.min(top() / 1.15, x)); steps = T; });
  ui.plot(ui.column(), { vi: 'Đường thời gian k(t)', en: 'Time path k(t)' }, [200, 340], (g, w, H) => {
    const hi = top(), P = frame(g, w, H, { x: [0, T], y: [0, hi], sx: 10, sy: nice(hi), xl: 't', yl: 'k' });
    if (name !== 'bounded') { P.line('dash', 0, kstar(d), T, kstar(d)); P.text('', T, kstar(d), 'k*', { anchor: 'end', dy: -8 }); }
    drawPath(P, xs.slice(0, steps + 1), ui.broken ? 'main red' : 'main');
  });
  ui.slider({ id: 'k0', name: { vi: 'Vốn ban đầu k₀', en: 'Initial capital k₀' }, text: () => `k₀ = ${num(k0)}`, get: () => k0, set: v => { k0 = v; steps = T; }, bounds: () => [0.05, Math.ceil(kstar(d) * 1.6), 0.05] });
  ui.slider({ id: 'delta', name: { vi: 'Khấu hao δ', en: 'Depreciation δ' }, text: () => `δ = ${short(d)}`, get: () => d, set: v => { d = v; steps = T; }, bounds: () => [0.1, 0.5, 0.01], hidden: () => name === 'bounded' });
  ui.start(); play();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
