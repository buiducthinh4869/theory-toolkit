// Mô hình tri thức: Ṅ = ηN^φ·L_R, ε = 3. Trước năm 20 không có chính sách. Năm 20: trợ cấp lương nghiên cứu, hoặc (monopoly) bỏ mọi bằng sáng chế.
// Mặc định φ = 1, n = 0, ηL = 0,11 khi L = 1. phi: φ < 1 và dân số tăng n = 1% một năm.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['phi', 'monopoly'];
export const EPS = 3, AL = 1 - 1 / EPS, SIG = 2, RHO = 0.02, ETA = 0.11, NP = 0.01, T0 = 20;
export const profit = AL ** (2 * EPS) / (EPS - 1), profitOpt = AL ** EPS / (EPS - 1);
export const netMono = AL ** (2 * EPS - 2) - AL ** (2 * EPS);       // tiêu dùng trên mỗi đơn vị N·L_E khi độc quyền; khi cạnh tranh là profitOpt
// φ = 1: tốc độ tăng cân bằng với trợ cấp z cho lương nghiên cứu; tốc độ tối ưu
export const g1 = (l, z = 0) => { const a = AL / (1 - z); return Math.max(0, (a * ETA * l - RHO) / (SIG + a)); };
export const g1opt = l => (ETA * l - RHO) / SIG;
// φ < 1: tốc độ dài hạn, tỷ lệ người làm nghiên cứu ở cân bằng và ở tối ưu
export const gN = phi => NP / (1 - phi);
export const share = (phi, z = 0) => { const g = gN(phi), a = AL / (1 - z); return a * g / (a * g + RHO - NP + SIG * g); };
export const shareOpt = phi => gN(phi) / (RHO + SIG * gN(phi));
const memo = new Map();
// Đường yên ngựa s(q), q = ln(ηN^{φ−1}L), từ trạng thái dừng cũ (z = 0) tới trạng thái dừng mới
function saddle(phi, z) {
  const key = `${phi.toFixed(3)}|${z.toFixed(3)}`; if (memo.has(key)) return memo.get(key);
  const g = gN(phi), a = AL / (1 - z), ss = share(phi, z), qs = Math.log(g / ss), q0 = Math.log(g / share(phi));
  const dq = (q, s) => NP - (1 - phi) * Math.exp(q) * s, ds = (q, s) => { const x = Math.exp(q); return (1 - s) * (x * s - (a * x * (1 - s) + (1 - phi) * x * s - RHO) / SIG); };
  const h = 1e-6, J = [[dq, qs, ss], [ds, qs, ss]].map(([f, q, s]) => [(f(q + h, s) - f(q - h, s)) / (2 * h), (f(q, s + h) - f(q, s - h)) / (2 * h)]);
  const tr = J[0][0] + J[1][1], det = J[0][0] * J[1][1] - J[0][1] * J[1][0], ev = (tr - Math.sqrt(tr * tr - 4 * det)) / 2, sl = (ev - J[0][0]) / J[0][1];
  const d = q0 - qs, n = 200, dv = Math.log(1000) / n, Q = v => qs + d * Math.exp(v), D = (v, s) => d * Math.exp(v) * ds(Q(v), s) / dq(Q(v), s);
  let v = -Math.log(1000), s = ss + sl * (Q(v) - qs); const pts = [[qs, ss], [Q(v), s]];
  for (let i = 0; i < n; i++) { const a1 = D(v, s), a2 = D(v + dv / 2, s + dv / 2 * a1), a3 = D(v + dv / 2, s + dv / 2 * a2), a4 = D(v + dv, s + dv * a3); s += dv / 6 * (a1 + 2 * a2 + 2 * a3 + a4); v += dv; pts.push([Q(v), s]); }
  const at = q => { if (Math.abs(d) < 1e-9) return ss; const r = (q - qs) / d; if (r <= 1e-3) return ss + (pts[1][1] - ss) * Math.max(0, r) * 1000; const f = Math.min(n - 1e-9, (Math.log(r) + Math.log(1000)) / dv), i = Math.floor(f); return pts[i + 1][1] + (pts[i + 2][1] - pts[i + 1][1]) * (f - i); };
  const out = { q0, at, dq }; memo.set(key, out); return out;
}
// [năm, tốc độ tăng của N, ln tiêu dùng đầu người so với năm 0]. policy = false: không đổi gì
export function path(s, policy = true, T = 160) {
  const { k, phi = 1, z, l } = s, out = []; let lnN = 0;
  if (k !== 'phi') {
    const g = g1(l), s0 = g / (ETA * l), g2 = !policy ? g : k === 'monopoly' ? 0 : g1(l, z), s2 = g2 / (ETA * l), jump = Math.log((1 - s2) / (1 - s0)) + (policy && k === 'monopoly' ? Math.log(profitOpt / netMono) : 0);
    for (const t of range(0, T, T)) out.push([t, t < T0 ? g : g2, g * Math.min(t, T0) + (t < T0 ? 0 : g2 * (t - T0) + jump)]);
    return out;
  }
  const g = gN(phi), s0 = share(phi), S = saddle(phi, policy ? z : 0); let q = S.q0;
  for (let t = 0; t <= T; t++) {
    if (t < T0) { out.push([t, g, g * t]); continue; }
    if (t === T0) lnN = g * T0;
    const sh = S.at(q); out.push([t, Math.exp(q) * sh, lnN + Math.log((1 - sh) / (1 - s0))]);
    for (let i = 0; i < 4; i++) { const h = 0.25, f = u => S.dq(u, S.at(u)), a = f(q), b = f(q + h / 2 * a), q1 = q + h * b; lnN += h * Math.exp((q + q1) / 2) * S.at((q + q1) / 2); q = q1; }
  }
  return out;
}
const pc = (v, d = 2) => `${num(100 * v, d)}%`;
export const mount = simple({
  labels: { phi: { vi: 'Lan tỏa tri thức đủ mạnh: φ = 1', en: 'Knowledge spillovers strong enough: φ = 1' }, monopoly: { vi: 'Người phát minh có độc quyền', en: 'Inventors have a monopoly' } },
  init: { z: 0.3, l: 1, phi: 1 }, broken: { phi: { phi: 0.5 } },
  sliders: [['z', { vi: 'Trợ cấp lương nghiên cứu từ năm 20', en: 'Subsidy to research wages from year 20' }, s => L(`Trợ cấp nghiên cứu ${num(100 * s.z, 0)}%`, `Research subsidy ${num(100 * s.z, 0)}%`), 0, 0.5, 0.05, s => s.k === 'monopoly'],
    ['l', { vi: 'Quy mô dân số', en: 'Size of population' }, s => `L = ${num(s.l, 1)}`, 0.8, 1.5, 0.1, s => s.k === 'phi'],
    ['phi', { vi: 'Số mũ lan tỏa φ', en: 'Spillover exponent φ' }, s => `φ = ${num(s.phi, 1)}`, -1, 0.7, 0.1, s => s.k !== 'phi']],
  say(s) {
    const f = s.k === 'phi', m = s.k === 'monopoly', g = f ? gN(s.phi) : g1(s.l), p = path(s), g2 = m ? 0 : f ? g : g1(s.l, s.z), sh = f ? share(s.phi, s.z) : g2 / (ETA * s.l), opt = f ? shareOpt(s.phi) : g1opt(s.l) / (ETA * s.l);
    const q = path(s, false), cross = m ? p.find((a, i) => a[0] > T0 && a[2] < q[i][2]) : null;
    return [L(`Tăng trưởng của N: ${pc(g)} trước năm 20, ${pc(p[T0][1])} ngay sau đó, ${pc(g2)} trong dài hạn.`, `Growth of N: ${pc(g)} before year 20, ${pc(p[T0][1])} right after, ${pc(g2)} in the long run.`),
      m ? L(`Bỏ bằng sáng chế làm giá máy về chi phí biên, và người làm nghiên cứu quay lại sản xuất: tiêu dùng nhảy lên. Nhưng không ai trả tiền cho phát minh mới. Từ năm ${cross[0]} trở đi, tiêu dùng thấp hơn so với giữ bằng sáng chế.`, `Without patents machines sell at marginal cost and researchers return to production: consumption jumps up. But nobody pays for new inventions. From year ${cross[0]} on, consumption is lower than with patents.`)
        : !s.z ? L(`Không có trợ cấp thì không có gì đổi ở năm 20. Tỷ lệ người làm nghiên cứu là ${pc(sh, 1)}, thấp hơn tối ưu ${pc(opt, 1)}.`, `Without a subsidy nothing changes in year 20. The share of researchers is ${pc(sh, 1)}, below the optimum of ${pc(opt, 1)}.`)
        : f ? L(`Trợ cấp đưa tỷ lệ người làm nghiên cứu từ ${pc(share(s.phi), 1)} lên ${pc(sh, 1)} (tối ưu: ${pc(opt, 1)}). Tăng trưởng vọt lên rồi trở về n/(1 − φ) = ${pc(g)}. Hai đường ở hình thứ hai dần thành song song: chính sách chỉ đổi mức.`, `The subsidy moves the share of researchers from ${pc(share(s.phi), 1)} to ${pc(sh, 1)} (optimum: ${pc(opt, 1)}). Growth jumps and then returns to n/(1 − φ) = ${pc(g)}. The two lines in the second figure become parallel: policy changes only the level.`)
          : L(`Trợ cấp đưa tỷ lệ người làm nghiên cứu từ ${pc(g / (ETA * s.l), 1)} lên ${pc(sh, 1)} (tối ưu: ${pc(opt, 1)}, tăng trưởng ${pc(g1opt(s.l), 1)}). Tiêu dùng giảm ngay, rồi vượt lên và tách xa mãi.`, `The subsidy moves the share of researchers from ${pc(g / (ETA * s.l), 1)} to ${pc(sh, 1)} (optimum: ${pc(opt, 1)}, growth ${pc(g1opt(s.l), 1)}). Consumption falls at once, then overtakes and pulls away for ever.`),
      [[!m, L('Tăng trưởng dài hạn dương', 'Long-run growth is positive'), L('Không có lợi nhuận độc quyền thì không có nghiên cứu', 'No monopoly profit, no research')],
        [!s.k, L('Trợ cấp nghiên cứu nâng tốc độ dài hạn', 'A research subsidy raises long-run growth'), m ? L('Trợ cấp một phần lương không tạo ra nghiên cứu', 'Subsidizing part of the wage creates no research') : L('Trợ cấp nghiên cứu không đổi tốc độ dài hạn', 'A research subsidy leaves long-run growth unchanged')],
        [!s.k, L('Dân số lớn hơn thì tăng trưởng nhanh hơn', 'A larger population grows faster'), m ? L('Dân số lớn hơn không tạo ra tăng trưởng', 'A larger population creates no growth') : L('Tốc độ dài hạn phụ thuộc n, không phụ thuộc L', 'Long-run growth depends on n, not on L')]]];
  },
  plots: [[{ vi: 'Tốc độ tăng của N, %/năm (mảnh: không có chính sách)', en: 'Growth of N, % a year (thin: no policy)' }, (s, F) => {
    const P = F({ x: [0, 160], y: [0, 7], sx: 40, sy: 1, xl: L('năm', 'year') }), p = path(s), a = p.filter(v => v[0] >= T0).map(v => [v[0], 100 * v[1]]);
    P.line('dash', T0, 0, T0, 7); P.curve('faint', path(s, false).map(v => [v[0], 100 * v[1]])); P.curve(s.k ? 'main red' : 'main', [...p.filter(v => v[0] < T0).map(v => [v[0], 100 * v[1]]), [T0, 100 * p[0][1]], ...a]);
  }], [{ vi: 'ln tiêu dùng đầu người (mảnh: không có chính sách)', en: 'ln consumption per person (thin: no policy)' }, (s, F) => {
    const p = path(s), q = path(s, false), M = Math.max(4, Math.ceil(Math.max(p[160][2], q[160][2]))), P = F({ x: [0, 160], y: [-0.2, M], sx: 40, sy: M > 5 ? 2 : 1, xl: L('năm', 'year') });
    P.line('dash', T0, -0.2, T0, M); P.curve('faint', q.map(v => [v[0], v[2]])); P.curve(s.k ? 'main red' : 'main', [...p.slice(0, T0).map(v => [v[0], v[2]]), [T0, p[1][2] * T0], ...p.slice(T0).map(v => [v[0], v[2]])]);
  }]],
});
