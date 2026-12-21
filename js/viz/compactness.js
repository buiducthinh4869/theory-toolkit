// Một dãy trong một tập của ℝ²: x(n) = (1 − 1/n)(cos n, sin n) trong hình tròn đơn vị đóng.
// Dãy con chọn nₖ với góc n mod 2π trong (−1/(2k), 1/(2k)), nên x(nₖ) → (1, 0).
// Phá "đóng": hình tròn mở, giới hạn (1, 0) không thuộc tập. Phá "bị chặn": dải |y| ≤ 1 và x(n) = (n/8, sin n).
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['closed', 'bounded'];
export const K = 8;
export const x = n => [(1 - 1 / n) * Math.cos(n), (1 - 1 / n) * Math.sin(n)];
// Miền vẽ cùng tỉ lệ hai trục, chứa [−r, r]² và mở rộng theo chiều dư.
const fit = (w, H, r) => { const k = (w - 44) / Math.max(1, H - 32); return k > 1 ? { x: [-r * k, r * k], y: [-r, r] } : { x: [-r, r], y: [-r / k, r / k] }; };
export const strip = n => [n / 8, Math.sin(n)];
const ang = n => { const a = n % (2 * Math.PI); return a > Math.PI ? a - 2 * Math.PI : a; };
// Chỉ số tăng ngặt n₁ < n₂ < … với |góc(nₖ)| < 1/(2k).
export function picks(k = K) {
  const out = []; let n = 1;
  for (let j = 1; j <= k; j++) { n++; while (Math.abs(ang(n)) >= 1 / (2 * j)) n++; out.push(n); }
  return out;
}

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', k = K;
  const ui = shell(container, {
    labels: { closed: { vi: 'Tập đóng', en: 'Closed set' }, bounded: { vi: 'Tập bị chặn', en: 'Bounded set' } }, onConditionChange,
    change(c) { name = c ?? 'base'; ui.animate(2400, s => { k = Math.max(1, Math.round(K * s)); ui.draw(); }); },
  });
  const P_ = picks();
  ui.onDraw(() => {
    if (name === 'bounded') {
      ui.text(`x(n) = (n/8; sin n), ${L('dãy của thẻ với trục ngang co 8 lần', 'the card’s sequence with the horizontal axis scaled by 1/8')}. ‖x(${8 * k})‖ ≥ ${num(k, 0)}.`, L('Dải |y| ≤ 1 đóng nhưng không bị chặn. Tọa độ thứ nhất tăng ra vô cùng, nên không dãy con nào hội tụ.', 'The strip |y| ≤ 1 is closed but unbounded. The first coordinate goes to infinity, so no subsequence converges.'));
    } else {
      const n = P_[k - 1], p = x(n), d = Math.hypot(p[0] - 1, p[1]);
      ui.text(`n${k > 9 ? '' : '₀₁₂₃₄₅₆₇₈₉'[k]} = ${n}. ${L('Khoảng cách tới (1, 0)', 'Distance to (1, 0)')}: ${num(d, 4)}.`,
        name === 'base' ? L('Dãy không hội tụ, nhưng dãy con chọn theo góc gần 0 hội tụ về (1, 0), một điểm của hình tròn đóng.', 'The sequence does not converge, but the subsequence with angles near 0 converges to (1, 0), a point of the closed disc.')
          : L('Cùng dãy, nhưng tập là hình tròn mở. Mọi dãy con hội tụ đều về một điểm trên đường tròn, nằm ngoài tập.', 'Same sequence, but the set is the open disc. Every convergent subsequence tends to a point on the circle, outside the set.'));
    }
    ui.conclude([[!ui.broken, L('Có dãy con hội tụ về một điểm của tập', 'Some subsequence converges to a point of the set'), name === 'bounded' ? L('Không dãy con nào hội tụ', 'No subsequence converges') : L('Dãy con hội tụ ra ngoài tập', 'The subsequence converges outside the set')]]);
  });
  ui.plot(ui.column(), { vi: 'Tập, dãy x(n) và dãy con x(nₖ)', en: 'The set, the sequence x(n) and the subsequence x(nₖ)' }, [260, 340], (g, w, H) => {
    if (name === 'bounded') {
      const P = frame(g, w, H, { x: [-0.5, 13], y: [-2.2, 2.2], sx: 2, sy: 1 });
      P.poly([[-0.5, -1], [13, -1], [13, 1], [-0.5, 1]]); P.line('main', -0.5, 1, 13, 1); P.line('main', -0.5, -1, 13, -1);
      for (let n = 1; n <= 8 * k + 8 && n / 8 <= 13; n++) P.dot('dot red', ...strip(n), 2.4);
      return;
    }
    const P = frame(g, w, H, { ...fit(w, H, 1.15), sx: 0.5, sy: 0.5 });
    const circ = range(0, 2 * Math.PI, 120).map(t => [Math.cos(t), Math.sin(t)]);
    P.poly(circ); P.curve(name === 'closed' ? 'dash red' : 'main', circ);
    for (let n = 1; n <= 400; n++) P.dot('hole', ...x(n), 1.6);
    const sub = P_.slice(0, k).map(x);
    P.curve('faint', sub); sub.forEach(p => P.dot('dot', ...p, 3.5));
    P.dot(name === 'closed' ? 'hole red' : 'dot', 1, 0, 6);
  });
  ui.plot(ui.column(), { vi: 'Khoảng cách tới giới hạn ứng viên theo k', en: 'Distance to the candidate limit against k' }, [200, 340], (g, w, H) => {
    if (name === 'bounded') {
      const P = frame(g, w, H, { x: [0, K + 1], y: [0, 12], sx: 2, sy: 4, xl: 'k', yl: '‖x‖' });
      const pts = Array.from({ length: k }, (_, i) => [i + 1, Math.hypot(...strip(8 * (i + 1)))]);
      P.curve('main red', pts); pts.forEach(p => P.dot('dot red', ...p, 3.5));
      return;
    }
    const P = frame(g, w, H, { x: [0, K + 1], y: [0, 0.6], sx: 2, sy: 0.2, xl: 'k' });
    const pts = P_.slice(0, k).map((n, i) => { const p = x(n); return [i + 1, Math.hypot(p[0] - 1, p[1])]; });
    P.curve('dash', P_.slice(0, k).map((n, i) => [i + 1, 1 / (2 * (i + 1)) + 1 / n]));   // cận |góc| + 1/n ≤ 1/(2k) + 1/nₖ
    P.curve(name === 'closed' ? 'main red' : 'main', pts); pts.forEach(p => P.dot(name === 'closed' ? 'dot red' : 'dot', ...p, 3.5));
  });
  ui.slider({ id: 'k', name: { vi: 'Số số hạng của dãy con', en: 'Terms of the subsequence' }, text: () => `k = ${k}`, get: () => k, set: v => { k = v; }, bounds: () => [1, K, 1] });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
