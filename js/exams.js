import { bi, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { both, fail, opening } from './core/parts.js';
import { get } from './core/store.js';

const root = document.getElementById('page');
const FIELDS = [['math', 1, 'Nền toán', 'Mathematics'], ['micro', 2, 'Vi mô', 'Microeconomics'], ['macro', 3, 'Vĩ mô', 'Macroeconomics'], ['metrics', 4, 'Kinh tế lượng', 'Econometrics']];
(async () => {
  const { index } = await initShell(), exams = index?.exams ?? [];
  const row = e => { const got = get(`exam:${e.id}`)?.got ?? {}, n = Object.keys(got).length;
    return h('li', {}, h('a', { cls: 't', href: `exam.html?id=${e.id}` }, bi(e.title)), h('p', {}, bi(e.intro)),
      h('p', { cls: 'meta' }, both(`${e.minutes} phút, ${e.questions} câu, dùng ${e.cards.length} thẻ.`, `${e.minutes} minutes, ${e.questions} questions, uses ${e.cards.length} cards.`), n > 0 && both(` Đã tự chấm ${n} ý.`, ` ${n} parts marked.`))); };
  root.replaceChildren(opening({ vi: 'Đề thi tổng hợp', en: 'Comprehensive exams' }, h('p', { cls: 'lede plain' }, both('Mỗi đề nối nhiều thẻ như một đề qualifying năm nhất PhD. Làm trên giấy trong thời gian ghi sẵn, rồi mở lời giải từng ý và tự chấm. Trang sẽ chỉ ra những thẻ cần ôn lại.',
    'Each paper combines many cards, like a first-year PhD qualifying exam. Work on paper within the stated time, then open the solution of each part and mark yourself. The page points to the cards that need review.')),
    h('div', { cls: 'btns' }, h('a', { cls: 'button', href: 'problems.html' }, both(`Rút đề từ ${index?.counts?.exercises ?? ''} bài tập`, `Draw a paper from ${index?.counts?.exercises ?? ''} problems`)))),
  ...FIELDS.flatMap(([f, hue, vi, en]) => { const list = exams.filter(e => e.field === f); return list.length ? [h('div', { cls: 'shead', 'data-hue': hue }, h('h2', {}, both(vi, en)), h('span', {}, both(`${list.length} đề`, `${list.length} paper${list.length > 1 ? 's' : ''}`))), h('ul', { cls: 'examlist', 'data-hue': hue }, ...list.map(row))] : []; }));
})().catch(fail(root));
