// Hai hãng, chi phí biên 0,2, cầu 1,2 − p. Mặc định: hàng giống nhau, giá trên lưới bước 0,01. homogeneous: hai hãng ở hai đầu đoạn [0, 1], chi phí đi lại t·d². capacity: mỗi hãng bán tối đa k, phân bổ hiệu quả.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['homogeneous', 'capacity'];
export const COST = 0.2, STEP = 0.01;
const pos = z => Math.max(0, z), D = p => pos(1.2 - p);
export function sales(s, p, r) {
  if (s.k === 'homogeneous') return Math.min(1, pos(0.5 + (r - p) / (2 * s.t)));
  const cap = s.k === 'capacity' ? s.q : Infinity;
  return Math.abs(p - r) < 1e-9 ? Math.min(cap, D(p) / 2) : p < r ? Math.min(cap, D(p)) : Math.min(cap, pos(D(p) - Math.min(cap, D(r))));
}
export const profit = (s, p, r) => (p - COST) * sales(s, p, r);
// Phản ứng tốt nhất trên lưới giá; khi hòa thì chọn giá thấp
export function reply(s, r) { const h = s.k === 'homogeneous' ? 0.002 : STEP, n = Math.round(1 / h); let best = COST, v = 0; for (let i = 0; i <= n; i++) { const p = +(COST + i * h).toFixed(6), u = profit(s, p, r); if (u > v + 1e-12) { v = u; best = p; } } return best; }
// Hai hãng lần lượt phản ứng, bắt đầu từ giá độc quyền
export const path = (s, n) => { const z = [0.7]; for (let i = 0; i < n; i++) z.push(reply(s, z.at(-1))); return z; };
export const cournot = n => COST + 1 / (n + 1);
export const mount = simple({
  labels: { homogeneous: { vi: 'Hàng hóa giống hệt nhau', en: 'Homogeneous goods' }, capacity: { vi: 'Không giới hạn công suất', en: 'No capacity limits' } },
  init: { r: 0.5, n: 2, t: 0.3, q: 0.5 }, broken: { homogeneous: {}, capacity: { r: 0.4 } },
  sliders: [['r', { vi: 'Giá của đối thủ', en: 'Rival’s price' }, s => L(`Giá đối thủ ${num(s.r, 2)}`, `Rival’s price ${num(s.r, 2)}`), 0.2, 0.9, 0.02], ['n', { vi: 'Số hãng Cournot để so sánh', en: 'Cournot firms for comparison' }, s => L(`Cournot với ${s.n} hãng`, `Cournot with ${s.n} firms`), 1, 20, 1, s => s.k], ['t', { vi: 'Mức khác biệt t', en: 'Differentiation t' }, s => L(`Mức khác biệt t = ${num(s.t, 2)}`, `Differentiation t = ${num(s.t, 2)}`), 0.1, 0.5, 0.05, s => s.k !== 'homogeneous'], ['q', { vi: 'Công suất mỗi hãng', en: 'Capacity of each firm' }, s => L(`Công suất k = ${num(s.q, 2)}`, `Capacity k = ${num(s.q, 2)}`), 0.4, 0.8, 0.05, s => s.k !== 'capacity']],
  say(s) {
    const b = reply(s, s.r), z = path(s, 200), end = z.at(-1), still = Math.abs(end - z.at(-2)) < 0.0021, n = v => num(v, 2), tail = z.slice(-80), h = s.k === 'homogeneous';
    return [L(`Đối thủ đặt ${n(s.r)}: phản ứng tốt nhất là ${n(b)}, lợi nhuận ${num(profit(s, b, s.r), 3)}. `, `The rival charges ${n(s.r)}: the best reply is ${n(b)}, with profit ${num(profit(s, b, s.r), 3)}. `) + (still ? L(`Phản ứng lần lượt dừng ở giá ${n(end)}; chi phí biên là 0,20.`, `Alternating replies stop at the price ${n(end)}; marginal cost is 0.20.`) : L(`Phản ứng lần lượt không dừng: giá chạy giữa ${n(Math.min(...tail))} và ${n(Math.max(...tail))}.`, `Alternating replies never stop: the price moves between ${n(Math.min(...tail))} and ${n(Math.max(...tail))}.`)),
      h ? L('Hai hãng ở hai đầu đoạn đường. Hạ giá chỉ kéo về một phần khách, nên lợi nhuận là một đường liền, không có bước nhảy. Giá dừng ở chi phí cộng t.', 'The firms sit at the two ends of the street. A lower price attracts only some customers, so profit is a continuous curve without a jump. The price stops at cost plus t.')
        : s.k ? L('Hãng giá thấp bán hết công suất, phần cầu còn lại thuộc về hãng giá cao. Khi giá đã quá thấp, bỏ cuộc đua và bán giá cao cho phần còn lại có lợi hơn. Rồi đối thủ lại cắt giá. Không cặp giá nào đứng yên.', 'The cheaper firm sells its capacity and the rest of demand goes to the dearer firm. Once the price is low enough, it pays to leave the race and sell at a high price to the rest. Then the rival undercuts again. No pair of prices stands still.')
          : L(`Đặt thấp hơn đối thủ một bước thì được cả thị trường, nên lợi nhuận nhảy ngay dưới giá đối thủ. Cuộc cắt giá chỉ dừng cách chi phí biên một bước giá (0,01). Cournot với ${s.n} hãng cho giá ${n(cournot(s.n))}.`, `One step below the rival wins the whole market, so profit jumps just below the rival's price. Undercutting stops only one price step (0.01) above marginal cost. Cournot with ${s.n} ${s.n > 1 ? 'firms' : 'firm'} gives the price ${n(cournot(s.n))}.`),
      [[still && end <= COST + STEP + 1e-9, L('Hai hãng là đủ để giá về chi phí biên (sai số một bước giá)', 'Two firms bring the price down to marginal cost (up to one price step)'), L('Giá ở trên chi phí biên', 'The price stays above marginal cost')], [still, L('Có cặp giá mà không ai muốn đổi', 'There is a pair of prices that nobody wants to change'), L('Không có cân bằng giá thuần', 'There is no pure price equilibrium')]]];
  },
  plots: [[{ vi: 'Lợi nhuận theo giá của mình, khi giá đối thủ cố định', en: 'Profit against own price, with the rival’s price fixed' }, (s, F) => {
    const h = s.k === 'homogeneous', top = h ? 0.6 : 0.28, P = F({ x: [0.15, 1.25], y: [-0.02, top], sx: 0.2, sy: h ? 0.1 : 0.05, xl: L('giá', 'price'), left: 42 }), cls = s.k ? 'main red' : 'main', b = reply(s, s.r), clip = pts => pts.filter(q => q[1] <= top);
    P.line('dash', COST, -0.02, COST, top); P.line('dash', s.r, -0.02, s.r, top);
    if (h) P.curve(cls, clip(range(COST, 1.2, 300).map(p => [p, profit(s, p, s.r)]))); else { P.curve(cls, range(COST, s.r - 1e-6, 200).map(p => [p, profit(s, p, s.r)])); P.curve(cls, range(s.r + 1e-6, 1.2, 200).map(p => [p, profit(s, p, s.r)])); P.dot('hole', s.r, profit(s, s.r, s.r), 4.5); }
    P.dot('dot', b, profit(s, b, s.r), 5.5); P.text('', COST, top, L('chi phí', 'cost'), { dx: 5, dy: 12 }); if (s.r > 0.4) P.text('', s.r, top, L('đối thủ', 'rival'), { dx: 5, dy: 12 });
  }], [{ vi: 'Giá khi hai hãng lần lượt phản ứng, bắt đầu từ giá độc quyền', en: 'Price as the two firms reply in turn, starting from the monopoly price' }, (s, F) => {
    const P = F({ x: [0, 61], y: [0.1, 0.8], sx: 10, sy: 0.1, xl: L('lượt', 'turn'), left: 42 }), z = path(s, 60);
    P.line('dash', 0, COST, 61, COST); P.text('', 60, COST, L('chi phí biên', 'marginal cost'), { anchor: 'end', dy: 16 });
    if (!s.k) { P.line('faint', 0, cournot(s.n), 61, cournot(s.n)); P.text('', 60, cournot(s.n), 'Cournot', { anchor: 'end', dy: -7 }); }
    P.curve(s.k ? 'main red' : 'main', z.map((v, i) => [i, v])); P.dot(s.k ? 'dot red' : 'dot', 60, z[60], 5);
  }]],
});
