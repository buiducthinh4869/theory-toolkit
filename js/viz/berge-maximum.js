// Mô phỏng Berge. Phần trên là toán thuần (tests/ dùng trực tiếp), phần dưới là hình.
// Toán: max f(x,θ) trên C(θ). Mỗi phản ví dụ phá đúng MỘT điều kiện, ba điều kiện kia vẫn thỏa.

import { L as tr, lang, onLang, t as pick } from '../core/i18n.js';
import { num, short } from '../core/vizkit.js';

const seg = (lo, hi, open = false) => ({ lo, hi, open });   // đoạn đóng [lo,hi] hoặc khoảng mở (lo,hi)
const identity = x => x;

export const THETA = [-1, 1];
export const price = t => 1 + t / 3;                         // giá gạo, thu nhập m = 1

export const CASES = {
  base:    { f: identity, C: t => seg(0, 1 / price(t)) },
  lhc:     { f: identity, C: t => (t <= 0 ? seg(0, 1) : seg(0, 0)) },
  uhc:     { f: identity, C: t => (t <= 0 ? seg(0, 0) : seg(0, 1)) },
  compact: { f: identity, C: () => seg(0, 1, true) },
  fcont:   { f: x => (x < 1 ? x : 0), C: () => seg(0, 1) },
};
export const CONDITIONS = ['lhc', 'uhc', 'compact', 'fcont'];

// Nghiệm giải tích. f tăng trên [0,1) ở mọi trường hợp, nên sup luôn là hi.
export function solve(name, t) {
  const c = CASES[name].C(t);
  const attained = name !== 'compact' && name !== 'fcont';
  return { sup: c.hi, attained, argmax: attained ? c.hi : null };
}

// Dãy khả thi với f(x_n) → 1
export const sequence = n => n / (n + 1);

// Trạng thái kết luận của định lý: true, false, hoặc null khi không xác định
export function conclusions(name) {
  if (name === 'base') return { exists: true, Vcont: true, argmaxUhc: true };
  if (name === 'lhc' || name === 'uhc') return { exists: true, Vcont: false, argmaxUhc: false };
  return { exists: false, Vcont: null, argmaxUhc: null };
}

/* ---------- hình ---------- */

const LABELS = { lhc: { vi: 'C là lhc', en: 'C is lhc' }, uhc: { vi: 'C là uhc', en: 'C is uhc' }, compact: 'C(θ) compact', fcont: { vi: 'f liên tục', en: 'f continuous' } };
const N_MAX = 30;

function say(name, t, n) {
  const x = num(sequence(n));
  return {
    base: tr('Giá p = 1 + θ/3, thu nhập bằng 1, hộ chỉ mua gạo. Giá tăng thì tập mua được co lại từ từ. V giảm liên tục. Ở đây nghiệm duy nhất, nên cầu cũng liên tục.', 'The price is p = 1 + θ/3, income is 1 and the household buys only rice. As the price rises the affordable set shrinks gradually. V falls continuously. The maximizer is unique here, so demand is continuous too.'),
    lhc: t <= 0
      ? tr('Điểm x = 1 vẫn mua được, nên V = 1. Kéo θ qua 0 để xem điểm này biến mất.', 'The point x = 1 is still affordable, so V = 1. Move θ past 0 to see this point vanish.')
      : tr('Chỉ còn x = 0. Điểm x = 1 khả thi tại θ = 0 nhưng không có điểm khả thi nào ở gần nó khi θ > 0. V rơi từ 1 xuống 0.', 'Only x = 0 is left. The point x = 1 is feasible at θ = 0, but no feasible point is near it for θ > 0. V drops from 1 to 0.'),
    uhc: t <= 0
      ? tr('Chỉ có x = 0, nên V = 0. Kéo θ qua 0 để xem tập khả thi bung ra.', 'Only x = 0 is feasible, so V = 0. Move θ past 0 to see the feasible set expand.')
      : tr('Cả đoạn [0, 1] xuất hiện ngay sau θ = 0, gồm các điểm ở xa C(0) = {0}. V vọt từ 0 lên 1.', 'The whole interval [0, 1] appears right after θ = 0, including points far from C(0) = {0}. V jumps from 0 to 1.'),
    compact: tr(`C(θ) = (0, 1) thiếu hai đầu mút. Điểm thứ ${n} cho f = ${x}, vẫn dưới 1. Kéo n: luôn có điểm tốt hơn, không có điểm tốt nhất.`, `C(θ) = (0, 1) lacks its endpoints. Point number ${n} gives f = ${x}, still below 1. Move n: there is always a better point and never a best one.`),
    fcont: tr(`f(x) = x khi x < 1, nhưng f(1) = 0. Điểm thứ ${n} cho f = ${x}. Dãy tiến về x = 1, và đúng tại đó f rơi xuống 0. Không có điểm tốt nhất.`, `f(x) = x for x < 1, but f(1) = 0. Point number ${n} gives f = ${x}. The sequence tends to x = 1, exactly where f drops to 0. There is no best point.`),
  }[name];
}

export function mount(container, { onConditionChange } = {}) {
  const d3 = window.d3;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let name = 'base', t = 0.4, n = 8;
  let seen = [THETA[0], 0.4];           // phần của V(θ) đã vẽ
  let raf = 0;

  const root = d3.select(container).append('div').attr('class', 'viz');
  const note = root.append('p').attr('class', 'viz-note');
  const chips = root.append('div').attr('class', 'viz-conds').attr('role', 'group')
    .selectAll('button').data(CONDITIONS).join('button').attr('type', 'button').attr('id', d => `viz-${d}`)
    .on('click', (_, d) => setCondition(d, name === d));
  chips.append('span').attr('class', 'mark').attr('aria-hidden', 'true');
  chips.append('span').attr('class', 'txt');

  const plots = root.append('div').attr('class', 'viz-plots');
  const left = plots.append('div');
  const headA = left.append('h4');
  const svgA = left.append('svg').attr('role', 'img');
  const right = plots.append('div');
  const headB = right.append('h4');
  const svgB = right.append('svg').attr('role', 'img').attr('class', 'drag');

  const control = root.append('div').attr('class', 'viz-control');
  const label = control.append('label').attr('for', 'viz-slider');
  const slider = control.append('input').attr('type', 'range').attr('id', 'viz-slider')
    .on('input', e => { stop(); usesN() ? setN(+e.target.value) : setTheta(+e.target.value); });
  const play = control.append('button').attr('type', 'button').attr('id', 'viz-play').on('click', () => sweep(true));

  const out = root.append('div').attr('class', 'viz-out');
  const text = out.append('div').attr('class', 'viz-say');
  const read = text.append('p').attr('class', 'viz-read');
  const story = text.append('p');
  const concl = out.append('ul').attr('class', 'viz-concl');

  const usesN = () => name === 'compact' || name === 'fcont';
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  function setTheta(v) { t = v; seen = [Math.min(seen[0], v), Math.max(seen[1], v)]; draw(); }
  function setN(v) { n = v; draw(); }

  // Chạy tham số từ đầu đến cuối: cùng một việc như kéo slider.
  function sweep(full) {
    stop();
    const [a, b] = usesN() ? [1, full ? N_MAX : 12] : [THETA[0], full ? THETA[1] : 0.5];
    const put = v => (usesN() ? setN(Math.round(v)) : setTheta(Math.round(v * 100) / 100));
    if (!usesN()) seen = [a, a];
    if (still.matches) return put(b);
    const ms = full ? 2600 : 1800, t0 = performance.now();
    const tick = now => {
      const s = Math.min(1, Math.max(0, (now - t0) / ms));
      put(a + (b - a) * s);
      raf = s < 1 ? requestAnimationFrame(tick) : 0;
    };
    raf = requestAnimationFrame(tick);
  }

  function setCondition(cond, holds) {
    if (!CONDITIONS.includes(cond)) return;
    const next = holds ? (name === cond ? 'base' : name) : cond;
    if (next === name) return;
    name = next;
    syncState();
    sweep(false);
  }

  function syncState() {
    const states = Object.fromEntries(CONDITIONS.map(c => [c, c !== name]));
    chips.classed('is-broken', c => !states[c]).attr('aria-pressed', c => String(!states[c]))
      .attr('aria-label', c => `${pick(LABELS[c])}: ${states[c] ? tr('thỏa', 'holds') : tr('bị phá', 'broken')}`);
    chips.select('.mark').text(c => (states[c] ? '✓' : '✗'));
    chips.select('.txt').text(c => pick(LABELS[c]));
    note.text(tr('Ví dụ minh họa, không phải chứng minh', 'An illustration, not a proof'));
    headA.text(tr('Chọn x tốt nhất trong C(θ)', 'Choose the best x in C(θ)'));
    headB.text(tr('Giá trị tối đa khi θ thay đổi', 'Maximum value as θ changes'));
    concl.attr('aria-label', tr('Kết luận của định lý', 'Conclusions of the theorem'));
    slider.attr('min', usesN() ? 1 : THETA[0]).attr('max', usesN() ? N_MAX : THETA[1]).attr('step', usesN() ? 1 : 0.01)
      .attr('aria-label', usesN() ? tr('Số thứ tự n của dãy', 'Index n of the sequence') : tr('Tham số θ', 'Parameter θ'));
    play.text(usesN() ? tr('Chạy dãy', 'Run the sequence') : tr('Quét θ', 'Sweep θ'));
    const k = conclusions(name);
    concl.selectAll('li').data([
      [k.exists, tr('Có nghiệm tối ưu: C*(θ) khác rỗng', 'A maximizer exists: C*(θ) is nonempty'), tr('Không có nghiệm: C*(θ) rỗng với mọi θ', 'No maximizer: C*(θ) is empty for every θ')],
      [k.Vcont, tr('V liên tục', 'V is continuous'), k.Vcont === null ? tr('V không xác định vì không đạt max', 'V is undefined because the maximum is not attained') : tr('V nhảy tại θ = 0', 'V jumps at θ = 0')],
      [k.argmaxUhc, tr('C* là uhc', 'C* is uhc'), k.argmaxUhc === null ? tr('Không còn nghiệm để nói về C*', 'There is no maximizer, so C* is empty') : tr('C* không uhc tại θ = 0', 'C* is not uhc at θ = 0')],
    ]).join('li').attr('class', d => (d[0] ? '' : 'is-broken')).html('')
      .call(li => { li.append('span').text(d => (d[0] ? '✓' : '✗')); li.append('span').text(d => (d[0] ? d[1] : d[2])); });
    onConditionChange?.(states);
  }

  /* Vẽ. Hình nhỏ nên vẽ lại toàn bộ mỗi khung. */
  const L = (g, cls, x1, y1, x2, y2) => g.append('line').attr('class', cls).attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2);
  const dot = (g, cls, x, y, r = 5) => g.append('circle').attr('class', cls).attr('cx', x).attr('cy', y).attr('r', r);
  const txt = (g, cls, x, y, s, anchor = 'start') => g.append('text').attr('class', `halo ${cls}`).attr('x', x).attr('y', y).attr('text-anchor', anchor).text(s);

  // Ô ly: ô nhỏ 0,1 đơn vị, ô lớn 0,5 đơn vị
  function grid(g, x, y) {
    const steps = ([a, b]) => d3.range(Math.ceil(a * 10 - 1e-9), Math.floor(b * 10 + 1e-9) + 1);
    const [x0, x1] = x.range(), [y0, y1] = y.range();
    for (const big of [false, true]) {
      for (const k of steps(x.domain())) if ((k % 5 === 0) === big) L(g, big ? 'g1' : 'g2', x(k / 10), y0, x(k / 10), y1);
      for (const k of steps(y.domain())) if ((k % 5 === 0) === big) L(g, big ? 'g1' : 'g2', x0, y(k / 10), x1, y(k / 10));
    }
  }

  function drawSlice(w) {
    const H = w < 420 ? 178 : 356, g = svgA;
    g.attr('height', H).attr('viewBox', `0 0 ${w} ${H}`).selectAll('*').remove();
    const x = d3.scaleLinear([-0.1, 1.6], [30, w - 8]), y = d3.scaleLinear([-0.1, 1.6], [H - 26, 8]);
    const { f, C } = CASES[name], c = C(t), s = solve(name, t);
    grid(g, x, y);
    L(g, 'axis', x(-0.1), y(0), x(1.6), y(0)); L(g, 'axis', x(0), y(-0.1), x(0), y(1.6));
    for (const v of [0.5, 1, 1.5]) {
      txt(g, '', x(v), H - 8, short(v), 'middle');
      txt(g, '', 24, y(v) + 4, short(v), 'end');
    }

    const fEnd = name === 'fcont' ? 1 : 1.6;
    L(g, 'faint', x(0), y(0), x(fEnd), y(fEnd));
    txt(g, 'm', x(0.55), y(0.55) - 12, name === 'fcont' ? 'f(x)' : 'f(x) = x', 'end');

    // Mức V hoặc cận trên đúng
    L(g, 'dash', x(0), y(s.sup), x(1.6), y(s.sup));
    txt(g, s.attained ? 'm' : 'red', x(1.6), y(s.sup) - 8, s.attained ? `V(θ) = ${short(s.sup)}` : tr('sup = 1, không đạt', 'sup = 1, not attained'), 'end');

    // C(θ) trên trục hoành và phần đồ thị f nằm trên C(θ)
    if (c.hi > c.lo) {
      L(g, 'main', x(c.lo), y(0), x(c.hi), y(0)).attr('stroke-width', 6).style('stroke-width', 6).style('stroke-linecap', 'butt');
      L(g, 'main', x(c.lo), y(c.lo), x(c.hi), y(c.hi));
    }
    const end = c.open ? 'hole red' : 'dot';
    dot(g, end, x(c.lo), y(0)); if (c.hi > c.lo) dot(g, end, x(c.hi), y(0));
    txt(g, 'm', x(c.hi > c.lo ? (c.lo + c.hi) / 2 : 0.08), y(0) - 12, 'C(θ)', c.hi > c.lo ? 'middle' : 'start');

    if (s.attained) {
      L(g, 'dash', x(s.argmax), y(0), x(s.argmax), y(s.sup));
      dot(g, 'dot', x(s.argmax), y(f(s.argmax)), 7);
      if (name === 'lhc' && t > 0) { L(g, 'dash red', x(1), y(0), x(1), y(1)); dot(g, 'hole red', x(1), y(1)); dot(g, 'hole red', x(1), y(0)); txt(g, 'red', x(1) + 10, y(0.3), tr('x = 1 biến mất', 'x = 1 vanishes')); }
      if (name === 'uhc' && t > 0) txt(g, 'red', x(1) + 10, y(0.3), tr('x = 1 xuất hiện', 'x = 1 appears'));
    } else {
      for (let k = 1; k <= n; k++) dot(g, 'dot', x(sequence(k)), y(sequence(k)), k === n ? 6 : 3);
      L(g, 'dash', x(sequence(n)), y(0), x(sequence(n)), y(sequence(n)));
      dot(g, 'hole red', x(1), y(1));
      if (name === 'fcont') { L(g, 'dash red', x(1), y(1), x(1), y(0)); dot(g, 'dot red', x(1), y(0)); txt(g, 'red', x(1) + 10, y(0) - 10, 'f(1) = 0'); }
    }
    if (s.sup > 0.2) txt(g, 'm', x(1.6), y(0) - 8, 'x', 'end');   // V = 0 thì nhãn V(θ) chiếm chỗ này
    g.attr('aria-label', tr(`Hàm f trên tập khả thi. ${read.text()}`, `f on the feasible set. ${read.text()}`));
  }

  function drawTheta(w) {
    const small = w < 420, hV = small ? 108 : 206, hC = small ? 66 : 108, gap = small ? 16 : 26, H = hV + gap + hC + 26, g = svgB;
    g.attr('height', H).attr('viewBox', `0 0 ${w} ${H}`).selectAll('*').remove();
    const x = d3.scaleLinear(THETA, [30, w - 10]);
    const yV = d3.scaleLinear([-0.1, 1.6], [hV, 6]), yC = d3.scaleLinear([-0.1, 1.6], [hV + gap + hC, hV + gap]);
    const jump = name === 'lhc' || name === 'uhc', area = d3.area().x(d => x(d)).y0(d => yC(CASES[name].C(d).lo)).y1(d => yC(CASES[name].C(d).hi));
    for (const y of [yV, yC]) {
      grid(g, x, y);
      L(g, 'axis', x(-1), y(0), x(1), y(0));
      for (const v of [0, 1]) txt(g, '', 24, y(v) + 4, v, 'end');
    }
    for (const v of [-1, 0, 1]) txt(g, '', x(v), H - 6, String(v).replace('-', '−'), 'middle');
    txt(g, 'm', x(1) - 4, H - 6, 'θ', 'end').attr('dx', -14);

    // Đồ thị của C: cho trước, nên hiện toàn bộ
    const span = jump ? (name === 'lhc' ? [-1, 0] : [1e-9, 1]) : THETA;
    g.append('path').attr('class', 'area').attr('d', area(d3.range(0, 41).map(i => span[0] + (span[1] - span[0]) * i / 40)));
    if (jump) {
      const rest = name === 'lhc' ? [0, 1] : [-1, 0], edge = name === 'lhc' ? 'main red' : 'dash red';
      L(g, 'main', x(rest[0]), yC(0), x(rest[1]), yC(0));
      L(g, edge, x(0), yC(0), x(0), yC(1));
      if (name === 'uhc') dot(g, 'hole red', x(0), yC(1), 4);
      else dot(g, 'dot red', x(0), yC(1), 4);
      dot(g, 'dot', x(0), yC(0), 4);
    }
    if (name === 'compact') for (const v of [0, 1]) L(g, 'dash red', x(-1), yC(v), x(1), yC(v));
    txt(g, 'm', name === 'lhc' ? x(-0.95) : x(0.95), yC(0.4), 'C(θ)', name === 'lhc' ? 'start' : 'end');

    // Đường dẫn tại θ đang chọn
    if (!usesN()) L(g, 'faint', x(t), 4, x(t), hV + gap + hC);

    if (usesN()) {
      L(g, 'dash red', x(-1), yV(1), x(1), yV(1));
      txt(g, 'red', x(0), yV(1) - 10, tr('sup = 1 với mọi θ, nhưng max không tồn tại', 'sup = 1 for every θ, but no maximum exists'), 'middle');
    } else {
      // V(θ): chỉ vẽ phần θ đã đi qua
      const V = d => solve(name, d).sup, line = d3.line().x(d => x(d)).y(d => yV(V(d)));
      const piece = (a, b) => b > a && g.append('path').attr('class', 'main').attr('d', line(d3.range(0, 61).map(i => a + (b - a) * i / 60)));
      const [a, b] = seen;
      if (!jump) piece(a, b);
      else {
        piece(a, Math.min(b, 0)); piece(Math.max(a, 1e-9), b);
        if (b > 0) { L(g, 'dash red', x(0), yV(0), x(0), yV(1)); dot(g, 'dot red', x(0), yV(V(0))); dot(g, 'hole red', x(0), yV(V(1e-9))); }
      }
      dot(g, 'dot', x(t), yV(V(t)), 7);
      const flip = t > 0.3;
      txt(g, 'm', x(t) + (flip ? -10 : 12), yV(V(t)) - 12, 'V(θ)', flip ? 'end' : 'start');
    }
    svgB.node().__x = x;
    g.attr('aria-label', tr(`Đồ thị V và tập khả thi theo θ. ${read.text()}`, `V and the feasible set against θ. ${read.text()}`));
  }

  function draw() {
    const c = CASES[name].C(t), s = solve(name, t);
    const set = c.open ? tr('(0; 1)', '(0, 1)') : c.hi > c.lo ? `[0${lang() === 'en' ? ',' : ';'} ${short(c.hi)}]` : '{0}';
    label.text(usesN() ? `n = ${n}` : `θ = ${num(t)}`);
    slider.property('value', usesN() ? n : t);
    read.text(usesN() ? `C(θ) = ${set}. xₙ = n/(n+1) = ${num(sequence(n))}.` : tr(`C(θ) = ${set}. V(θ) = ${short(s.sup)}, đạt tại x = ${short(s.argmax)}.`, `C(θ) = ${set}. V(θ) = ${short(s.sup)}, attained at x = ${short(s.argmax)}.`));
    story.text(say(name, t, n));
    drawSlice(svgA.node().clientWidth || 340);
    drawTheta(svgB.node().clientWidth || 340);
  }

  // Kéo trực tiếp trên đồ thị θ
  const drag = e => {
    if (usesN() || (e.type === 'pointermove' && !e.buttons)) return;
    stop();
    const v = svgB.node().__x.invert(d3.pointer(e, svgB.node())[0]);
    setTheta(Math.round(Math.max(-1, Math.min(1, v)) * 100) / 100);
  };
  svgB.on('pointerdown', e => { svgB.node().setPointerCapture(e.pointerId); drag(e); }).on('pointermove', drag);

  let width = 0;
  const ro = new ResizeObserver(() => { const w = container.clientWidth; if (w !== width) { width = w; draw(); } });
  const off = onLang(() => { syncState(); draw(); });
  syncState(); draw(); ro.observe(container);

  return { setCondition, destroy() { stop(); off(); ro.disconnect(); root.remove(); } };
}
