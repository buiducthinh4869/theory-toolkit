// Thang chất lượng: giá trị tư nhân (λ−1)/(ρ+ι), giá trị xã hội ln λ/ρ, chi phí biên 1/(ℓ−ι). q = ℓ/ρ.
// steal: ℓ/ρ dưới ngưỡng λ/ln λ − 1. monopoly: ai cũng sao chép được, giá trị tư nhân bằng 0.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';
import { nice } from '../core/dyn.js';

export const CONDITIONS = ['steal', 'monopoly'];
export const RHO = 0.05;
export const eq = (lam, q) => Math.max(0, RHO * ((lam - 1) * q - 1) / lam);
export const opt = (lam, q) => Math.max(0, RHO * (q - 1 / Math.log(lam)));
export const edge = lam => lam / Math.log(lam) - 1;          // ngưỡng ℓ/ρ giữa quá nhiều và quá ít
export const par = s => (s.k === 'steal' ? [s.lam2, s.q2] : [s.lam, s.q]);
const pc = (v, d = 2) => `${num(100 * v, d)}%`;
export const mount = simple({
  labels: { steal: { vi: 'Hiệu ứng cướp thị phần yếu', en: 'Business stealing is weak' }, monopoly: { vi: 'Người phát minh có độc quyền', en: 'Inventors have a monopoly' } },
  init: { lam: 1.5, q: 5, lam2: 3, q2: 1.3 },
  sliders: [['lam', { vi: 'Bước chất lượng λ', en: 'Quality step λ' }, s => `λ = ${num(s.lam, 1)}`, 1.3, 4, 0.1, s => s.k === 'steal'], ['q', { vi: 'Năng suất nghiên cứu ℓ/ρ', en: 'Research productivity ℓ/ρ' }, s => `ℓ/ρ = ${num(s.q, 1)}`, 4, 6, 0.1, s => s.k === 'steal'],
    ['lam2', { vi: 'Bước chất lượng λ', en: 'Quality step λ' }, s => `λ = ${num(s.lam2, 1)}`, 2, 4, 0.1, s => s.k !== 'steal'], ['q2', { vi: 'Năng suất nghiên cứu ℓ/ρ', en: 'Research productivity ℓ/ρ' }, s => `ℓ/ρ = ${num(s.q2, 1)}`, 1.1, 1.7, 0.1, s => s.k !== 'steal']],
  say(s) {
    const [lam, q] = par(s), a = s.k === 'monopoly' ? 0 : eq(lam, q), b = opt(lam, q), ln = Math.log(lam);
    return [L(`Cường độ hủy diệt sáng tạo: cân bằng ${pc(a)} một năm, tối ưu ${pc(b)}. Tăng trưởng: ${pc(a * ln)} và ${pc(b * ln)}.`, `Rate of creative destruction: equilibrium ${pc(a)} a year, optimum ${pc(b)}. Growth: ${pc(a * ln)} and ${pc(b * ln)}.`),
      s.k === 'monopoly' ? L('Bị sao chép ngay, phát minh không đem lại gì cho người làm ra nó. Giá trị xã hội vẫn cao hơn chi phí, nhưng không ai nghiên cứu.', 'Copied at once, an invention brings nothing to its author. Its social value still exceeds its cost, but nobody does research.')
        : s.k === 'steal' ? L('Phần lợi nhuận lấy của hãng cũ lớn so với phần để lại cho người sau. Ở mức nghiên cứu tối ưu, giá trị tư nhân nằm trên giá trị xã hội, nên thị trường đi quá.', 'The profit taken from the old leader is large relative to what is left to later inventors. At the optimal amount of research the private value lies above the social value, so the market overshoots.')
          : L('Giá trị tư nhân giảm theo ι vì vị trí dẫn đầu ngắn đi. Giá trị xã hội không giảm: chất lượng thêm vào thì ở lại. Hai điểm cắt với chi phí biên cho cân bằng và tối ưu.', 'The private value falls with ι because leadership gets shorter. The social value does not: added quality stays. The two crossings with marginal cost are the equilibrium and the optimum.'),
      [[a > 0, L('Có nghiên cứu và tăng trưởng', 'There is research and growth'), L('Không có nghiên cứu ở cân bằng', 'No research in equilibrium')], [a <= b + 1e-12, L('Nghiên cứu không vượt quá mức tối ưu', 'Research does not exceed the optimum'), L('Nghiên cứu quá nhiều so với tối ưu', 'There is more research than is optimal')]]];
  },
  plots: [[{ vi: 'Giá trị một phát minh theo ι (đậm: tư nhân; mảnh: xã hội; đứt: chi phí biên)', en: 'Value of an invention against ι (thick: private; thin: social; dashed: marginal cost)' }, (s, F) => {
    const [lam, q] = par(s), l = RHO * q, m = s.k === 'monopoly', pv = i => (m ? 0 : (lam - 1) / (RHO + i)), so = Math.log(lam) / RHO, M = 1.25 * Math.max(so, (lam - 1) / RHO), a = m ? 0 : eq(lam, q), b = opt(lam, q), c = i => 1 / (l - i);
    const P = F({ x: [0, 100 * l], y: [0, M], sx: nice(100 * l), sy: nice(M), xl: 'ι, %' }), X = range(0, l, 120);
    P.line('faint', 0, so, 100 * l, so); P.curve('dash', X.filter(i => i < l - 1 / (1.2 * M)).map(i => [100 * i, c(i)])); P.curve(s.k ? 'main red' : 'main', X.map(i => [100 * i, pv(i)]));
    if (b > 0) P.dot('hole', 100 * b, so, 6); P.dot(s.k ? 'dot red' : 'dot', 100 * a, m ? 0 : pv(a), 6);
  }], [{ vi: 'Ba vùng theo λ và ℓ/ρ (trục đứng)', en: 'Three regions by λ and ℓ/ρ (vertical axis)' }, (s, F) => {
    const [lam, q] = par(s), P = F({ x: [1, 4], y: [0, 6.5], sx: 0.5, sy: 1, xl: 'λ' }), X = range(1.1, 4, 150), Y = X.map(x => [x, edge(x)]).filter(p => p[1] <= 7.5), Z = X.map(x => [x, 1 / (x - 1)]).filter(p => p[1] <= 7.5);
    P.poly([...Y, ...[...Z].reverse()]); P.curve('main', Y); P.curve('dash', Z);
    P.text('', 2.6, 4.6, L('quá ít', 'too little'), { anchor: 'middle' }); P.text('', 3.55, 0.85, L('quá nhiều', 'too much'), { anchor: 'middle' }); P.text('', 1.45, 0.6, L('không nghiên cứu', 'no research'), { anchor: 'middle', dx: 8 });
    P.dot(s.k ? 'dot red' : 'dot', lam, q, 6);
  }]],
});
