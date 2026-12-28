// Công viên: w_i = θ_i k − k²/4, hai người, k* = θ1 + θ2. Khoản pivot (z − θ2)²/4. Phá: nộp t mất t + a·t²; hoặc trả lại đều tổng số tiền thu được.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['quasi', 'budget'];
export const w = (k, th) => th * k - k * k / 4;
export const decide = (a, b) => a + b;                                                    // max (a + b)k − k²/2
export const pivot = (own, other) => w(2 * other, other) - w(decide(own, other), other);  // W₋ᵢ đạt tại k = 2θⱼ
export const paid = (k, z, o) => pivot(z, o) - (k === 'budget' ? (pivot(z, o) + pivot(o, z)) / 2 : 0);
export const payoff = (s, z, o, th = s.x) => { const t = paid(s.k, z, o); return w(decide(z, o), th) - t - (s.k === 'quasi' ? s.a * t * t : 0); };
export function best(s, o, th = s.x) { const f = z => payoff(s, z, o, th); let a = 0, b = 1; for (let i = 0; i < 60; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (f(c) >= f(d)) b = d; else a = c; } return (a + b) / 2; }  // mục tiêu lõm theo z
export const mount = simple({
  labels: { quasi: { vi: 'Lợi ích tựa tuyến tính', en: 'Quasilinear utility' }, budget: { vi: 'Không đòi ngân sách cân bằng', en: 'No budget balance required' } },
  init: { x: 0.8, y: 0.3, a: 2 }, broken: { quasi: { x: 1, y: 0 }, budget: { x: 0.6, y: 0.4 } },
  sliders: [['x', { vi: 'Loại thật của người 1', en: 'True type of agent 1' }, s => L(`Loại thật θ₁ = ${num(s.x)}`, `True type θ₁ = ${num(s.x)}`), 0.1, 1, 0.05], ['y', { vi: 'Lời khai của người 2', en: 'Report of agent 2' }, s => L(`Người 2 khai θ₂ = ${num(s.y)}`, `Agent 2 reports θ₂ = ${num(s.y)}`), 0, 1, 0.05],
    ['a', { vi: 'Chi phí huy động tiền', en: 'Cost of raising money' }, s => L(`Nộp t mất t + ${num(s.a, 1)}·t²`, `Paying t costs t + ${num(s.a, 1)}·t²`), 0.5, 5, 0.5, s => s.k !== 'quasi']],
  say(s) {
    const z = best(s, s.y), dom = [s.x, 0.5].every(th => range(0, 1, 20).every(o => Math.abs(best(s, o, th) - th) < 1e-4)), t1 = paid(s.k, s.x, s.y), t2 = paid(s.k, s.y, s.x), sum = Math.abs(t1 + t2);
    return [L(`Khai thật được ${num(payoff(s, s.x, s.y), 3)}. Tốt nhất là khai ${num(z)}, được ${num(payoff(s, z, s.y), 3)}. Khi cả hai khai thật: công viên cỡ ${num(decide(s.x, s.y))}, tiền thu được ${num(sum, 3)}.`, `The truth gives ${num(payoff(s, s.x, s.y), 3)}. The best report is ${num(z)}, giving ${num(payoff(s, z, s.y), 3)}. If both are truthful: a park of size ${num(decide(s.x, s.y))}, money collected ${num(sum, 3)}.`),
      s.k === 'quasi' ? L('Người 1 phải vay để nộp, nên mỗi đồng nộp đau hơn đồng trước. Khai lại gần người 2 thì nộp ít hơn. Lời khai tốt nhất phụ thuộc người 2, nên không còn chiến lược trội.', 'Agent 1 borrows to pay, so each unit paid hurts more than the last. Reporting closer to agent 2 lowers the payment. The best report depends on agent 2, so there is no dominant strategy left.')
        : s.k ? L('Tiền thu được chia đều trả lại, nên khoản nộp ròng của mỗi người bằng 0 dù khai gì. Không còn gì ngăn việc nói quá để kéo công viên về cỡ mình muốn, trừ khi loại đã ở mức cao nhất là 1.', 'The money is returned in equal shares, so the net payment is 0 whatever one reports. Nothing stops exaggeration that pulls the park toward one\'s preferred size, unless the type is already the highest, 1.')
          : L('Người 1 trả đúng phần thiệt mà mình gây ra cho người 2, nên mục tiêu của người 1 là tổng lợi ích của cả hai. Đường tốt nhất nằm ngang: người 2 khai gì cũng không đổi. Hai người càng khác nhau, tiền phải thu càng nhiều.', 'Agent 1 pays exactly the loss caused to agent 2, so the objective of agent 1 is the total benefit of both. The best report is a horizontal line: whatever agent 2 says does not matter. The more the two differ, the more money is collected.'),
      [[dom, L('Loại nào cũng nên khai thật, dù người 2 khai gì', 'Every type should tell the truth, whatever agent 2 reports'), L('Có loại muốn khai sai', 'Some types want to misreport')], [dom, L('Quyết định luôn hiệu quả', 'The decision is always efficient'), L('Lời khai sai làm công viên sai cỡ', 'False reports give a park of the wrong size')], [true, s.k === 'budget' ? L('Các khoản trả cộng bằng 0', 'Payments add up to 0') : L('Không bao giờ thâm hụt', 'There is never a deficit'), '']]];
  },
  plots: [[{ vi: 'Lợi ích của người 1 theo lời khai z (nét mảnh: pivot, tựa tuyến tính)', en: 'Payoff of agent 1 against the report z (thin: pivot, quasilinear)' }, (s, F) => {
    const X = range(0, 1, 120), z = best(s, s.y), f = X.map(x => [x, payoff(s, x, s.y)]), g = X.map(x => [x, payoff({ ...s, k: null }, x, s.y)]), P = F({ x: [0, 1.02], y: [-0.8, 1.05], sx: 0.5, sy: 0.5, xl: 'z', left: 42 });
    P.line('dash', s.x, -0.8, s.x, 1.05); P.text('m', s.x, 0.95, 'θ₁', { dx: s.x > 0.85 ? -7 : 7, anchor: s.x > 0.85 ? 'end' : 'start' }); if (s.k) P.curve('faint', g); P.curve(s.k ? 'main red' : 'main', f); if (s.k) P.dot('hole', s.x, payoff(s, s.x, s.y), 5); P.dot(s.k ? 'dot red' : 'dot', z, payoff(s, z, s.y), 6);
  }], [{ vi: 'Lời khai tốt nhất của người 1 theo lời khai của người 2', en: 'Best report of agent 1 against the report of agent 2' }, (s, F) => {
    const P = F({ x: [0, 1.02], y: [0, 1.05], sx: 0.5, sy: 0.5, xl: 'θ₂', yl: 'z' }); P.line('dash', 0, s.x, 1, s.x); P.curve(s.k ? 'main red' : 'main', range(0, 1, 60).map(o => [o, best(s, o)])); P.dot(s.k ? 'dot red' : 'dot', s.y, best(s, s.y), 6); P.text('', 0.98, s.x, L('khai thật', 'the truth'), { anchor: 'end', dy: s.x > 0.8 ? 20 : -8 });
  }]],
});
