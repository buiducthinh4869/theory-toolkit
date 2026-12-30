// Thuế carbon tối ưu trên sản lượng, và carbon trong khí quyển khi năng lượng là than làm từ lao động. Một thời kỳ = 10 năm, bắt đầu 2020.
// log: hệ số CRRA σ ≠ 1, sản lượng tăng đều g. price: không đánh thuế. Tham số thiệt hại và chu trình carbon theo Golosov và các tác giả (2014).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['log', 'price'];
export const GAM = 2.379e-5, PL = 0.2, P0 = 0.393, PH = 0.0228, GDP = 700;   // γ trên mỗi tỷ tấn; GDP thế giới 700 nghìn tỷ đô la một thập kỷ
export const AL = 0.3, NU = 0.04, AE0 = 1750, AEG = 1.01 ** 10, SBAR = 581, S1 = 130, S2 = 173;
// Thuế trên mỗi tỷ tấn carbon, chia cho sản lượng của thập kỷ. rho, g theo năm
export const ratio = (rho, sigma = 1, g = 0) => { const b = (1 + g) ** (10 * (1 - sigma)) / (1 + rho) ** 10; return GAM * (PL / (1 - b) + (1 - PL) * P0 / (1 - (1 - PH) * b)); };
export const dollars = th => th * GDP * 1e3;                                  // đô la trên tấn carbon ở GDP hiện nay
// Lượng than: ν/E − (1−α−ν)/(A−E) = θ
export const coal = (A, th) => { if (!th) return A * NU / (1 - AL); const b = th * A + 1 - AL, d = Math.sqrt(b * b - 4 * th * NU * A); return 2 * NU * A / (b + d); };
export function carbon(th, T = 20) {
  let p = S1, q = S2, A = AE0; const out = [[2020, SBAR + p + q, 0]];
  for (let t = 1; t <= T; t++) { const E = coal(A, th); p += PL * E; q = (1 - PH) * q + (1 - PL) * P0 * E; A *= AEG; out.push([2020 + 10 * t, SBAR + p + q, E]); }
  return out;
}
export const temp = S => 3 * Math.log2(S / SBAR);
export const mount = simple({
  labels: { log: { vi: 'Lợi ích loga', en: 'Log utility' }, price: { vi: 'Carbon có giá', en: 'Carbon has a price' } },
  init: { rho: 1.5, g: 1.5, sig: 2 },
  sliders: [['rho', { vi: 'Tỷ lệ chiết khấu một năm', en: 'Discount rate a year' }, s => L(`Chiết khấu ${num(s.rho, 1)}%/năm`, `Discounting ${num(s.rho, 1)}% a year`), 0.5, 3, 0.1],
    ['g', { vi: 'Tăng trưởng sản lượng', en: 'Output growth' }, s => L(`Sản lượng tăng ${num(s.g, 1)}%/năm`, `Output grows ${num(s.g, 1)}% a year`), 0, 3, 0.1],
    ['sig', { vi: 'Hệ số CRRA', en: 'CRRA coefficient' }, s => `σ = ${num(s.sig, 1)}`, 1.5, 3, 0.5, s => s.k !== 'log']],
  say(s) {
    const lg = s.k === 'log', no = s.k === 'price', th = ratio(s.rho / 100, lg ? s.sig : 1, s.g / 100), th0 = ratio(s.rho / 100), a = carbon(no ? 0 : th)[10], b = carbon(0)[10], c = carbon(th0)[10], d = v => num(dollars(v), 0);
    return [no ? L(`Thuế tối ưu là ${d(th)} đô la một tấn carbon (${num(dollars(th) / 3.667, 0)} đô la một tấn CO₂), nhưng thuế thực tế là 0.`, `The optimal tax is $${d(th)} per ton of carbon ($${num(dollars(th) / 3.667, 0)} per ton of CO₂), but the actual tax is 0.`) : L(`Thuế: ${d(th)} đô la một tấn carbon ở GDP hiện nay (${num(dollars(th) / 3.667, 0)} đô la một tấn CO₂), tăng cùng tốc độ với GDP.`, `Tax: $${d(th)} per ton of carbon at current GDP ($${num(dollars(th) / 3.667, 0)} per ton of CO₂), growing as fast as GDP.`),
      no ? L(`Người đốt than không trả cho thiệt hại. Đến 2120 nhiệt độ cân bằng cao hơn thời tiền công nghiệp ${num(temp(a[1]), 1)} °C, so với ${num(temp(c[1]), 1)} °C khi có thuế tối ưu.`, `Those who burn coal do not pay for the damage. By 2120 the equilibrium temperature is ${num(temp(a[1]), 1)} °C above its preindustrial level, against ${num(temp(c[1]), 1)} °C with the optimal tax.`)
        : lg && !s.g ? L(`Sản lượng không tăng nên hệ số σ không có vai trò: thuế bằng ${d(th0)} đô la như công thức loga. Kéo thanh tăng trưởng để thấy hai đường tách ra.`, `Output does not grow, so σ plays no role: the tax is $${d(th0)}, as in the log formula. Raise growth to see the two lines separate.`)
        : lg ? L(`Với σ = ${num(s.sig, 1)}, thế hệ sau giàu hơn nên thiệt hại của họ được tính nhẹ hơn. Tăng trưởng càng nhanh, thuế trên GDP càng thấp; công thức loga cho ${d(th0)} đô la.`, `With σ = ${num(s.sig, 1)} future generations are richer, so their losses count for less. The faster growth, the lower the tax relative to GDP; the log formula gives $${d(th0)}.`)
          : L(`Sản lượng tương lai lớn hơn thì thiệt hại lớn hơn, nhưng lợi ích biên nhỏ hơn đúng bằng tỷ lệ đó. Hai lực triệt nhau. Đến 2120 nhiệt độ cân bằng tăng ${num(temp(a[1]), 1)} °C thay vì ${num(temp(b[1]), 1)} °C.`, `A larger future output means larger damage, but marginal utility is smaller in the same proportion. The two cancel. By 2120 the equilibrium temperature is up ${num(temp(a[1]), 1)} °C instead of ${num(temp(b[1]), 1)} °C.`),
      [[!lg, L('Tỷ lệ thuế trên GDP không phụ thuộc tăng trưởng', 'The ratio of the tax to GDP does not depend on growth'), L('Tỷ lệ thuế trên GDP phụ thuộc tăng trưởng', 'The ratio of the tax to GDP depends on growth')], [!no, L('Người phát thải trả đúng thiệt hại biên', 'Emitters pay the marginal damage'), L('Cân bằng phát thải nhiều hơn tối ưu', 'The equilibrium emits more than the optimum')]]];
  },
  plots: [[{ vi: 'Thuế tối ưu ở GDP hiện nay, đô la một tấn carbon, theo tăng trưởng', en: 'Optimal tax at current GDP, dollars per ton of carbon, against growth' }, (s, F) => {
    const lg = s.k === 'log', f = (x, z) => dollars(ratio(s.rho / 100, z, x / 100)), M = f(0, 1) * 1.35, st = M > 100 ? 50 : M > 40 ? 20 : 10, P = F({ x: [0, 3], y: [0, M], sx: 0.5, sy: st, xl: L('%/năm', '% a year') }), X = range(0, 3, 90);
    if (lg) { P.curve('faint', X.map(x => [x, f(x, 1)])); P.text('', 2.95, f(0, 1), 'σ = 1', { anchor: 'end', dy: -8 }); }
    P.curve(lg ? 'main red' : 'main', X.map(x => [x, f(x, lg ? s.sig : 1)])); P.dot(lg ? 'dot red' : 'dot', s.g, f(s.g, lg ? s.sig : 1), 6);
    if (s.k === 'price') { P.line('main red', 0, 0, 3, 0); P.text('red', 2.95, 0, L('thuế thực tế', 'actual tax'), { anchor: 'end', dy: -10 }); }
  }], [{ vi: 'Carbon trong khí quyển, nghìn tỷ tấn', en: 'Carbon in the atmosphere, trillions of tons' }, (s, F) => {
    const lg = s.k === 'log', no = s.k === 'price', th = ratio(s.rho / 100, lg ? s.sig : 1, s.g / 100), P = F({ x: [2020, 2200], y: [0, 3.5], sx: 50, sy: 0.5, xl: L('năm', 'year') }), k = v => v.slice(0, 19).map(p => [p[0], p[1] / 1000]), a = k(carbon(th)), b = k(carbon(0)), at = (v, d) => v.find(p => p[0] === d)[1];
    P.line('dash', 2020, SBAR / 1000, 2200, SBAR / 1000); P.text('', 2195, SBAR / 1000, L('tiền công nghiệp', 'preindustrial'), { anchor: 'end', dy: 16 });
    P.curve(no ? 'main red' : 'faint', b); P.curve(no ? 'faint' : lg ? 'main red' : 'main', a);
    P.text(no ? 'red' : '', 2140, at(b, 2140), L('không có thuế', 'no tax'), { anchor: 'end', dx: -8, dy: -6 }); P.text('', 2196, at(a, 2150), no ? L('thuế tối ưu', 'optimal tax') : L('có thuế', 'with the tax'), { anchor: 'end', dy: 14 });
  }]],
});
