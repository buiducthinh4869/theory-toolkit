// Mục tiêu theo x tại tham số t, và nghiệm theo t. Gốc: −(x − t)² hoặc exp của nó: ID mất, SCP còn, nghiệm không đổi.
// Phá SCP: đỉnh 4t(1 − t). Phá QSM: hai hàng hóa thay thế trên {0, 1}².
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['scp', 'qsm'];
export const peak = t => 4 * t * (1 - t);
export const raw = (x, t) => -8 * (x - t) ** 2;
export const f = { base: raw, scp: (x, t) => -8 * (x - peak(t)) ** 2, qsm: ([a, b], t) => (1 + t) * a + 1.5 * b - 10 * a * b };
export const BUNDLES = [[0, 0], [0, 1], [1, 0], [1, 1]];
export const argBundle = t => BUNDLES.reduce((m, b) => (f.qsm(b, t) > f.qsm(m, t) + 1e-12 ? b : m));

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', t = 0.3, exp = false;
  const ui = shell(container, {
    labels: { scp: 'Single crossing', qsm: 'Quasisupermodular' }, onConditionChange,
    change(k) { name = k ?? 'base'; ui.animate(2000, s => { t = name === 'base' ? 0.2 + 0.4 * s : 0.15 + 0.8 * s; ui.draw(); }); },
  });
  ui.slider({ id: 't', name: { vi: 'Tham số t', en: 'Parameter t' }, text: () => `t = ${num(t)}`, get: () => t, set: v => { t = v; }, bounds: () => [0, 1, 0.01] });
  ui.button('exp', { vi: 'Đổi f thành exp(f)', en: 'Replace f by exp(f)' }, () => { exp = !exp; ui.draw(); }, () => name === 'qsm');
  const g = (x, s) => { const v = f[name === 'scp' ? 'scp' : 'base'](x, s); return exp ? Math.exp(v) : v; };
  const X = [0.3, 0.7];
  ui.onDraw(() => {
    if (name === 'qsm') {
      const b = argBundle(t); ui.text(`${L('Giỏ tối ưu', 'Optimal bundle')}: (${b.join('; ')}).`, L('Hai hàng hóa thay thế nhau. Khi t tăng, hàng 1 hấp dẫn hơn và đẩy hàng 2 ra: giỏ đi từ (0; 1) sang (1; 0), không phải đi lên.', 'The two goods are substitutes. As t rises, good 1 becomes more attractive and pushes good 2 out: the bundle goes from (0, 1) to (1, 0), which is not an increase.'));
      ui.conclude([[false, '', L('Tập nghiệm không tăng theo t', 'The solution set is not increasing in t')]]); return;
    }
    const d = g(X[1], t) - g(X[0], t), m = name === 'scp' ? peak(t) : t;
    ui.text(`x*(t) = ${num(m)}. ${L('Hiệu', 'Difference')} f(0,7) − f(0,3) = ${num(Math.abs(d) < 5e-3 ? 0 : d)}.`.replace('0,7', L('0,7', '0.7')).replace('0,3', L('0,3', '0.3')),
      name === 'scp' ? L('Hiệu cắt số không hai lần: từ dưới lên rồi từ trên xuống. Nghiệm tăng rồi quay lại.', 'The difference crosses zero twice: from below and then from above. The solution rises and then comes back.')
        : exp ? L('Sau khi lấy exp, hiệu không còn tăng theo t ở mọi nơi (ID mất), nhưng vẫn chỉ cắt số không một lần, và nghiệm không đổi.', 'After taking exp, the difference no longer rises in t everywhere (ID is lost), but it still crosses zero only once, and the solution is unchanged.') : L('Hiệu tăng theo t (ID), nên cắt số không một lần từ dưới lên. Bấm nút để lấy exp.', 'The difference rises in t (ID), so it crosses zero once from below. Press the button to take exp.'));
    ui.conclude([[name === 'base', L('Tập nghiệm tăng theo t', 'The solution set increases in t'), L('Tập nghiệm không tăng theo t', 'The solution set is not increasing in t')]]);
  });
  ui.plot(ui.column(), { vi: 'Mục tiêu tại t', en: 'Objective at t' }, [260, 340], (G, w, H) => {
    if (name === 'qsm') {
      const P = frame(G, w, H, { x: [-0.3, 1.45], y: [-0.35, 1.35], sx: 1, sy: 1, xl: 'x₁', yl: 'x₂' }), b = argBundle(t);
      BUNDLES.forEach(z => { const on = z === b; P.dot(on ? 'dot red' : 'hole', ...z, on ? 9 : 6); P.text(on ? 'red' : 'm', ...z, `f = ${num(f.qsm(z, t), 1)}`, { dx: 12, dy: -10 }); }); P.arrow('dash', 0.06, 0.94, 0.92, 0.08); return;
    }
    const P = frame(G, w, H, { x: [0, 1], y: exp ? [-0.05, 1.15] : [-8, 1], sx: 0.2, sy: exp ? 0.5 : 2, xl: 'x', yl: 'f' }), m = name === 'scp' ? peak(t) : t, c = name === 'scp' ? 'main red' : 'main';
    P.curve(c, range(0, 1, 160).map(x => [x, g(x, t)])); X.forEach(x => P.dot('hole', x, g(x, t), 5)); P.line('dash', m, exp ? -0.05 : -8, m, g(m, t)); P.dot(name === 'scp' ? 'dot red' : 'dot', m, g(m, t), 7);
  });
  ui.plot(ui.column(), { vi: 'Nghiệm theo t', en: 'Solution against t' }, [200, 340], (G, w, H) => {
    if (name === 'qsm') {
      const P = frame(G, w, H, { x: [0, 1], y: [-0.2, 2.4], sx: 0.2, sy: 0.5, xl: 't', yl: 'f' }); P.line('main', 0, 1, 1, 2); P.line('main', 0, 1.5, 1, 1.5); P.text('m', 1, 2, '(1; 0)', { dx: -6, dy: -8, anchor: 'end' }); P.text('m', 0, 1.5, '(0; 1)', { dx: 8, dy: -8 });
      P.line('faint', t, -0.2, t, 2.4); P.dot('dot red', t, f.qsm(argBundle(t), t), 6); return;
    }
    const P = frame(G, w, H, { x: [0, 1], y: [0, 1.05], sx: 0.2, sy: 0.2, xl: 't', yl: 'x*' }), h = name === 'scp' ? peak : s => s;
    P.curve(name === 'scp' ? 'main red' : 'main', range(0, 1, 120).map(s => [s, h(s)])); P.dot('dot', t, h(t), 6);
  });
  ui.plot(ui.column(), { vi: 'Hiệu f(x′, t) − f(x, t) theo t', en: 'Difference f(x′, t) − f(x, t) against t' }, [170, 340], (G, w, H) => {
    if (name === 'qsm') { const P = frame(G, w, H, { x: [0, 1], y: [-10, 3], sx: 0.2, sy: 5, xl: 't' }); P.line('faint', 0, 0, 1, 0); P.line('main', 0, 1, 1, 2); P.line('main red', 0, -9, 1, -8); P.text('m', 1, 2, L('hàng 1 khi x₂ = 0', 'good 1 when x₂ = 0'), { dx: -6, dy: 22, anchor: 'end' }); P.text('red', 1, -8, L('hàng 1 khi x₂ = 1', 'good 1 when x₂ = 1'), { dx: -6, dy: -10, anchor: 'end' }); return; }
    const P = frame(G, w, H, { x: [0, 1], y: exp ? [-0.9, 0.9] : [-4, 4], sx: 0.2, sy: exp ? 0.5 : 2, xl: 't' }); P.line('faint', 0, 0, 1, 0);
    P.curve(name === 'scp' ? 'main red' : 'main', range(0, 1, 160).map(s => [s, g(X[1], s) - g(X[0], s)])); P.dot('dot', t, g(X[1], t) - g(X[0], t), 5);
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
