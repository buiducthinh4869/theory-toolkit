// Hình vẽ mực cho tầng và module. Mỗi hàm trả về một chuỗi SVG, không phụ thuộc DOM, nên test được bằng node.
// Nét .dr tự vẽ khi trang mở; css/base.css tắt hiệu ứng này khi người dùng chọn giảm chuyển động.
export const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<pattern id="gp" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M10 0V50M20 0V50M30 0V50M40 0V50M0 10H50M0 20H50M0 30H50M0 40H50" stroke="var(--grid-2)"/><path d="M0 0V50M0 0H50" stroke="var(--grid-1)"/></pattern>
<marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs></svg>`;

const f1 = v => v.toFixed(1);
// Hệ tọa độ [0,1]² trong khung w×h, lề p
const map = (w, h, p) => (x, y) => [p + x * (w - 2 * p), h - p - y * (h - 2 * p)];
const poly = (m, pts) => pts.map((q, i) => (i ? 'L' : 'M') + m(...q).map(f1).join(' ')).join('');
const curve = (m, f, a = 0, b = 1, n = 40) => {
  const pts = [];
  for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); if (y <= 1.08 && y >= -0.05) pts.push([x, y]); }
  return poly(m, pts);
};
const ink = (d, i = 0, c = 'ink') => `<path pathLength="1" class="${c} dr" style="--i:${i}" d="${d}"/>`;
const dash = d => `<path class="dash" d="${d}"/>`;                                // nét đứt không dùng pathLength
const dot = (m, x, y, r = 3.4) => { const [a, b] = m(x, y); return `<circle cx="${f1(a)}" cy="${f1(b)}" r="${r}" class="dot"/>`; };
const text = (m, x, y, s, size = 13) => { const [a, b] = m(x, y); return `<text x="${f1(a)}" y="${f1(b)}" class="m" style="font-size:${size}px">${s}</text>`; };
const axes = m => `<path class="thin" d="${poly(m, [[0, 1], [0, 0], [1, 0]])}"/>`;
const arrow = (m, a, b) => { const [x1, y1] = m(...a), [x2, y2] = m(...b); return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" class="thin" marker-end="url(#ah)"/>`; };
const frame = (w, h, body) => `<svg class="draw" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><rect width="${w}" height="${h}" fill="var(--sheet)"/><rect width="${w}" height="${h}" fill="url(#gp)"/>${body}</svg>`;
// Phần lớn hình chỉ cần (m) → nội dung
const plot = (body, p = 0.11) => (w = 120, h = 80) => frame(w, h, body(map(w, h, h * p), w, h));

export const D = {
  /* Tầng 1 */
  cob: plot(m => {
    const g = x => 0.22 + 0.62 * x ** 0.55, w = []; let k = 0.04;
    for (let i = 0; i < 7; i++) { if (!i) w.push([k, k]); w.push([k, g(k)], [g(k), g(k)]); k = g(k); }
    return axes(m) + ink(curve(m, x => x), 0, 'thin') + ink(curve(m, g), 1) + ink(poly(m, w), 2, 'thin');
  }),
  ball: plot((m, w, h) => {
    const x = w / 2, y = h / 2, r = h * 0.33;
    return `<circle cx="${x}" cy="${y}" r="${f1(r)}" class="wash"/><circle cx="${x}" cy="${y}" r="${f1(r)}" class="dash"/>${ink(`M${x} ${y}L${f1(x + r * 0.7)} ${f1(y - r * 0.7)}`, 1)}<circle cx="${x}" cy="${y}" r="3" class="dot"/><text x="${f1(x + r * 0.42)}" y="${f1(y - r * 0.12)}" class="m">ε</text>`;
  }),
  convex: plot((m, w, h) => {
    const c = (...v) => v.map((q, i) => f1(q * (i % 2 ? h : w))).join(' ');
    const blob = `M${c(.2, .6)}C${c(.18, .2, .55, .08, .78, .3)}C${c(.92, .45, .8, .85, .5, .86)}C${c(.32, .87, .22, .78, .2, .6)}Z`;
    return `<path d="${blob}" class="wash"/>${ink(blob)}${dash(`M${c(.3, .65)}L${c(.72, .35)}`)}<circle cx="${w * .3}" cy="${h * .65}" r="3" class="dot"/><circle cx="${w * .72}" cy="${h * .35}" r="3" class="dot"/>`;
  }),
  tang: plot(m => axes(m) + [0.06, 0.14, 0.24].map((c, i) => ink(curve(m, x => c / x, 0.05, 1, 50), i, i === 1 ? 'ink' : 'thin')).join('') + dash(poly(m, [[0, 0.748], [0.748, 0]])) + dot(m, 0.374, 0.374)),
  phase: plot(m => axes(m) + ink(curve(m, x => 3.2 * x * (1 - x)), 0, 'thin') + ink(poly(m, [[0.36, 0], [0.36, 1]]), 1, 'thin') + ink(curve(m, x => 0.737 * (x / 0.36) ** 0.62, 0.02, 0.62), 2) + dot(m, 0.36, 0.737)),
  vfi: plot(m => axes(m) + [0.25, 0.5, 0.75, 0.95].map((a, i) => ink(curve(m, x => a * Math.sqrt(x) * 0.95 + 0.02), i, i === 3 ? 'ink' : 'thin')).join('')),
  fixed: plot(m => {
    const f = x => 0.15 + 0.55 * x + 0.18 * Math.sin(5 * x); let a = 0, b = 1;
    for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (f(c) > c) a = c; else b = c; }
    return `<path class="thin" d="${poly(m, [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]])}"/>` + ink(curve(m, x => x), 0, 'thin') + ink(curve(m, f), 1) + dot(m, a, a);
  }),
  mcs: plot(m => axes(m) + ink(curve(m, x => 0.85 - 3.2 * (x - 0.33) ** 2), 0, 'thin') + ink(curve(m, x => 0.85 - 3.2 * (x - 0.66) ** 2), 1) + arrow(m, [0.33, 0.96], [0.64, 0.96])),

  taylor: plot(m => axes(m) + ink(curve(m, x => 0.18 + 0.75 * x ** 2.2), 0) + ink(poly(m, [[0.34, 0.02], [0.94, 0.7]]), 1, 'thin') + dot(m, 0.6, 0.424)),
  linalg: plot(m => axes(m) + arrow(m, [0, 0], [0.75, 0.28]) + arrow(m, [0, 0], [0.25, 0.62]) + dash(poly(m, [[0.75, 0.28], [1, 0.9]])) + dash(poly(m, [[0.25, 0.62], [1, 0.9]])) + ink(poly(m, [[0, 0], [1, 0.9]]), 1) + dot(m, 1, 0.9)),
  bell: plot(m => axes(m) + ink(curve(m, x => 0.86 * Math.exp(-((x - 0.5) ** 2) / 0.035)), 0) + ink(curve(m, x => 0.5 * Math.exp(-((x - 0.5) ** 2) / 0.1)), 1, 'thin') + dash(poly(m, [[0.5, 0], [0.5, 0.9]]))),
  funcan: plot((m, w, h) => ink(`${poly(m, [[0, 0.1], [0.7, 0.1], [1, 0.42], [0.3, 0.42], [0, 0.1]])}Z`, 0, 'thin') + arrow(m, [0.25, 0.2], [0.68, 0.95]) + ink(poly(m, [[0.25, 0.2], [0.68, 0.28]]), 1) + dash(poly(m, [[0.68, 0.95], [0.68, 0.28]])) + dot(m, 0.68, 0.28)),

  /* Tầng 2 */
  budget: plot(m => axes(m) + dash(poly(m, [[0, 0.8], [0.95, 0]])) + ink(curve(m, x => 0.19 / x, 0.05, 1), 0) + ink(curve(m, x => 0.32 / x, 0.05, 1), 1, 'thin') + arrow(m, [0.55, 0.42], [0.72, 0.62]) + dot(m, 0.475, 0.4)),
  risk: plot(m => { const u = x => 0.12 + 0.8 * Math.sqrt(x), a = 0.08, b = 0.92, y = (u(a) + u(b)) / 2; return axes(m) + ink(curve(m, u, 0, 1), 0) + ink(poly(m, [[a, u(a)], [b, u(b)]]), 1, 'thin') + dash(poly(m, [[0.5, 0], [0.5, u(0.5)]])) + dash(poly(m, [[((y - 0.12) / 0.8) ** 2, y], [0.5, y]])) + dot(m, a, u(a), 3) + dot(m, b, u(b), 3) + dot(m, 0.5, y); }),
  edge: plot(m => {
    const A = (c, i, k) => ink(curve(m, x => c / x, 0.08, 1), i, k), B = (c, i, k) => ink(poly(m, Array.from({ length: 41 }, (_, j) => 0.08 + 0.92 * j / 40).filter(x => c / x <= 1).map(x => [1 - x, 1 - c / x])), i, k);
    return `<path class="thin" d="${poly(m, [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]])}"/>` + A(0.16, 0) + A(0.3, 1, 'thin') + B(0.16, 2) + B(0.3, 3, 'thin') + dash(poly(m, [[0, 0], [1, 1]])) + text(m, 0.02, 0.04, 'A') + text(m, 0.92, 0.88, 'B');
  }, 0.08),
  game: plot(m => ink(poly(m, [[0.15, 0.08], [0.85, 0.08], [0.85, 0.92], [0.15, 0.92], [0.15, 0.08]])) + ink(poly(m, [[0.5, 0.08], [0.5, 0.92]]), 1, 'thin') + ink(poly(m, [[0.15, 0.5], [0.85, 0.5]]), 2, 'thin')
    + arrow(m, [0.36, 0.78], [0.64, 0.78]) + arrow(m, [0.75, 0.66], [0.75, 0.34]) + arrow(m, [0.64, 0.22], [0.36, 0.22]) + arrow(m, [0.25, 0.34], [0.25, 0.66])),
  iron: plot(m => axes(m) + ink(curve(m, x => 0.1 + 0.75 * x + 0.2 * Math.sin(7.5 * x)), 0, 'thin') + ink(poly(m, [[0, 0.1], [0.1, 0.31], [0.17, 0.43], [0.71, 0.43], [0.85, 0.755], [0.94, 0.95]]), 1)),
  solow: plot(m => axes(m) + ink(curve(m, x => 0.85 * x ** 0.4), 0) + ink(curve(m, x => 0.95 * x), 1, 'thin') + dash(poly(m, [[0.831, 0], [0.831, 0.79]])) + dot(m, 0.831, 0.79)),
  cycle: plot(m => `<path class="thin" d="${poly(m, [[0, 0.3], [1, 0.3]])}"/>` + ink(curve(m, x => 0.3 + 2.1 * x * Math.exp(-3.4 * x) * 1.25)) + dash(curve(m, x => 0.3 + 0.55 * Math.exp(-4 * x))) + dot(m, 0.294, 0.584)),
  // phiếu xếp hạng của ba cử tri và chu trình Condorcet
  vote: plot((m, w, h) => ['ABC', 'BCA', 'CAB'].map((c, i) => `<rect x="${f1(w * (0.09 + 0.19 * i))}" y="${f1(h * 0.16)}" width="${f1(w * 0.14)}" height="${f1(h * 0.68)}" class="wash"/>` + [...c].map((s, j) => text(m, 0.03 + 0.225 * i, 0.72 - 0.29 * j, s, h > 100 ? 20 : 11)).join('')).join('')
    + arrow(m, [0.83, 0.86], [0.95, 0.24]) + arrow(m, [0.93, 0.16], [0.73, 0.16]) + arrow(m, [0.71, 0.24], [0.81, 0.86]) + dot(m, 0.82, 0.9, 3) + dot(m, 0.96, 0.16, 3) + dot(m, 0.7, 0.16, 3)),
  // cây giá hai nhánh
  lattice: plot(m => { let s = ''; for (let t = 0; t < 4; t++) for (let j = 0; j <= t; j++) { const y = k => 0.5 + (2 * j - t + k) * 0.15; s += ink(poly(m, [[0.04 + t * 0.23, y(0)], [0.04 + (t + 1) * 0.23, y(1)]]), t, 'thin') + ink(poly(m, [[0.04 + t * 0.23, y(0)], [0.04 + (t + 1) * 0.23, y(-1)]]), t, 'thin'); }
    return s + ink(poly(m, [[0.04, 0.5], [0.27, 0.65], [0.5, 0.5], [0.73, 0.65], [0.96, 0.8]]), 4) + dot(m, 0.04, 0.5, 3) + dot(m, 0.96, 0.8); }),
  // kế hoạch hôm nay và việc làm ngày mai
  policy: plot(m => axes(m) + ink(curve(m, x => 0.2 + 0.62 * Math.exp(-3 * x)), 0) + dash(poly(m, [[0.42, 0], [0.42, 1]])) + ink(curve(m, x => 0.376 + 0.5 * (1 - Math.exp(-5 * (x - 0.42))), 0.42, 1), 2, 'thin') + dot(m, 0.42, 0.376) + arrow(m, [0.86, 0.34], [0.86, 0.74])),
  // các vùng và dòng thương mại
  gravity: plot((m, w, h) => { const P = [[0.2, 0.68, 0.2], [0.74, 0.76, 0.12], [0.62, 0.22, 0.16], [0.1, 0.12, 0.07]], c = ([x, y, r]) => { const [a, b] = m(x, y); return `<circle cx="${f1(a)}" cy="${f1(b)}" r="${f1(r * h)}" class="wash"/><circle cx="${f1(a)}" cy="${f1(b)}" r="${f1(r * h)}" class="thin"/>`; };
    const l = (a, b, i, k) => ink(poly(m, [P[a].slice(0, 2), P[b].slice(0, 2)]), i, k); return P.map(c).join('') + l(0, 1, 0) + l(0, 2, 1) + l(1, 2, 2, 'thin') + l(0, 3, 3, 'thin') + P.map(([x, y]) => dot(m, x, y, 3)).join(''); }),
  // hàm giá trị quanh điểm tham chiếu
  prospect: plot(m => `<path class="thin" d="${poly(m, [[0, 0.52], [1, 0.52]])}"/><path class="thin" d="${poly(m, [[0.5, 0], [0.5, 1]])}"/>` + ink(curve(m, x => 0.52 + 0.44 * (2 * (x - 0.5)) ** 0.55, 0.5, 1), 1) + ink(curve(m, x => 0.52 - 0.56 * (2 * (0.5 - x)) ** 0.42, 0, 0.5), 0) + dot(m, 0.5, 0.52)),

  /* Tầng 3 */
  ols: plot(m => axes(m) + [[.1, .3], [.2, .22], [.28, .48], [.4, .38], [.5, .62], [.6, .5], [.7, .75], [.82, .64], [.9, .85]].map(p => dot(m, ...p, 2.4)).join('') + ink(poly(m, [[0.04, 0.2], [0.96, 0.84]]), 1)),
  event: plot((m, w, h) => `<path class="thin" d="${poly(m, [[0, 0.35], [1, 0.35]])}"/>${dash(poly(m, [[0.42, 0], [0.42, 1]]))}` + [0.36, 0.33, 0.37, 0.35, 0.34, 0.5, 0.62, 0.7, 0.76, 0.8].map((y, i) => { const x = 0.04 + i * 0.1, e = i > 4 ? 0.1 : 0.07; return `<path class="thin" d="${poly(m, [[x, y - e], [x, y + e]])}"/>${dot(m, x, y, h > 100 ? 3.4 : 2.2)}`; }).join('')),
  iv: plot(m => ['Z', 'X', 'Y'].map((s, i) => text(m, 0.06 + 0.4 * i, 0.22, s, 16)).join('') + text(m, 0.66, 0.8, 'U', 16) + arrow(m, [0.17, 0.29], [0.42, 0.29]) + arrow(m, [0.58, 0.29], [0.82, 0.29]) + dash(poly(m, [[0.65, 0.76], [0.53, 0.46]])) + dash(poly(m, [[0.75, 0.76], [0.88, 0.46]]))),
  rdd: plot(m => axes(m) + dash(poly(m, [[0.5, 0], [0.5, 1]])) + ink(curve(m, x => 0.2 + 0.3 * x, 0.03, 0.49)) + ink(curve(m, x => 0.5 + 0.35 * x, 0.51, 0.97), 1) + dot(m, 0.5, 0.35, 3) + dot(m, 0.5, 0.675, 3)),
  synth: plot(m => axes(m) + dash(poly(m, [[0.58, 0], [0.58, 1]])) + ink(poly(m, [[0, .25], [.14, .34], [.28, .3], [.42, .44], [.58, .48], [.74, .72], [1, .92]])) + dash(poly(m, [[0, .27], [.14, .32], [.28, .33], [.42, .42], [.58, .49], [.74, .52], [1, .6]]))),
  struct: plot(m => [[[.05, .5], [.4, .8]], [[.05, .5], [.4, .2]], [[.4, .8], [.85, .95]], [[.4, .8], [.85, .62]], [[.4, .2], [.85, .38]], [[.4, .2], [.85, .05]]].map((s, i) => ink(poly(m, s), i, i % 3 ? 'thin' : 'ink')).join('') + [[.05, .5], [.4, .8], [.4, .2], [.85, .95], [.85, .62], [.85, .38], [.85, .05]].map(p => dot(m, ...p, 3)).join('')),

  /* Tầng 4 */
  git: plot(m => ink(poly(m, [[0.05, 0.3], [0.95, 0.3]])) + ink(poly(m, [[0.25, 0.3], [0.4, 0.72], [0.62, 0.72], [0.78, 0.3]]), 1, 'thin') + [[.08, .3], [.25, .3], [.52, .3], [.78, .3], [.94, .3], [.4, .72], [.62, .72]].map(p => dot(m, ...p, 3.6)).join('')),
  interp: plot(m => { const f = x => 0.5 + 0.38 * Math.sin(5.2 * x), n = [0, 0.2, 0.4, 0.6, 0.8, 1]; return axes(m) + ink(curve(m, f), 0, 'thin') + ink(poly(m, n.map(x => [x, f(x)])), 1) + n.map(x => dot(m, x, f(x), 2.8)).join(''); }),
  grid: plot(m => axes(m) + Array.from({ length: 10 }, (_, i) => dot(m, (i + 1) / 10.5, 0, 2.2)).join('') + [0.2, 0.45, 0.7, 0.88, 0.96].map((a, i) => ink(curve(m, x => a * (0.15 + 0.8 * Math.log(1 + 4 * x) / Math.log(5))), i, i === 4 ? 'ink' : 'thin')).join('')),
  raster: plot((m, w, h) => {
    let s = ''; const n = 6;
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const [x, y] = m(i / n, (j + 1) / 4), [x2, y2] = m((i + 1) / n, j / 4), o = Math.max(0, 1 - Math.hypot(i - 3.4, j - 1.4) / 3.4); s += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(x2 - x)}" height="${f1(y2 - y)}" fill="var(--ink)" fill-opacity="${(o * 0.5).toFixed(2)}" stroke="var(--line)"/>`; }
    return s + ink(curve(m, x => 0.12 + 0.9 * (1 - x) ** 2 * 0.6 + 0.3 * (1 - x), 0.05, 0.95), 1);
  }),

  /* Tầng 5 */
  question: plot((m, w, h) => ink(poly(m, [[0.08, 0.2], [0.4, 0.2]]), 0, 'thin') + ink(poly(m, [[0.08, 0.4], [0.34, 0.4]]), 1, 'thin') + ink(poly(m, [[0.08, 0.6], [0.38, 0.6]]), 2, 'thin') + `<text x="${w * 0.66}" y="${h * 0.76}" class="m" text-anchor="middle" style="font-size:${h * 0.72}px">?</text>`),
  paper: plot((m, w, h) => {
    const L = (a, b, y, i, c) => ink(poly(m, [[a, y], [b, y]]), i, c), W = '<path fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5" d="';
    return `${W}${poly(m, [[.26, 0], [.74, 0], [.74, 1], [.26, 1]])}Z"/>` + L(.32, .62, .88, 0) + L(.32, .68, .78, 1, 'thin') + L(.32, .68, .7, 2, 'thin') + L(.32, .55, .62, 3, 'thin') + `<path class="thin" d="${poly(m, [[.32, .26], [.68, .26], [.68, .52], [.32, .52]])}Z"/>` + ink(poly(m, [[.35, .3], [.43, .36], [.51, .34], [.59, .44], [.65, .48]]), 4) + L(.32, .68, .16, 5, 'thin') + L(.32, .68, .09, 6, 'thin');
  }, 0.08),
  talk: plot(m => ink(poly(m, [[.2, .45], [.8, .45], [.8, .98], [.2, .98], [.2, .45]])) + ink(poly(m, [[.28, .56], [.4, .66], [.52, .62], [.7, .86]]), 1, 'thin') + [.14, .32, .5, .68, .86].map(x => dot(m, x, 0.2, 4)).join('') + [.23, .41, .59, .77].map(x => dot(m, x, 0.03, 4)).join('')),
  referee: plot(m => [.9, .76, .62, .48, .34, .2, .06].map((y, i) => ink(poly(m, [[.1, y], [i === 3 ? .5 : .66, y]]), i, 'thin')).join('') + ink(poly(m, [[.76, .92], [.72, .77], [.76, .6]]), 3) + ink(poly(m, [[.82, .7], [.87, .62], [.97, .86]]), 4) + ink(poly(m, [[.1, .3], [.4, .3]]), 5) + text(m, .8, .2, '?', 20)),
};

export const draw = (name, big = false) => (D[name] ?? D.ball)(...(big ? [240, 150] : [120, 80]));
