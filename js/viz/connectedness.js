// Dư cầu z(p) và mức c. Phá: khe trong miền; bước nhảy.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['dom', 'cont'];
export const z = p => 1.2 / p - 0.9 - 0.25 * Math.sin(4 * p);
export const root = (f, a, b, c) => { for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) > c) a = m; else b = m; } return (a + b) / 2; };
const jump = p => (p <= 1.4 ? 1.1 - 0.4 * p : -0.2 - 0.15 * p);
export const mount = simple({
  labels: { dom: { vi: 'Miền liên thông', en: 'Connected domain' }, cont: { vi: 'z liên tục', en: 'z is continuous' } }, init: { c: 0 }, broken: { dom: { c: 0 }, cont: { c: 0 } },
  sliders: [['c', { vi: 'Mức c', en: 'Level c' }, s => `c = ${num(s.c)}`, -0.3, 1.2, 0.05, s => s.k]],
  say(s) {
    const p = root(z, 0.4, 3, s.c);
    return [s.k ? L('Không có p với z(p) = 0.', 'No p has z(p) = 0.') : `z(p) = ${num(s.c)} ${L('tại', 'at')} p ≈ ${num(p, 3)}.`, s.k === 'dom' ? L('Các mức giá quanh nghiệm bị cấm. z liên tục trên phần còn lại nhưng nhảy qua 0 trong khe.', 'Prices around the solution are ruled out. z is continuous on what remains but passes 0 inside the gap.') : s.k ? L('Mọi người cùng ngừng mua ở một mức giá. Dư cầu chuyển thẳng từ dương sang âm.', 'Everybody stops buying at the same price. Excess demand goes straight from positive to negative.') : L('Dư cầu dương ở giá thấp, âm ở giá cao, và liên tục trên một khoảng: phải đi qua mọi mức ở giữa.', 'Excess demand is positive at low prices, negative at high ones, and continuous on an interval: it must pass every level in between.'),
      [[!s.k, L('Có giá cân bằng', 'A market-clearing price exists'), L('Không có giá cân bằng', 'No market-clearing price')]]];
  },
  plots: [[{ vi: 'Dư cầu z(p)', en: 'Excess demand z(p)' }, (s, F) => {
    const P = F({ x: [0, 3], y: [-1, 2], sx: 1, sy: 1, xl: 'p', yl: 'z' }), c = s.k ? 'main red' : 'main', p = root(z, 0.4, 3, s.c); P.line('dash', 0, s.c, 3, s.c);
    const g = s.k === 'cont' ? jump : z, [a, b] = s.k === 'dom' ? [p - 0.3, p + 0.3] : [1.4, 1.4]; if (!s.k) { P.curve(c, range(0.4, 3, 200).map(x => [x, z(x)])); P.dot('dot', p, s.c); return; }
    P.curve(c, range(0.4, a, 100).map(x => [x, g(x)])); P.curve(c, range(b + 1e-6, 3, 100).map(x => [x, g(x)])); P.dot('dot red', a, g(a), 5); P.dot(s.k === 'cont' ? 'hole red' : 'dot red', b, g(b + 1e-6), 5);
  }], [{ vi: 'Tập các giá trị z đạt được', en: 'The set of values z attains' }, (s, F) => { const P = F({ x: [0, 1], y: [-1, 2], sx: 1, sy: 1, yl: 'z' }), p = root(z, 0.4, 3, 0); if (!s.k) P.line('main thick', 0.5, Math.min(...range(0.4, 3, 300).map(z)), 0.5, 2); else { const g = s.k === 'cont' ? jump : z, [a, b] = s.k === 'dom' ? [p - 0.3, p + 0.3] : [1.4, 1.4001], lo = range(b, 3, 200).map(g), hi = range(0.4, a, 200).map(g); P.line('main red thick', 0.5, Math.min(...hi), 0.5, Math.min(2, Math.max(...hi))); P.line('main red thick', 0.5, Math.min(...lo), 0.5, Math.max(...lo)); } P.line('dash', 0, s.c, 1, s.c); }]],
});
