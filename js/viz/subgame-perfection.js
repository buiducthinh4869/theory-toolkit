// Mô hình Dixit: P = 16 − Q, công suất giá 4, chi phí gia nhập F, giải từ cuối về đầu. Trong trạng thái s: c là công suất, k là điều kiện bị phá.
// Phá perfect: hãng mới không thấy công suất. Phá infinity: một người, mỗi kỳ đi tiếp hoặc dừng.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['perfect', 'infinity'];
export const A = 16, R = 4, THREAT = 12;
const cut = (x, a, b) => Math.min(b, Math.max(a, x));
// Phản ứng tốt nhất: hãng cũ có sẵn c (chi phí biên 0 tới c, rồi R); hãng mới trả R cho mọi đơn vị
export const br1 = (q2, c) => cut(c, Math.max(0, (A - R - q2) / 2), Math.max(0, (A - q2) / 2));
export const br2 = q1 => Math.max(0, (A - R - q1) / 2);
// Kỳ 3: cân bằng sau gia nhập, lặp phản ứng tốt nhất (ánh xạ co với hệ số 1/4)
export function post(c) { let q1 = c, q2 = 0; for (let i = 0; i < 60; i++) { q2 = br2(q1); q1 = br1(q2, c); } return [q1, q2]; }
export const profit1 = (c, q1, q2) => (A - q1 - q2) * q1 - R * Math.max(c, q1);
export const profit2 = (q1, q2, F) => (A - R - q1 - q2) * q2 - F;
// Kỳ 2: vào khi và chỉ khi lãi dương. Kỳ 1: lợi nhuận của hãng cũ theo c
export const enters = (c, F) => profit2(...post(c), F) > 1e-9;
export const alone = c => profit1(c, br1(0, c), 0);
export const duopoly = c => profit1(c, ...post(c));
export const value = (c, F) => (enters(c, F) ? duopoly(c) : alone(c));
// Công suất nhỏ nhất ngăn được gia nhập, hoặc null
export function deter(F) { if (!enters(0, F)) return 0; if (enters(12, F)) return null; let a = 0, b = 12; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (enters(m, F)) a = m; else b = m; } return b; }
// SPE: công suất 6 là tốt nhất cả khi một mình lẫn khi có gia nhập; nếu ngăn cần nhiều hơn 6 thì so hai cách
export function best(F) { const d = deter(F); return d > 6 && value(d, F) > value(6, F) ? d : 6; }
// Trò chơi một người: đi tiếp n kỳ rồi dừng. b là hệ số chiết khấu khi mỗi kỳ đi tiếp được (1 − b)b^t; b = null: được 1 chỉ khi không bao giờ dừng
export const plan = (n, b) => (n === Infinity ? 1 : b === null ? 0 : 1 - b ** n);
export const tail = (T, b) => (b === null ? 1 : b ** T);

let K = null;                                       // trạng thái đang vẽ, cho tiêu đề đồ thị
const title = (base, inf) => () => (K === 'infinity' ? L(...inf) : L(...base));
export const mount = simple({
  labels: { perfect: { vi: 'Hãng mới thấy công suất', en: 'The entrant sees the capacity' }, infinity: { vi: 'Liên tục ở vô cực', en: 'Continuity at infinity' } },
  init: { c: 6.4, F: 8, n: 3, b: 0.8 }, broken: { perfect: { c: 6 }, infinity: {} },
  sliders: [['c', { vi: 'Công suất của hãng cũ', en: 'Capacity of the incumbent' }, s => L(`Công suất k = ${num(s.c, 2)}`, `Capacity k = ${num(s.c, 2)}`), 0, 10, 0.05, s => s.k === 'infinity'],
    ['F', { vi: 'Chi phí gia nhập', en: 'Entry cost' }, s => L(`Chi phí gia nhập F = ${num(s.F, 1)}`, `Entry cost F = ${num(s.F, 1)}`), 1, 18, 0.5, s => s.k === 'infinity'],
    ['n', { vi: 'Số kỳ lệch khỏi kế hoạch', en: 'Periods of departure from the plan' }, s => L(`Đi tiếp ${s.n} kỳ`, `Go on for ${s.n}`), 1, 20, 1, s => s.k !== 'infinity'],
    ['b', { vi: 'Hệ số chiết khấu của phiên bản so sánh', en: 'Discount factor of the comparison version' }, s => `β = ${num(s.b, 2)}`, 0.5, 0.95, 0.05, s => s.k !== 'infinity']],
  say(s) {
    K = s.k;
    if (s.k === 'infinity') return [L(`Kế hoạch: dừng ngay ở mọi lịch sử, được 0. Đi tiếp ${s.n} kỳ rồi quay lại kế hoạch: được ${num(plan(s.n, null), 0)}. Không bao giờ dừng: được 1.`, `The plan: stop at once at every history, payoff 0. Go on for ${s.n} periods and return to the plan: payoff ${num(plan(s.n, null), 0)}. Never stop: payoff 1.`),
      L(`Mọi cách lệch hữu hạn đều vô ích, nên không lần kiểm tra nào phát hiện kế hoạch này là dở. Khi có chiết khấu và mỗi kỳ đi tiếp được trả một ít (đường xanh rêu), lợi ích của việc không dừng hiện ra ngay từ lần lệch đầu tiên: ${num(plan(1, s.b), 2)}.`, `Every finite departure is useless, so no check reveals that the plan is bad. With discounting and a small reward for each period of going on (green curve), the gain from never stopping shows up in the very first departure: ${num(plan(1, s.b), 2)}.`),
      [[plan(s.n, null) <= 0, L('Không có lần lệch nào có lợi', 'No one-shot deviation pays'), ''], [false, '', L('Kế hoạch không tối ưu, dù qua mọi kiểm tra một lần lệch', 'The plan is not optimal, although it passes every one-shot test')]]];
    const [q1, q2] = post(s.c), root = Math.sqrt(s.F), cournot = duopoly(0);
    if (s.k) return [L(`Hãng cũ dọa sản xuất ${THREAT} nếu có gia nhập. Hãng mới tin và đứng ngoài. Hãng cũ được ${num(alone(s.c), 2)}. Nhưng với k = ${num(s.c, 2)}, hãng cũ không bao giờ muốn sản xuất quá ${num(br1(0, s.c), 2)}.`, `The incumbent threatens to produce ${THREAT} after entry. The entrant believes it and stays out. The incumbent earns ${num(alone(s.c), 2)}. Yet with k = ${num(s.c, 2)} it would never want to produce more than ${num(br1(0, s.c), 2)}.`),
      L('Hãng mới không thấy k, nên sau gia nhập không có trò chơi con nào bắt đầu, và định nghĩa SPE không kiểm tra lời dọa. Cũng vì không ai thấy k, công suất không thuyết phục được ai: nếu hãng mới vào với sản lượng 4, công suất trên 4 chỉ làm hãng cũ thiệt (đường xanh rêu).', 'The entrant does not see k, so no subgame starts after entry and the definition of SPE does not test the threat. For the same reason capacity persuades nobody: if the entrant comes in with output 4, capacity above 4 only hurts the incumbent (green curve).'),
      [[Math.abs(THREAT - br1(0, s.c)) < 1e-6, '', L('Lời dọa trong SPE không phải phản ứng tốt nhất', 'The threat kept by the SPE is not a best reply')], [false, '', L('Công suất không đổi được quyết định của hãng mới', 'Capacity does not change the decision of the entrant')]]];
    const e = enters(s.c, s.F), d = deter(s.F), o = best(s.F), at = d !== null && d < 6 - 1e-6 ? L(`k từ ${num(d, 2)} đến 6`, `k from ${num(d, 2)} to 6`) : `k = ${num(o, 2)}`;
    return [L(`Nếu có gia nhập: q₁ = ${num(q1, 2)}, q₂ = ${num(q2, 2)}, hãng mới được ${num(profit2(q1, q2, s.F), 2)}, nên ${e ? 'vào' : 'đứng ngoài'}. Hãng cũ được ${num(value(s.c, s.F), 2)}. SPE: ${at}, hãng cũ được ${num(value(o, s.F), 2)}.`, `After entry: q₁ = ${num(q1, 2)}, q₂ = ${num(q2, 2)}, and the entrant gets ${num(profit2(q1, q2, s.F), 2)}, so it ${e ? 'enters' : 'stays out'}. The incumbent earns ${num(value(s.c, s.F), 2)}. SPE: ${at}, with ${num(value(o, s.F), 2)} for the incumbent.`),
      d === 0 ? L('Chi phí gia nhập quá cao: hãng mới không vào, dù công suất bao nhiêu.', 'The entry cost is so high that the entrant stays out whatever the capacity.')
        : !e ? L('Công suất đã trả tiền rồi, nên hãng cũ thật sự muốn sản xuất nhiều khi bị thử. Hãng mới tính trước điều đó: sản lượng còn lại cho nó không vượt mức hòa vốn √F.', 'The capacity is already paid for, so the incumbent really wants to produce a lot if tested. The entrant sees this in advance: the output left for it does not exceed the break-even level √F.')
          : d === null ? L('Không công suất nào ngăn được: sau gia nhập hãng cũ không muốn sản xuất quá 6,67. Tốt nhất là dùng công suất để đi trước như hãng dẫn đầu Stackelberg.', 'No capacity deters entry: after entry the incumbent never wants more than 6.67. The best use of capacity is to lead, as in Stackelberg.')
            : L(`Công suất này chưa đủ: hãng mới vẫn bán được nhiều hơn mức hòa vốn √F. Muốn ngăn cần k ≥ ${num(d, 2)}.`, `This capacity is not enough: the entrant still sells more than the break-even level √F. Deterrence needs k ≥ ${num(d, 2)}.`),
      [[Math.abs(q1 - br1(q2, s.c)) < 1e-6 && Math.abs(q2 - br2(q1)) < 1e-6, L('Mọi kế hoạch sau gia nhập là phản ứng tốt nhất', 'Every plan after entry is a best reply'), ''], [range(0, 12, 240).every(c => value(c, s.F) <= value(o, s.F) + 1e-9), L('Ở SPE không ai có lần lệch nào có lợi', 'At the SPE no one-shot deviation pays'), ''], [value(o, s.F) >= cournot, L(`Cam kết: hãng cũ được không ít hơn Cournot (${num(cournot, 0)})`, `Commitment: the incumbent gets no less than Cournot (${num(cournot, 0)})`), '']]];
  },
  plots: [[title(['Phản ứng tốt nhất sau gia nhập', 'Best replies after entry'], ['Lợi ích khi đi tiếp n kỳ rồi dừng', 'Payoff of going on for n periods, then stopping']), (s, F) => {
    if (s.k === 'infinity') {
      const P = F({ x: [0, 22.5], y: [-0.08, 1.12], sx: 5, sy: 0.5, xl: 'n' }), N = range(0, 20, 20); P.curve('faint', N.map(n => [n, plan(n, s.b)])); for (const n of N) P.dot('dot red', n, plan(n, null), 3);
      P.dot('dot', s.n, plan(s.n, s.b), 5); P.dot('hole red', s.n, plan(s.n, null), 7); P.dot('dot red', 21.6, plan(Infinity, null), 5); P.text('', 21.6, 0.86, 'n = ∞', { anchor: 'end', dx: 8 }); return;
    }
    const P = F({ x: [0, 13.5], y: [0, 9], sx: 4, sy: 2, xl: 'q₁', yl: 'q₂' }), [q1, q2] = post(s.c), y = Math.sqrt(s.F);
    P.line('dash', 0, y, 13.5, y); P.text('', 0.25, y, L('hòa vốn √F', 'break-even √F'), { dy: y > 3.6 ? 16 : -6 });
    P.curve('faint', [[0, br2(0)], [12, br2(12)], [13.5, 0]]); P.curve('main', range(0, 9, 360).map(q => [br1(q, s.c), q]));
    if (s.k) { P.line('main red', THREAT, 0, THREAT, 9); P.text('red', THREAT, 7.6, L('lời dọa', 'threat'), { anchor: 'end', dx: -7 }); P.dot('hole', br1(0, s.c), 0, 6); } else P.dot('dot', q1, q2, 6);
  }], [title(['Lợi nhuận hãng cũ theo công suất, các kỳ sau đã giải', 'Incumbent profit against capacity, later stages solved'], ['Lợi ích còn đổi được sau T kỳ đầu', 'How much payoffs can still change after T periods']), (s, F) => {
    if (s.k === 'infinity') { const P = F({ x: [0, 22], y: [0, 1.12], sx: 5, sy: 0.5, xl: 'T', yl: 'w(T)' }), T = range(0, 20, 80); P.curve('faint', T.map(t => [t, tail(t, s.b)])); P.curve('main red', T.map(t => [t, tail(t, null)])); P.text('', 20, tail(20, s.b), L('có chiết khấu', 'discounted'), { anchor: 'end', dy: -10 }); return; }
    const P = F({ x: [0, 10.2], y: [0, 40], sx: 2, sy: 10, xl: 'k' }), X = range(0, 10, 400);
    if (s.k) { P.curve('faint', X.map(c => [c, profit1(c, br1(4, c), 4)])); P.curve('main red', X.map(c => [c, alone(c)])); P.dot('hole', 4, profit1(4, br1(4, 4), 4), 6); P.dot('dot red', s.c, alone(s.c), 6); P.text('', 0.3, 32.5, L('hãng mới tin lời dọa', 'entrant believes the threat')); P.text('', 0.3, 12.5, L('hãng mới vào, q₂ = 4', 'entrant comes in, q₂ = 4')); return; }
    const d = deter(s.F), o = best(s.F), cour = duopoly(0); P.line('dash', 0, cour, 10.2, cour); P.text('', 10, cour, 'Cournot', { anchor: 'end', dy: 16 });
    const low = X.filter(c => enters(c, s.F)), high = X.filter(c => !enters(c, s.F)); if (d) P.line('dash', d, 0, d, 40);
    P.curve('main', d ? [...low.map(c => [c, value(c, s.F)]), [d, duopoly(d)]] : low.map(c => [c, value(c, s.F)])); P.curve('main', d ? [[d, alone(d)], ...high.map(c => [c, value(c, s.F)])] : high.map(c => [c, value(c, s.F)]));
    P.dot('hole', o, value(o, s.F), 7); P.dot('dot', s.c, value(s.c, s.F), 4.5); P.text('', o, value(o, s.F), 'SPE', { dx: 11, dy: -9 });
  }]],
});
