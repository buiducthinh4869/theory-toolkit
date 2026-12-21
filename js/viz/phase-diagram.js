// Dựng sơ đồ pha từng bước cho K̇ = q − 1, q̇ = r q − (a − K), rồi dịch a. Phá "mono": F = x − y². Phá "auto": ẋ = 1, ẏ = 2t.
import { L, frame, num, range, shell } from '../core/vizkit.js';
import { path } from '../core/ode.js';

export const CONDITIONS = ['mono', 'auto'];
export const R = 0.5, A0 = 1.5, LAM = (R - Math.sqrt(R * R + 4)) / 2;
export const flow = a => (K, q) => [q - 1, R * q - (a - K)];
export const jump = (a, K = A0 - R) => 1 + LAM * (K - (a - R));

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', step = 6, a = 2;
  const ui = shell(container, {
    labels: { mono: { vi: '∂F/∂y không đổi dấu', en: '∂F/∂y keeps its sign' }, auto: { vi: 'Hệ tự trị', en: 'Autonomous system' } }, onConditionChange,
    change(k) { name = k ?? 'base'; ui.animate(700, () => ui.draw()); },
  });
  ui.slider({ id: 'step', name: { vi: 'Bước dựng', en: 'Construction step' }, text: () => `${step}/6`, get: () => step, set: v => { step = v; if (v < 6) a = A0; else if (a === A0) a = 2; }, bounds: () => [1, 6, 1], hidden: () => name !== 'base' });
  ui.slider({ id: 'a', name: { vi: 'Năng suất a', en: 'Productivity a' }, text: () => `a = ${num(a)}`, get: () => a, set: v => { a = v; step = 6; }, bounds: () => [1, 2.2, 0.05], hidden: () => name !== 'base' });
  const TXT = () => [
    L('Bước 1. K̇ = q − 1 bằng 0 trên đường nằm ngang q = 1.', 'Step 1. K̇ = q − 1 vanishes on the horizontal line q = 1.'), L('Bước 2. Trên đường đó K tăng, dưới đường đó K giảm: gắn mũi tên ngang.', 'Step 2. Above that line K rises, below it K falls: attach horizontal arrows.'),
    L('Bước 3. q̇ = 0 trên đường q = (a − K)/r, dốc xuống.', 'Step 3. q̇ = 0 on the line q = (a − K)/r, which slopes down.'), L('Bước 4. Trên đường đó q tăng, dưới đường đó q giảm: gắn mũi tên dọc.', 'Step 4. Above that line q rises, below it q falls: attach vertical arrows.'),
    L('Bước 5. Mũi tên cho thấy một yên ngựa. Vẽ đường yên ngựa và vài quỹ đạo khác.', 'Step 5. The arrows show a saddle. Draw the saddle path and a few other paths.'), L('Bước 6. Đổi a: chỉ q̇ = 0 dịch chuyển. q nhảy lên đường yên ngựa mới, rồi K điều chỉnh dần.', 'Step 6. Change a: only q̇ = 0 shifts. q jumps to the new saddle path, then K adjusts gradually.')][step - 1];
  ui.onDraw(() => {
    if (name === 'mono') { ui.text('F = x − y².', L('Đường ẋ = 0 gập lại thành hai nhánh. Phía trên nhánh dưới x tăng, phía trên nhánh trên x giảm: không có một quy tắc trên dưới chung.', 'The locus ẋ = 0 folds into two branches. Above the lower branch x rises, above the upper branch x falls: there is no single above-below rule.')); ui.conclude([[false, '', L('Mũi tên không đọc được từ một phía của đường', 'Arrows cannot be read from one side of the locus')]]); return; }
    if (name === 'auto') { ui.text(L('Qua (0; 0) lúc t = 0 và lúc t = 1.', 'Through (0, 0) at t = 0 and at t = 1.'), L('Hướng đi tại một điểm phụ thuộc thời điểm tới đó. Hai quỹ đạo cắt nhau, nên không vẽ được một bản đồ mũi tên cố định.', 'The direction at a point depends on when it is reached. The two paths cross, so no fixed map of arrows can be drawn.')); ui.conclude([[false, '', L('Quỹ đạo cắt nhau', 'Paths cross')]]); return; }
    ui.text(`K* = ${num(a - R)}, q* = 1.${step === 6 ? ` ${L('q nhảy tới', 'q jumps to')} ${num(jump(a))}.` : ''}`, TXT());
    ui.conclude([[true, L('Giao điểm hai đường là trạng thái dừng', 'The loci cross at the steady state'), ''], [true, L('Các quỹ đạo không cắt nhau', 'Paths do not cross'), '']]);
  });
  ui.plot(ui.column(), { vi: 'Mặt phẳng pha', en: 'Phase plane' }, [300, 400], (g, w, H) => {
    if (name === 'mono') {
      const P = frame(g, w, H, { x: [-0.5, 3], y: [-1.8, 1.8], sx: 1, sy: 1, xl: 'x', yl: 'y' }); P.curve('main red', range(-1.73, 1.73, 120).map(y => [y * y, y]));
      for (const x of [0.8, 1.8]) for (const y of [-1.65, -0.6, 0, 0.6, 1.65]) { const s = 0.4 * Math.sign(x - y * y); P.arrow('main', x - s / 2, y, x + s / 2, y); } return;
    }
    if (name === 'auto') { const P = frame(g, w, H, { x: [-2.4, 1.6], y: [-1.5, 3.5], sx: 1, sy: 1, xl: 'x', yl: 'y' }); P.curve('main', range(-1.8, 1.6, 100).map(x => [x, x * x]).filter(p => p[1] <= 3.5)); P.curve('main red', range(-2.4, 1.6, 100).map(x => [x, x * x + 2 * x]).filter(p => p[1] <= 3.5)); P.arrow('main', 0, 0, 0.7, 0); P.arrow('main red', 0, 0, 0.32, 0.64); P.dot('dot', 0, 0, 6); P.text('m', -1.6, 2.56, 't = 0', { dx: 10 }); P.text('red', -2, 0, 't = 1', { dx: 12, dy: 4 }); return; }
    const P = frame(g, w, H, { x: [0, 2.6], y: [0, 2.2], sx: 0.5, sy: 0.5, xl: 'K', yl: 'q' }), q = K => (a - K) / R, box = [0, 2.6, 0, 2.2];
    P.line('main', 0, 1, 2.6, 1); P.text('m', 2.55, 1, 'K̇ = 0', { anchor: 'end', dy: -8 });
    if (step === 6) P.line('dash', A0 - 2.2 * R, 2.2, A0, 0);
    if (step >= 3) { P.line('main', a - 2.2 * R, 2.2, a, 0); P.text('m', a - 2 * R, 2, 'q̇ = 0', { dx: 8, dy: -2 }); }
    for (const [K, y] of [[0.35, 0.45], [0.35, 1.45], [2.2, 0.45], [2.2, 1.55], [1.05, 0.3], [1.25, 1.95]]) { const v = flow(a)(K, y); if (step >= 2) P.arrow('faint', K, y, K + 0.2 * Math.sign(v[0]), y); if (step >= 4) P.arrow('faint', K, y, K, y + 0.2 * Math.sign(v[1])); }
    if (step >= 5) {
      const s = a - R; P.line('main thick', Math.max(0, s + 1.2 / LAM), Math.min(2.2, 1 + LAM * (Math.max(0, s + 1.2 / LAM) - s)), Math.min(2.6, s - 1 / LAM), 1 + LAM * (Math.min(2.6, s - 1 / LAM) - s));
      if (step === 5) for (const p of [[0.2, 1.3], [0.2, 1.9], [2.1, 0.02], [2.4, 0.2]]) P.curve('faint', path(flow(a), p, 0.02, 500, box));
    }
    if (step === 6) { const K = A0 - R, j = jump(a); P.dot('hole', K, 1, 6); if (Math.abs(j - 1) > 0.02) P.arrow('main red', K, 1, K, j); P.dot('dot red', K, j, 6); }
    if (step >= 3) P.dot('dot', a - R, 1, 6);
  });
  ui.plot(ui.column(), { vi: 'Cùng câu chuyện trên một trục (gốc: a đổi tại t = 1)', en: 'The same story along one axis (base: a changes at t = 1)' }, [220, 340], (g, w, H) => {
    if (name !== 'base') { const P = frame(g, w, H, { x: [-1.8, 1.8], y: [-3, 2.5], sx: 1, sy: 1, xl: name === 'mono' ? 'y' : 't', yl: name === 'mono' ? 'F' : 'ẏ' }); P.line('faint', -1.8, 0, 1.8, 0); P.curve('main red', range(-1.8, 1.8, 100).map(y => [y, name === 'mono' ? 1 - y * y : 2 * y]).filter(p => p[1] <= 2.5 && p[1] >= -3)); return; }
    const P = frame(g, w, H, { x: [0, 8], y: [0.2, 2.1], sx: 2, sy: 0.5, xl: 't' }), K0 = A0 - R, s = a - R, K = t => s + (K0 - s) * Math.exp(LAM * (t - 1)), T = range(1, 8, 140);
    P.curve('main', [[0, K0], ...T.map(t => [t, K(t)])]); P.curve('main red', [[0, 1], [1, 1], ...T.map(t => [t, 1 + LAM * (K(t) - s)])]); P.text('m', 7.8, K(7.8), 'K', { dy: -10, anchor: 'end' }); P.text('red', 7.8, 1, 'q', { dy: 18, anchor: 'end' });
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
