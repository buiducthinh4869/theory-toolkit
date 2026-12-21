// Khung chung cho các mô phỏng: nút điều kiện, đồ thị, slider, phần chữ. Không có DOM khi import.
// Mọi nhãn nhận {vi, en}, một chuỗi, hoặc một hàm. Chữ viết trong lúc vẽ dùng L(vi, en). Đổi ngôn ngữ thì vẽ lại, giữ nguyên trạng thái.
import { L, lang, onLang, t } from './i18n.js';
export { L, t };
const say = x => (typeof x === 'function' ? x() : t(x));

// Dấu thập phân theo ngôn ngữ: 0,5 hoặc 0.5
export const num = (v, d = 2) => { const s = v.toFixed(d).replace('-', '−'); return lang() === 'en' ? s : s.replace('.', ','); };
export const short = (v, d = 2) => (/[.,]/.test(num(v, d)) ? num(v, d).replace(/[.,]?0+$/, '') : num(v, d)).replace(/^−0$/, '0');
export const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

let uid = 0;

// labels: {key: nhãn}. change(key|null) chạy khi người dùng phá hoặc khôi phục. Mỗi lần chỉ phá một điều kiện.
export function shell(container, { labels, onConditionChange, change }) {
  const d3 = window.d3, keys = Object.keys(labels);
  let broken = null, raf = 0, width = 0;
  const plots = [], sliders = [];
  const root = d3.select(container).append('div').attr('class', 'viz');
  const note = root.append('p').attr('class', 'viz-note');
  const chips = root.append('div').attr('class', 'viz-conds').style('--n', Math.min(4, keys.length)).attr('role', 'group')
    .selectAll('button').data(keys).join('button').attr('type', 'button').attr('id', k => `viz-${k}`).on('click', (_, k) => setCondition(k, broken === k));
  chips.append('span').attr('class', 'mark').attr('aria-hidden', 'true');
  chips.append('span').attr('class', 'txt');
  const plotBox = root.append('div').attr('class', 'viz-plots');
  const sliderBox = root.append('div').attr('class', 'viz-sliders');
  const actions = root.append('div').attr('class', 'viz-actions');
  const out = root.append('div').attr('class', 'viz-out');
  const words = out.append('div').attr('class', 'viz-say');
  const read = words.append('p').attr('class', 'viz-read'), story = words.append('p');
  const concl = out.append('ul').attr('class', 'viz-concl');

  // Ghi trạng thái (không gọi change). Dùng khi slider tự đi vào vùng vi phạm.
  function mark(key) {
    broken = key;
    chips.classed('is-broken', k => k === key).attr('aria-pressed', k => String(k === key))
      .attr('aria-label', k => `${say(labels[k])}: ${k === key ? L('bị phá', 'broken') : L('thỏa', 'holds')}`);
    chips.select('.mark').text(k => (k === key ? '✗' : '✓'));
    chips.select('.txt').text(k => say(labels[k]));
    note.text(L('Ví dụ minh họa, không phải chứng minh', 'An illustration, not a proof'));
    concl.attr('aria-label', L('Kết luận của định lý', 'Conclusions of the theorem'));
    onConditionChange?.(Object.fromEntries(keys.map(k => [k, k !== key])));
  }
  function setCondition(key, holds) {
    if (!keys.includes(key)) return;
    const next = holds ? (broken === key ? null : broken) : key;
    if (next === broken) return;
    stop(); mark(next); change(next);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function animate(ms, put) {
    stop();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return put(1);
    const t0 = performance.now();
    const tick = now => { const s = Math.min(1, Math.max(0, (now - t0) / ms)); raf = s < 1 ? requestAnimationFrame(tick) : 0; put(s); };
    raf = requestAnimationFrame(tick);
  }
  let compute = () => {};
  function draw() {
    compute();
    for (const s of sliders) s();
    for (const p of plots) {
      const w = p.svg.node().clientWidth || 340, H = w < 420 ? p.h[0] : p.h[1];
      p.svg.attr('height', H).attr('viewBox', `0 0 ${w} ${H}`).selectAll('*').remove();
      p.paint(p.svg, w, H);
      p.head.text(say(p.title));
      p.svg.attr('aria-label', `${say(p.title)}. ${read.text()}`);
    }
  }
  const off = onLang(() => { mark(broken); draw(); });
  const ro = new ResizeObserver(() => { if (container.clientWidth !== width) { width = container.clientWidth; draw(); } });

  return {
    mark, stop, animate, draw, setCondition,
    get broken() { return broken; },
    onDraw(fn) { compute = fn; },
    column: () => plotBox.append('div'),
    // h = [cao trên điện thoại, cao trên máy tính]
    plot(col, title, h, paint) {
      const head = col.append('h4');
      const svg = col.append('svg').attr('role', 'img');
      plots.push({ svg, head, title, h, paint });
      return svg;
    },
    slider({ id, name, text, get, set, bounds, hidden }) {
      const row = sliderBox.append('div').attr('class', 'viz-control');
      const lab = row.append('label').attr('for', `viz-${id}`);
      const inp = row.append('input').attr('type', 'range').attr('id', `viz-${id}`)
        .on('input', e => { stop(); set(+e.target.value); draw(); });
      sliders.push(() => {
        const [min, max, step] = bounds();
        row.style('display', hidden?.() ? 'none' : null);
        lab.text(text());
        inp.attr('aria-label', say(name));
        inp.attr('min', min).attr('max', max).attr('step', step).property('value', get());
      });
    },
    button(id, label, fn, hidden) {
      const b = actions.append('button').attr('type', 'button').attr('id', `viz-${id}`).on('click', fn);
      sliders.push(() => b.text(say(label)).style('display', hidden?.() ? 'none' : null));
      return b;
    },
    text(a, b) { read.text(a); story.text(b); },
    // [đúng?, câu khi đúng, câu khi hỏng]
    conclude(rows) {
      concl.selectAll('li').data(rows).join('li').attr('class', d => (d[0] ? null : 'is-broken')).text('')
        .call(li => { li.append('span').text(d => (d[0] ? '✓' : '✗')); li.append('span').text(d => (d[0] ? d[1] : d[2])); });
    },
    // Kéo hoặc chạm trên một đồ thị. fn(tọa độ x, y theo đơn vị dữ liệu, bắt đầu?)
    drag(svg, fn, vertical = false) {
      svg.classed('drag', true).style('touch-action', vertical ? 'none' : 'pan-y');
      const go = (e, first) => {
        const P = svg.node().__frame; if (!P) return;
        const [a, b] = d3.pointer(e, svg.node());
        stop(); fn(P.X.invert(a), P.Y.invert(b), first); draw();
      };
      svg.on('pointerdown', e => { svg.node().setPointerCapture(e.pointerId); go(e, true); }).on('pointermove', e => { if (e.buttons) go(e, false); });
    },
    start() { mark(null); draw(); ro.observe(container); },
    destroy() { stop(); off(); ro.disconnect(); root.remove(); },
  };
}

// Giấy ô ly và trục. x, y: miền dữ liệu. sx, sy: bước vạch lớn (mỗi ô lớn chia 5). Trả về bút vẽ theo tọa độ dữ liệu.
export function frame(g, w, H, { x, y, sx, sy, xl = '', yl = '', left = 34 }) {
  const d3 = window.d3, id = `clip-${++uid}`;
  const X = d3.scaleLinear(x, [left, w - 10]), Y = d3.scaleLinear(y, [H - 24, 8]);
  const seg = (to, cls, x1, y1, x2, y2) => to.append('line').attr('class', cls).attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2);
  const ticks = ([a, b], s) => d3.range(Math.ceil(a / s - 1e-9), Math.floor(b / s + 1e-9) + 1);
  for (const big of [false, true]) {
    for (const k of ticks(x, sx / 5)) if ((k % 5 === 0) === big) seg(g, big ? 'g1' : 'g2', X(k * sx / 5), Y(y[0]), X(k * sx / 5), Y(y[1]));
    for (const k of ticks(y, sy / 5)) if ((k % 5 === 0) === big) seg(g, big ? 'g1' : 'g2', X(x[0]), Y(k * sy / 5), X(x[1]), Y(k * sy / 5));
  }
  const at0 = ([a, b]) => Math.min(b, Math.max(a, 0));
  seg(g, 'axis', X(x[0]), Y(at0(y)), X(x[1]), Y(at0(y)));
  seg(g, 'axis', X(at0(x)), Y(y[0]), X(at0(x)), Y(y[1]));
  const label = (to, cls, px, py, s, anchor = 'start') => to.append('text').attr('class', `halo ${cls}`).attr('x', px).attr('y', py).attr('text-anchor', anchor).text(s);
  for (const k of ticks(x, sx)) if (X(k * sx) < w - (xl ? 14 + 7 * xl.length : 0)) label(g, '', X(k * sx), H - 7, short(k * sx), 'middle');
  for (const k of ticks(y, sy)) label(g, '', left - 6, Y(k * sy) + 4, short(k * sy), 'end');
  if (xl) label(g, 'm', w - 8, H - 7, xl, 'end');
  if (yl) label(g, 'm', left + 8, 20, yl);
  g.append('clipPath').attr('id', id).append('rect').attr('x', X(x[0])).attr('y', Y(y[1]) - 2).attr('width', X(x[1]) - X(x[0])).attr('height', Y(y[0]) - Y(y[1]) + 4);
  const ink = g.append('g').attr('clip-path', `url(#${id})`), top = g.append('g');
  const inside = (a, b) => a >= x[0] - 1e-9 && a <= x[1] + 1e-9 && b >= y[0] - 1e-9 && b <= y[1] + 1e-9;
  const P = {
    X, Y, w, H,
    line: (cls, x1, y1, x2, y2) => seg(ink, cls, X(x1), Y(y1), X(x2), Y(y2)),
    curve: (cls, pts) => pts.length > 1 && ink.append('path').attr('class', cls).attr('d', d3.line()(pts.map(([a, b]) => [X(a), Y(b)]))),
    poly: pts => ink.append('path').attr('class', 'area').attr('d', d3.line()(pts.map(([a, b]) => [X(a), Y(b)])) + 'Z'),
    dot: (cls, a, b, r = 6) => inside(a, b) && top.append('circle').attr('class', cls).attr('cx', X(a)).attr('cy', Y(b)).attr('r', r),
    text: (cls, a, b, s, { anchor = 'start', dx = 0, dy = 0 } = {}) => label(top, cls, Math.min(w - 4, Math.max(left, X(a))) + dx, Math.min(H - 28, Math.max(18, Y(b) + dy)), s, anchor),
    arrow(cls, x1, y1, x2, y2) {
      const a = X(x1), b = Y(y1), c = X(x2), d = Y(y2), t = Math.atan2(d - b, c - a), h = 11;
      if (Math.hypot(c - a, d - b) < 2) return;
      seg(top, cls, a, b, c, d);
      top.append('path').attr('class', `head ${cls}`).attr('d', `M${c} ${d}L${c - h * Math.cos(t - 0.42)} ${d - h * Math.sin(t - 0.42)}L${c - h * Math.cos(t + 0.42)} ${d - h * Math.sin(t + 0.42)}Z`);
    },
  };
  g.node().__frame = P;
  return P;
}
