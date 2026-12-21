// Chiếc bánh N kỳ, u = ln: kế hoạch từ kỳ 0 và kế hoạch lập lại ở kỳ s. Phá "geo": trọng số b < 1 cho mọi kỳ sau.
// Phá "bound": U = x − βy, kế hoạch hoãn mãi vẫn thỏa đẳng thức Bellman nhưng thu về 0.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['geo', 'bound'];
export const N = 7;
/** Kế hoạch của người ở kỳ s với bánh W: tỉ lệ với trọng số 1, bβ, bβ², … */
export function plan(W, s, b, beta, n = N) { const w = range(0, n - 1 - s, Math.max(1, n - 1 - s)).slice(0, n - s).map(j => (j === 0 ? 1 : b * beta ** j)), S = w.reduce((a, v) => a + v, 0); return w.map(v => (W * v) / S); }
/** Theo kế hoạch của kỳ 0 tới s rồi lập lại. */
export function replan(s, b, beta, n = N) { const p = plan(1, 0, b, beta, n), W = p.slice(s).reduce((a, v) => a + v, 0); return [...p.slice(0, s), ...plan(W, s, b, beta, n)]; }
/** Hoãn tới kỳ m rồi ăn hết: tổng thu tới từng kỳ. */
/* m > 10 nghĩa là không bao giờ ăn. */
export const wait = (m, beta, T) => range(0, T, T).map(t => ({ t, x: t <= m ? beta ** -t : 0, got: t > m ? 1 : 0 }));

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', s = 2, b = 1, beta = 0.9, m = 5;
  const ui = shell(container, {
    labels: { geo: { vi: 'Mục tiêu đệ quy', en: 'Recursive objective' }, bound: { vi: 'U bị chặn', en: 'U is bounded' } }, onConditionChange,
    change(k) { name = k ?? 'base'; const b0 = b, b1 = name === 'geo' ? 0.5 : 1; ui.animate(900, r => { b = b0 + (b1 - b0) * r; if (name === 'bound') m = Math.round(5 + 6 * r); ui.draw(); }); },
  });
  ui.slider({ id: 's', name: { vi: 'Lập lại kế hoạch ở kỳ', en: 'Re-plan at date' }, text: () => `s = ${s}`, get: () => s, set: v => { s = v; }, bounds: () => [0, N - 2, 1], hidden: () => name === 'bound' });
  ui.slider({ id: 'b', name: { vi: 'Trọng số thêm cho tương lai', en: 'Extra weight on the future' }, text: () => `b = ${num(b)}`, get: () => b, set: v => { b = v; }, bounds: () => [0.3, 1, 0.05], hidden: () => name !== 'geo' });
  ui.slider({ id: 'beta', name: { vi: 'Chiết khấu β', en: 'Discounting β' }, text: () => `β = ${num(beta)}`, get: () => beta, set: v => { beta = v; }, bounds: () => [0.7, 1, 0.01], hidden: () => name === 'bound' });
  ui.slider({ id: 'm', name: { vi: 'Hoãn tới kỳ', en: 'Wait until date' }, text: () => (m > 10 ? L('mãi mãi', 'forever') : `${m}`), get: () => m, set: v => { m = v; }, bounds: () => [0, 11, 1], hidden: () => name !== 'bound' });
  const gap = () => { const p = plan(1, 0, b, beta), q = replan(s, b, beta); return Math.max(...p.map((v, i) => Math.abs(v - q[i]))); };
  ui.onDraw(() => {
    if (name === 'bound') { const f = m > 10; ui.text('U = x − βy, β = 0.9, x₀ = 1.', f ? L('Hoãn mãi mãi: đẳng thức Bellman đúng ở mọi kỳ, nhưng tổng thu về bằng 0. Phần dư βᵀV(x_T) luôn bằng 1.', 'Waiting forever: the Bellman equality holds at every date, yet the total earned is 0. The remainder βᵀV(x_T) is always 1.') : L('Hoãn tới một kỳ hữu hạn rồi ăn hết: thu về đúng V*(1) = 1.', 'Waiting until a finite date and then eating everything earns exactly V*(1) = 1.')); ui.conclude([[true, L('Đẳng thức Bellman đúng ở mọi kỳ', 'The Bellman equality holds at every date'), ''], [!f, L('Kế hoạch là tối ưu', 'The plan is optimal'), L('Kế hoạch không tối ưu', 'The plan is not optimal')]]); return; }
    const g = gap(), ok = g < 1e-9; ui.text(`${L('Chênh lệch lớn nhất giữa hai kế hoạch', 'Largest gap between the two plans')}: ${num(g, 3)}.`, ok ? s === 0 ? L('Lập lại ở kỳ 0 thì hiển nhiên không đổi gì. Kéo s sang phải.', 'Re-planning at date 0 changes nothing by definition. Move s to the right.') : L('Người ở kỳ s giữ nguyên kế hoạch: phần đuôi vẫn tối ưu.', 'The person at date s keeps the plan: the tail is still optimal.') : L('Người ở kỳ s ăn nhiều hơn kế hoạch: họ đặt trọng số khác lên hiện tại.', 'The person at date s eats more than planned: they put a different weight on the present.'));
    ui.conclude([[ok, L('Đuôi của kế hoạch tối ưu là tối ưu', 'The tail of the optimal plan is optimal'), L('Đuôi của kế hoạch không còn tối ưu', 'The tail of the plan is no longer optimal')]]);
  });
  ui.plot(ui.column(), { vi: 'Lượng ăn mỗi kỳ (hoặc trạng thái x khi U không bị chặn)', en: 'Eaten each date (or the state x when U is unbounded)' }, [240, 330], (g, w, H) => {
    if (name === 'bound') { const P = frame(g, w, H, { x: [0, 12], y: [0, 3.6], sx: 2, sy: 1, xl: 't', yl: 'x' }), o = wait(m > 10 ? 99 : m, 0.9, 12); P.curve(m > 10 ? 'main red' : 'main', o.map(p => [p.t, p.x])); o.forEach(p => P.dot(m > 10 ? 'dot red' : 'dot', p.t, p.x, 4)); return; }
    const p = plan(1, 0, b, beta), q = replan(s, b, beta), y1 = Math.max(...p, ...q) * 1.15, P = frame(g, w, H, { x: [-0.6, N - 0.4], y: [0, y1], sx: 1, sy: 0.1, xl: 't', yl: 'c' });
    p.forEach((v, t) => { P.line('main thick', t - 0.12, 0, t - 0.12, v); P.dot('dot', t - 0.12, v, 5); }); q.forEach((v, t) => { if (t < s) return; const c = Math.abs(v - p[t]) > 1e-9; P.line(c ? 'main red thick' : 'dash', t + 0.12, 0, t + 0.12, v); P.dot(c ? 'dot red' : 'hole', t + 0.12, v, 5); });
  });
  ui.plot(ui.column(), { vi: 'Bánh còn lại (hoặc tổng thu và phần dư)', en: 'Cake left (or the total earned and the remainder)' }, [220, 330], (g, w, H) => {
    if (name === 'bound') { const P = frame(g, w, H, { x: [0, 12], y: [0, 1.3], sx: 2, sy: 0.5, xl: 'T' }), o = wait(m > 10 ? 99 : m, 0.9, 12); P.curve('main', o.map(p => [p.t, p.got])); P.curve('dash red', o.map(p => [p.t, p.x * 0.9 ** p.t])); P.text('m', 11.8, o.at(-1).got, L('thu về', 'earned'), { anchor: 'end', dy: o.at(-1).got ? -10 : -8 }); P.text('red', 0.3, 1, 'βᵀV(x_T)', { dy: -10 }); return; }
    const left = c => { let x = 1; return [[0, 1], ...c.map((v, i) => [i + 1, (x -= v)])]; }, P = frame(g, w, H, { x: [0, N], y: [0, 1.05], sx: 1, sy: 0.25, xl: 't' }), bad = gap() > 1e-9;
    P.curve('main', left(plan(1, 0, b, beta))); P.curve(bad ? 'main red' : 'dash', left(replan(s, b, beta)).slice(s)); P.line('faint', s, 0, s, 1.05); P.text('m', s, 1, `s = ${s}`, { dx: 6 });
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
