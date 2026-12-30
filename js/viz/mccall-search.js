// Tìm việc tuần tự: mỗi kỳ một đề nghị lương, nhận là giữ mãi. Mọi giá trị tính theo thu nhập đều mỗi kỳ, tức nhân với 1 − β.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['learn', 'discount'];
// F đều trên [1 − s, 1 + s]: lợi ích kỳ vọng của một đề nghị nữa, h(R) = E(w − R)⁺, và xác suất nhận
export const gain = (R, s) => R <= 1 - s ? 1 - R : R >= 1 + s ? 0 : (1 + s - R) ** 2 / (4 * s);
export const accept = (R, s) => Math.min(1, Math.max(0, (1 + s - R) / (2 * s)));
const root = (f, a, b) => { for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (f(c) < 0) a = c; else b = c; } return (a + b) / 2; };
export const reserve = (b, be, s) => be >= 1 ? 1 + s : root(R => (1 - be) * (R - b) - be * gain(R, s), Math.min(b, 0) - 1, 1 + s + Math.max(0, b));
// Học về F, b = 0: thị trường I luôn trả 1; thị trường II trả 2 hoặc 10, xác suất bằng nhau. Một đề nghị là đủ để biết đang ở đâu
const G1 = R => Math.max(0, 1 - R), G2 = R => (Math.max(0, 2 - R) + Math.max(0, 10 - R)) / 2;
export const learnR = be => [G1, G2].map(g => root(R => (1 - be) * R - be * g(R), 0, 10));
export const accepted = (k, be) => { const [a, c] = learnR(be); return [[1, a], [2, c], [10, c]].filter(([w, r]) => w >= r).map(([w]) => w); };
export const mount = simple({
  labels: { learn: { vi: 'Biết phân phối lương F', en: 'The wage distribution F is known' }, discount: { vi: 'Chờ có giá: β < 1', en: 'Waiting is costly: β < 1' } },
  init: { b: 0.4, be: 0.95, s: 0.6 }, broken: { learn: { be: 0.9 }, discount: { be: 1 } },
  sliders: [['b', { vi: 'Thu nhập khi thất nghiệp', en: 'Income when unemployed' }, s => L(`Thu nhập khi thất nghiệp b = ${num(s.b, 2)}`, `Unemployment income b = ${num(s.b, 2)}`), 0, 1, 0.05, s => s.k === 'learn'],
    ['be', { vi: 'Hệ số chiết khấu', en: 'Discount factor' }, s => L(`Hệ số chiết khấu β = ${num(s.be, 2)}`, `Discount factor β = ${num(s.be, 2)}`), 0.5, 0.99, 0.01, s => s.k === 'discount'],
    ['s', { vi: 'Độ phân tán của lương', en: 'Spread of wages' }, s => L(`Lương đều trên 1 ± ${num(s.s, 2)}`, `Wages uniform on 1 ± ${num(s.s, 2)}`), 0.1, 1, 0.05, s => s.k === 'learn']],
  say(s) {
    if (s.k === 'learn') {
      const [a, c] = learnR(s.be), ok = accepted('learn', s.be);
      return [L(`Thị trường I luôn trả 1: đáng chờ nếu lương dưới ${num(a, 2)}. Thị trường II trả 2 hoặc 10: đáng chờ nếu lương dưới ${num(c, 2)}.`, `Market I always pays 1: waiting is worth it below ${num(a, 2)}. Market II pays 2 or 10: waiting is worth it below ${num(c, 2)}.`),
        L('Đề nghị 1 báo tin xấu về tương lai nên được nhận. Đề nghị 2 cao hơn nhưng báo rằng 10 đang có thể tới, nên bị từ chối. Giá trị của việc chờ thay đổi theo đề nghị.', 'An offer of 1 is bad news about the future, so it is accepted. An offer of 2 is higher but says that 10 may be next, so it is rejected. The value of waiting changes with the offer.'),
        [[ok.includes(2), L('Quy tắc tối ưu là một mức lương bảo lưu', 'The best rule is a reservation wage'), L('Nhận 1, từ chối 2, nhận 10: không có mức lương bảo lưu', 'Accept 1, reject 2, accept 10: there is no reservation wage')], [true, L('Người tìm việc sẽ có việc, với xác suất 1', 'The searcher finds a job with probability 1'), '']]];
    }
    const R = reserve(s.b, s.be, s.s), q = accept(R, s.s), never = q < 1e-9, zero = s.k === 'discount' || never;
    return [zero ? L(`Lương bảo lưu R = ${num(R, 3)}, bằng mức lương cao nhất. Xác suất nhận một đề nghị: 0.`, `Reservation wage R = ${num(R, 3)}, the highest wage. Probability of accepting an offer: 0.`) : L(`Lương bảo lưu R = ${num(R, 3)}. Xác suất nhận một đề nghị: ${num(q, 3)}. Trung bình cần ${num(1 / q, 1)} đề nghị.`, `Reservation wage R = ${num(R, 3)}. Probability of accepting an offer: ${num(q, 3)}. On average ${num(1 / q, 1)} offers are needed.`),
      s.k ? L('Chờ không mất gì, nên lúc nào cũng đáng chờ một đề nghị cao hơn. Quy tắc giới hạn chỉ nhận mức cao nhất, mà mức đó có xác suất 0. Chờ mãi thì không bao giờ có việc.', 'Waiting costs nothing, so it always pays to wait for a higher offer. The limiting rule accepts only the top wage, which has probability 0. Waiting forever means never having a job.')
        : L('Bên trái: nhận cho w, chờ cho cùng một số dù đề nghị là gì, nên hai đường cắt nhau đúng một lần. Bên phải: R là chỗ cái giá của việc chờ thêm một kỳ bằng lợi ích kỳ vọng. Lương phân tán hơn nâng đường lợi ích.', 'Left: accepting pays w, waiting pays the same number whatever the offer, so the lines cross exactly once. Right: R is where the cost of waiting one more period equals its expected gain. More dispersed wages raise the gain curve.'),
      [[!zero, L('Quy tắc tối ưu là một mức lương bảo lưu', 'The best rule is a reservation wage'), L('Không có quy tắc nào là tốt nhất', 'No rule is best')], [!zero, L('Thời gian tìm việc trung bình hữu hạn', 'Expected search time is finite'), L('Càng kén càng tốt, nên không bao giờ nhận việc', 'Choosier is always better, so no job is ever accepted')]]];
  },
  plots: [[{ vi: 'Giá trị mỗi kỳ theo đề nghị w (liền: nhận; đứt: chờ)', en: 'Value per period by offer w (solid: accept; dashed: wait)' }, (s, F) => {
    if (s.k === 'learn') { const P = F({ x: [0, 11], y: [0, 11], sx: 2, sy: 2, xl: 'w' }), [a, c] = learnR(s.be), v = [[1, a], [2, c], [10, c]]; P.curve('main', [[0, 0], [11, 11]]); for (const [w, r] of v) { P.line(w >= r ? 'dash' : 'faint red', w, w, w, r); P.dot(w >= r ? 'dot' : 'dot red', w, w, 5); P.dot('hole', w, r, 5); } P.text('', 6.2, 4.4, L('chấm đặc: nhận', 'solid dot: accept')); P.text('', 6.2, 3.4, L('chấm rỗng: chờ', 'hollow dot: wait')); return; }
    const P = F({ x: [0, 2.25], y: [0, 2.25], sx: 0.5, sy: 0.5, xl: 'w' }), R = reserve(s.b, s.be, s.s), a = 1 - s.s, d = 1 + s.s; if (R < d) P.poly([[Math.max(R, a), 0], [Math.max(R, a), 2.25], [d, 2.25], [d, 0]]);
    P.line('faint', 0, 0, 2.25, 2.25); P.curve('main', [[a, a], [d, d]]); P.curve(s.k ? 'main red' : 'dash', [[0, R], [2.25, R]]); P.dot(s.k ? 'dot red' : 'dot', R, R, 5); P.text('', 0.05, R, 'R', { dy: -8 });
  }], [{ vi: 'Theo mức R (liền: giá của việc chờ; mảnh: lợi ích kỳ vọng)', en: 'Against R (solid: cost of waiting; thin: expected gain)' }, (s, F) => {
    if (s.k === 'learn') { const P = F({ x: [0, 11], y: [0, 6], sx: 2, sy: 1, xl: 'R' }), X = range(0, 11, 220), r = learnR(s.be); P.curve('faint', X.map(x => [x, s.be * G1(x)])); P.curve('faint', X.map(x => [x, s.be * G2(x)])); P.curve('main', X.map(x => [x, (1 - s.be) * x])); r.forEach((x, i) => { P.dot('dot red', x, (1 - s.be) * x, 5); P.text('', x, (1 - s.be) * x, i ? 'II' : 'I', { dy: -10, dx: 4 }); }); return; }
    const top = 0.5, P = F({ x: [0, 2.25], y: [0, top], sx: 0.5, sy: 0.1, xl: 'R' }), X = range(0, 2.25, 200), R = reserve(s.b, s.be, s.s), y = (1 - s.be) * (R - s.b); P.curve('faint', X.map(x => [x, s.be * gain(x, s.s)])); P.curve(s.k ? 'main red' : 'main', X.map(x => [x, (1 - s.be) * (x - s.b)]).filter(q => q[1] >= -1e-9)); P.dot(s.k ? 'dot red' : 'dot', R, y, 5); P.text('', R, y, 'R', { dy: -10 });
  }]],
});
