// Ba kết quả, hai mức nỗ lực, mức dự trữ 0. Mặc định: u = ln w. mlrp: kết quả giữa là dấu hiệu lười. liability: người đại diện trung lập với rủi ro nhưng lương không được âm.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['mlrp', 'liability'];
// Xác suất ba kết quả khi nỗ lực cao và khi nỗ lực thấp; z: độ rõ của tín hiệu, z = 1 là không thêm nhiễu
export const odds = (k, z) => { const H = k === 'mlrp' ? [0.3, 0.2, 0.5] : [0.2, 0.3, 0.5], l = k === 'mlrp' ? [0.3, 0.5, 0.2] : [0.5, 0.3, 0.2]; return [H, H.map((h, i) => h + z * (l[i] - h))]; };
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
// Hợp đồng rẻ nhất để có nỗ lực cao, chi phí nỗ lực c
export function contract(k, z, c) {
  const [H, l] = odds(k, z), e = H.map((h, i) => 1 - l[i] / h);
  if (k === 'liability') { const j = e.indexOf(Math.max(...e)), w = [0, 0, 0]; w[j] = c / (H[j] - l[j]); return { H, l, e, w, cost: dot(H, w), first: c, rent: dot(H, w) - c }; }
  // w = λ + μ e với u = ln: tỷ số r = μ/λ giải ràng buộc động cơ, rồi λ giải ràng buộc tham gia
  const v = r => e.map(x => Math.log(1 + r * x)), gap = r => dot(H, v(r)) - dot(l, v(r)); let a = 0, b = -1 / Math.min(...e);
  for (let i = 0; i < 100; i++) { const m = (a + b) / 2; if (gap(m) < c) a = m; else b = m; }
  const la = Math.exp(c - dot(H, v(a))), w = e.map(x => la * (1 + a * x)); return { H, l, e, w, la, mu: la * a, cost: dot(H, w), first: Math.exp(c), rent: dot(H, w.map(Math.log)) - c };
}
export const mount = simple({
  labels: { mlrp: { vi: 'Tỷ số hợp lý đơn điệu (MLRP)', en: 'Monotone likelihood ratio (MLRP)' }, liability: { vi: 'Lương hạ được bao nhiêu cũng được', en: 'Wages can be cut without limit' } },
  init: { z: 1, c: 0.2 }, sliders: [['z', { vi: 'Độ rõ của tín hiệu', en: 'Clarity of the signal' }, s => L(`Độ rõ của tín hiệu ${num(s.z, 2)}`, `Clarity of the signal ${num(s.z, 2)}`), 0.5, 1, 0.05], ['c', { vi: 'Chi phí nỗ lực', en: 'Cost of effort' }, s => L(`Chi phí nỗ lực ${num(s.c, 2)}`, `Cost of effort ${num(s.c, 2)}`), 0.05, 0.3, 0.05]],
  say(s) {
    const r = contract(s.k, s.z, s.c), up = r.w.every((x, i) => !i || x >= r.w[i - 1] - 1e-9);
    return [L(`Lương theo ba kết quả: ${r.w.map(x => num(x, 2)).join('; ')}. Lương trung bình ${num(r.cost, 3)}, so với ${num(r.first, 3)} nếu thấy được nỗ lực.`, `Wages for the three outcomes: ${r.w.map(x => num(x, 2)).join(', ')}. The average wage is ${num(r.cost, 3)}, against ${num(r.first, 3)} if effort were seen.`),
      s.k === 'mlrp' ? L('Kết quả giữa hay gặp khi lười hơn là khi làm chăm, nên nó bị phạt nặng nhất, nặng hơn cả kết quả xấu nhất. Lương trả cho bằng chứng về nỗ lực, không trả cho sản lượng.', 'The middle outcome is more typical of low effort than of high effort, so it is punished most, more than the worst outcome. The wage pays for evidence of effort, not for output.')
        : s.k ? L(`Người đại diện không ngại rủi ro, nhưng không thể bị phạt dưới 0. Chỉ còn cách thưởng, và thưởng thì cho không một phần: người đó được hơn mức dự trữ ${num(r.rent, 3)}.`, `The agent does not mind risk but cannot be punished below 0. Only a bonus is left, and a bonus gives something away: the agent gets ${num(r.rent, 3)} more than the reservation level.`)
          : L('Lương cao hơn cho kết quả là bằng chứng tốt hơn về nỗ lực. Người đại diện phải chịu rủi ro nên lương trung bình cao hơn đường đứt. Tín hiệu càng nhiễu, chênh lệch càng lớn.', 'Wages are higher for outcomes that are better evidence of effort. The agent has to bear risk, so the average wage exceeds the dashed line. The noisier the signal, the larger the gap.'),
      [[up, L('Lương không giảm theo sản lượng', 'The wage does not fall with output'), L('Kết quả tốt hơn có lúc được trả ít hơn', 'A better outcome is sometimes paid less')], [r.rent < 1e-6, L('Người đại diện chỉ được mức dự trữ', 'The agent gets only the reservation level'), L('Người đại diện được hơn mức dự trữ', 'The agent gets more than the reservation level')]]];
  },
  plots: [[{ vi: 'Lương theo kết quả (đứt: khi thấy được nỗ lực)', en: 'Wage by outcome (dashed: if effort were seen)' }, (s, F) => {
    const r = contract(s.k, s.z, s.c), P = F({ x: [0.5, 3.9], y: [0, 2.6], sx: 1, sy: 0.5, xl: L('kết quả', 'outcome'), yl: L('lương', 'wage') }), red = s.k ? ' red' : '';
    P.line('dash', 0.5, r.first, 3.9, r.first); P.curve('faint', r.w.map((w, i) => [i + 1, w])); r.w.forEach((w, i) => { P.line('main thick' + red, i + 1, 0, i + 1, w); P.dot('dot' + red, i + 1, w, 6); });
  }], [{ vi: 'Lương trung bình theo độ rõ của tín hiệu (đứt: khi thấy được nỗ lực)', en: 'Average wage against clarity of the signal (dashed: if effort were seen)' }, (s, F) => {
    const b = s.k === 'liability', P = F({ x: [0.48, 1.02], y: b ? [0, 1.05] : [0.98, 1.7], sx: 0.1, sy: b ? 0.25 : 0.1, xl: L('độ rõ', 'clarity'), left: 40 }), X = range(0.5, 1, 40), r = contract(s.k, s.z, s.c), f = z => contract(s.k, z, s.c).cost;
    P.poly([...X.map(z => [z, f(z)]), [1, r.first], [0.5, r.first]]); P.line('dash', 0.5, r.first, 1, r.first); P.curve(s.k ? 'main red' : 'main', X.map(z => [z, f(z)])); P.dot('dot', s.z, r.cost, 6);
  }]],
});
