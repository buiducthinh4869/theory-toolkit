// Bắn từ (k₀, c₀): k₀ cho trước, c₀ kéo được. Gốc: yên ngựa. "few": nguồn, không c₀ nào hội tụ. "many": hố, mọi c₀ đều hội tụ.
import { L, frame, num, range, shell } from '../core/vizkit.js';
import { field, path } from '../core/ode.js';

export const CONDITIONS = ['few', 'many'];
export const MAT = { base: [[0.5, -1], [-1, 0]], few: [[0.5, -1], [1, 0.3]], many: [[-0.5, -1], [1, -0.3]] };
export const F = A => (k, c) => [A[0][0] * k + A[0][1] * c, A[1][0] * k + A[1][1] * c];
export const lamS = (0.5 - Math.sqrt(4.25)) / 2, slope = 0.5 - lamS;      // E^s: c = slope·k
export const K0 = -1.2;

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', c0 = -0.6;
  const ui = shell(container, {
    labels: { few: { vi: 'Đủ hướng ổn định', en: 'Enough stable directions' }, many: { vi: 'Không thừa hướng ổn định', en: 'No surplus of stable directions' } }, onConditionChange,
    change(k) { name = k ?? 'base'; ui.animate(1200, s => { c0 = -0.6 + 0.9 * Math.sin(Math.PI * s) * (name === 'base' ? 0 : 1); ui.draw(); }); },
  });
  ui.slider({ id: 'c0', name: { vi: 'Biến nhảy c(0)', en: 'Jump variable c(0)' }, text: () => `c(0) = ${num(c0)}`, get: () => c0, set: v => { c0 = v; }, bounds: () => [-2.4, 1.6, 0.01] });
  ui.button('hit', { vi: 'Nhảy lên đường yên ngựa', en: 'Jump to the saddle path' }, () => { const a = c0; ui.animate(700, s => { c0 = a + (slope * K0 - a) * s; ui.draw(); }); }, () => name !== 'base');
  const hit = () => name === 'many' || (name === 'base' && Math.abs(c0 - slope * K0) < 0.004);
  ui.onDraw(() => {
    const ok = hit();
    ui.text(`k(0) = ${num(K0)}, c(0) = ${num(c0)}. m = ${name === 'base' ? 1 : name === 'few' ? 0 : 2}, p = 1.`,
      name === 'few' ? L('Không có hướng nào hút vào. Dù chọn c(0) thế nào, quỹ đạo cũng rời xa.', 'No direction pulls in. Whatever c(0) is chosen, the path moves away.') : name === 'many' ? L('Mọi hướng đều hút vào. Mọi c(0) đều hội tụ, nên mô hình không xác định được c(0).', 'Every direction pulls in. Every c(0) converges, so the model does not determine c(0).')
        : ok ? L('c(0) nằm đúng trên đường yên ngựa: quỹ đạo về trạng thái dừng.', 'c(0) lies exactly on the saddle path: the path reaches the steady state.') : L('c(0) lệch khỏi đường yên ngựa. Quỹ đạo tới gần rồi bị đẩy ra. Kéo c(0), hoặc bấm nút.', 'c(0) is off the saddle path. The path comes closer and is then pushed away. Move c(0), or press the button.'));
    ui.conclude([[name === 'base', L('Có đúng một c(0) cho hội tụ', 'Exactly one c(0) gives convergence'), name === 'few' ? L('Không c(0) nào cho hội tụ', 'No c(0) gives convergence') : L('Vô số c(0) cho hội tụ', 'Infinitely many c(0) give convergence')], [ok, L('Quỹ đạo này về trạng thái dừng', 'This path goes to the steady state'), L('Quỹ đạo này rời xa', 'This path moves away')]]);
  });
  const sol = () => { const f = F(MAT[name]); if (name === 'base' && hit()) return range(0, 8, 200).map(t => [K0 * Math.exp(lamS * t), slope * K0 * Math.exp(lamS * t)]); return path(f, [K0, c0], 0.02, 900, [-3, 3, -3, 3]); };
  const svg = ui.plot(ui.column(), { vi: 'Mặt phẳng (k, c): kéo điểm đầu theo chiều dọc', en: 'The (k, c) plane: drag the start vertically' }, [290, 370], (g, w, H) => {
    const X = [-2.6, 2.6], Y = [-2.6, 2.6], P = frame(g, w, H, { x: X, y: Y, sx: 1, sy: 1, xl: 'k', yl: 'c' }), f = F(MAT[name]);
    field(P, f, X, Y, 11); P.line('dash', K0, -2.6, K0, 2.6);
    if (name === 'base') { const u = 0.5 - (0.5 + Math.sqrt(4.25)) / 2, r = 2.6 / slope; P.line('main', -r, -2.6, r, 2.6); P.line('faint', -2.6, -2.6 * u, 2.6, 2.6 * u); P.text('m', r, 2.6, 'Eˢ', { dx: -20, dy: 16 }); P.dot('hole', K0, slope * K0, 6); }
    else [-1.8, -1, 0.4, 1.2].forEach(c => P.curve('faint', path(f, [K0, c], 0.02, 900, [...X, ...Y])));
    P.curve(hit() && name === 'base' ? 'main thick' : 'main red thick', sol().filter(p => Math.abs(p[0]) <= 2.6 && Math.abs(p[1]) <= 2.6)); P.dot('dot', K0, c0, 7); P.dot('hole', 0, 0, 5);
  });
  ui.drag(svg, (k, c) => { c0 = Math.max(-2.4, Math.min(1.6, c)); if (name === 'base' && Math.abs(c0 - slope * K0) < 0.05) c0 = slope * K0; });
  ui.plot(ui.column(), { vi: 'Khoảng cách tới trạng thái dừng theo thời gian', en: 'Distance to the steady state over time' }, [220, 340], (g, w, H) => {
    const P = frame(g, w, H, { x: [0, 8], y: [0, 3], sx: 2, sy: 1, xl: 't' }), o = sol(), dt = name === 'base' && hit() ? 0.04 : 0.02;
    P.curve(hit() && name === 'base' ? 'main' : 'main red', o.map((p, i) => [i * dt, Math.hypot(...p)]).filter(p => p[0] <= 8 && p[1] <= 3));
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
