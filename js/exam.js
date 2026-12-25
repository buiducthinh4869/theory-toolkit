// Một đề thi: làm trên giấy, tính giờ nếu muốn, mở lời giải từng ý rồi tự chấm. Điểm và giờ còn lại lưu trên trình duyệt này.
import { allCards, loadCard, loadExam, moduleHue } from './core/cards.js';
import { bi, biRich, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { boxCell, both, crumb, fail, part, setTitle } from './core/parts.js';
import { L, onLang } from './core/i18n.js';
import { record } from './core/progress.js';
import { clock, mixExam, parseMix, partKey, tally, weakCards } from './core/score.js';
import { get, set } from './core/store.js';

const root = document.getElementById('page');
const pt = v => both(String(v).replace('.', ','), String(v));                    // điểm lẻ nửa: 3,5 hoặc 3.5
const FIELD = { math: ['Nền toán', 'Mathematics'], micro: ['Vi mô', 'Microeconomics'], macro: ['Vĩ mô', 'Macroeconomics'], metrics: ['Kinh tế lượng', 'Econometrics'], mix: ['Đề tự rút', 'Custom paper'] };

function timer(exam, state, save) {
  const face = h('b', { role: 'timer' }), go = h('button', { type: 'button', cls: 'solid' }), stop = h('button', { type: 'button' }, both('Đặt lại giờ', 'Reset the clock'));
  let since = null, tick = 0;
  const left = () => (state.left ?? exam.minutes * 60) - (since ? (Date.now() - since) / 1000 : 0);
  const draw = () => {
    const s = left(); face.textContent = clock(s); bar.classList.toggle('late', s < 0); bar.classList.toggle('on', !!since);
    go.replaceChildren(since ? both('Tạm dừng', 'Pause') : state.left == null ? both('Bắt đầu tính giờ', 'Start the clock') : both('Chạy tiếp', 'Resume'));
    stop.hidden = !since && state.left == null;
  };
  const hold = () => { state.left = left(); since = null; clearInterval(tick); save(); };
  go.addEventListener('click', () => { if (since) hold(); else { since = Date.now(); tick = setInterval(draw, 1000); } draw(); });
  stop.addEventListener('click', () => { since = null; clearInterval(tick); state.left = null; save(); draw(); });
  addEventListener('pagehide', () => { if (since) { state.left = left(); save(); } });
  const bar = h('div', { cls: 'timer' }, face, go, stop);
  draw();
  return bar;
}

function partView(p, key, letter, state, changed) {
  const open = h('div', { 'aria-live': 'polite' }), marks = h('div', { cls: 'marks', role: 'group', hidden: true });
  const label = () => marks.setAttribute('aria-label', L(`Tự chấm ý ${key}`, `Mark part ${key}`));
  label(); onLang(label);
  const pick = (v, text) => h('button', { type: 'button', 'data-v': v, onclick: () => { if (state.got[key] === v) delete state.got[key]; else state.got[key] = v; paint(); changed(); } }, text);
  marks.append(h('span', {}, both('Tự chấm:', 'Mark yourself:')), pick(0, '0'), pick(0.5, pt(p.points / 2)), pick(1, pt(p.points)));
  const paint = () => marks.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(state.got[key] === Number(b.dataset.v))));
  const box = (cls, name, text) => h('div', { cls: `hint ${cls}` }, h('b', {}, name), biRich(text));
  const hint = p.hint && h('button', { type: 'button' }, both('Gợi ý', 'Hint')), sol = h('button', { type: 'button' }, both('Lời giải', 'Solution'));
  hint?.addEventListener('click', () => { open.prepend(box('h', both('Gợi ý', 'Hint'), p.hint)); hint.remove(); });
  sol.addEventListener('click', () => { open.append(box('s', both('Lời giải', 'Solution'), p.solution)); sol.remove(); hint?.remove(); marks.hidden = false; });
  paint();
  if (key in state.got) marks.hidden = false;
  return h('li', { id: `y-${key}` }, h('div', { cls: 'ask' }, h('span', { cls: 'let' }, `(${letter})`), biRich(p.prompt), h('span', { cls: 'pts' }, both(`${p.points} điểm`, `${p.points} points`))), open, h('div', { cls: 'btns' }, hint, sol, marks));
}

(async () => {
  const query = new URLSearchParams(location.search), spec = query.get('mix'), mix = parseMix(spec), id = mix ? `mix:${spec}` : query.get('id');
  const paper = mix ? Promise.all(mix.map(async x => ({ card: await loadCard(x.card), n: x.n }))).then(mixExam) : loadExam(id);
  const [{ index }, exam] = await Promise.all([initShell(), paper]);
  if (!exam.questions.length) throw new Error(L('Không tìm thấy bài nào của đề này.', 'None of the problems of this paper was found.'));
  const state = { got: {}, left: null, ...get(`exam:${id}`, {}) }, save = () => set(`exam:${id}`, state);
  const cards = Object.fromEntries((index ? allCards(index) : []).map(c => [c.id, c])), total = tally(exam);
  setTitle(exam.title);
  const chip = c => cards[c]?.ready && h('a', { cls: 'cardlink', 'data-hue': moduleHue(index, cards[c].module), href: `card.html?id=${c}` }, boxCell(record(c).box), bi(cards[c].title));
  const result = h('div', {}), scores = exam.questions.map(() => h('p', { cls: 'small score' }));
  function changed() {
    save();
    const t = tally(exam, state.got), weak = weakCards(exam, state.got).filter(c => cards[c]?.ready);
    scores.forEach((s, i) => s.replaceChildren(t.qs[i].marked ? both(`Đã chấm ${String(t.qs[i].points).replace('.', ',')}/${t.qs[i].max}`, `Marked ${t.qs[i].points} of ${t.qs[i].max}`) : both(`${t.qs[i].max} điểm`, `${t.qs[i].max} points`)));
    result.replaceChildren(h('p', { cls: 'total' }, h('b', {}, pt(t.points)), both(`/${t.max} điểm. Đã chấm ${t.marked}/${t.parts} ý.`, ` of ${t.max} points. ${t.marked} of ${t.parts} parts marked.`)),
      ...(weak.length ? [h('p', {}, both('Mất điểm nhiều nhất ở các câu dùng những thẻ này. Ôn theo thứ tự:', 'Most points were lost in questions that use these cards. Review them in this order:')), h('div', { cls: 'cardlinks' }, ...weak.map(chip))]
        : [h('p', { cls: 'small' }, t.marked ? both('Chưa mất điểm ở ý nào đã chấm.', 'No points lost in the parts marked so far.') : both('Mở lời giải của từng ý rồi tự chấm. Thẻ cần ôn sẽ hiện ở đây.', 'Open the solution of each part and mark yourself. The cards to review will appear here.'))]),
      h('div', { cls: 'btns' }, h('button', { type: 'button', onclick: () => { state.got = {}; state.left = null; save(); location.reload(); } }, both('Làm lại từ đầu', 'Start over'))));
  }
  root.dataset.hue = { math: 1, micro: 2, macro: 3, metrics: 4, mix: 5 }[exam.field];
  root.replaceChildren(
    crumb(h('a', { href: 'exams.html' }, both('Đề thi', 'Exams')), h('span', {}, both(...FIELD[exam.field]))),
    h('h1', { cls: 'title' }, bi(exam.title)), h('div', { cls: 'lede plain' }, biRich(exam.intro)),
    h('p', { cls: 'by' }, both(`${exam.minutes} phút, ${exam.questions.length} câu, ${total.max} điểm.`, `${exam.minutes} minutes, ${exam.questions.length} questions, ${total.max} points.`)),
    h('div', { cls: 'examtools' }, timer(exam, state, save), h('button', { type: 'button', cls: 'print', onclick: () => print() }, both('In đề', 'Print the paper'))),
    ...exam.questions.map((q, i) => h('section', { cls: 'part', id: `cau-${i + 1}` },
      h('div', { cls: 'rail' }, h('h2', {}, both(`Câu ${i + 1}. `, `Question ${i + 1}. `), bi(q.title)), scores[i],
        h('details', { cls: 'uses-cards' }, h('summary', {}, both('Thẻ liên quan', 'Related cards')), h('div', { cls: 'cardlinks' }, ...q.cards.map(chip).filter(Boolean)))),
      h('div', { cls: 'body' }, biRich(q.stem), h('ol', { cls: 'parts' }, ...q.parts.map((p, j) => partView(p, partKey(i, j), 'abcdefghij'[j], state, changed)))))),
    part('result', { vi: 'Kết quả', en: 'Result' }, null, result));
  changed();
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})().catch(fail(root));
