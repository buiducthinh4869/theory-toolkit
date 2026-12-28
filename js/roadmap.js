import { allCards, moduleHue } from './core/cards.js';
import { bi, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { both, fail, opening, part } from './core/parts.js';
import { all, isDone, record, setDone, sync } from './core/progress.js';

const root = document.getElementById('page');
// Lịch năm nhất: bốn nửa kỳ. Mã môn theo trang chương trình của MIT và Harvard, xem ngày 25/12/2026. Harvard không chia nửa kỳ.
const F = { micro: [2, 'Vi mô', 'Micro'], macro: [3, 'Vĩ mô', 'Macro'], metrics: [4, 'Kinh tế lượng', 'Econometrics'] };
const YEAR = [
  { name: ['Thu, nửa đầu', 'Fall, first half'], micro: ['14.121', '2010a', ['2.1', '2.7', '2.2']], macro: ['14.451', '2010c', ['1.5', '1.6', '1.7']], metrics: ['14.380', '2120', ['1.10', '3.1']], exam: ['math-1', 'micro-1'] },
  { name: ['Thu, nửa sau', 'Fall, second half'], micro: ['14.122', '2010a', ['2.3']], macro: ['14.452', '2010c', ['2.5']], metrics: ['14.381', '2120', ['3.1', '3.2', '3.3', '3.4']], exam: [] },
  { name: ['Xuân, nửa đầu', 'Spring, first half'], micro: ['14.123', '2010b', ['2.7', '2.3', '2.12']], macro: ['14.453', '2010d', ['2.6']], metrics: ['14.382', '2140', ['3.1', '3.3']], exam: [] },
  { name: ['Xuân, nửa sau', 'Spring, second half'], micro: ['14.124', '2010b', ['2.4', '2.8']], macro: ['14.454', '2010d', ['2.9', '2.10']], metrics: ['14.383', '2140', ['3.1', '3.5']], exam: ['micro-2'] },
];
const BEFORE = ['1.0', '1.1', '1.2', '1.3', '1.4', '1.9'], AFTER = ['1.8', '1.11', '2.8', '2.11', '3.5', '3.6', '4.2', '4.3'];
const OFFICIAL = [['https://economics.mit.edu/academic-programs/phd-program/curriculum-and-thesis', 'MIT, Curriculum and Thesis'], ['https://catalog.mit.edu/schools/humanities-arts-social-sciences/economics/economics_subjectstext.pdf', 'MIT, Subjects'], ['https://gsas.harvard.edu/policy/economics', 'Harvard Griffin GSAS, Economics'], ['https://www.hbs.edu/doctoral/phd-programs/business-economics/program-requirements', 'HBS, Business Economics']];
// ch: chương Acemoglu (bản nháp 2007); card: id thẻ; m: module
const LEVELS = [
  { name: { vi: 'A. Bắt buộc trước PhD', en: 'A. Before the PhD' }, items: [
    { text: { vi: 'Dãy số, topo và giải tích lồi', en: 'Sequences, topology and convex analysis' }, m: ['1.0', '1.1', '1.2', '1.3'] },
    { text: { vi: 'Đại số tuyến tính, độ đo và xác suất', en: 'Linear algebra, measure and probability' }, m: ['1.9', '1.10'] },
    { text: { vi: 'Tối ưu tĩnh: KKT, envelope, hàm ẩn', en: 'Static optimization: KKT, envelope, implicit functions' }, card: ['kkt-cq', 'envelope', 'implicit-function'] },
    { text: { vi: 'Quy hoạch động, điều khiển tối ưu, Ramsey', en: 'Dynamic programming, optimal control, Ramsey' }, ch: [6, 7, 8], card: ['contraction-vfi', 'ramsey-phase'] },
    { text: { vi: 'Quy hoạch động ngẫu nhiên', en: 'Stochastic dynamic programming' }, ch: [16, 17], card: ['stochastic-bellman', 'markov-chains'] }] },
  { name: { vi: 'B. Theo lĩnh vực', en: 'B. By field' }, items: [
    { text: { vi: 'Vi mô năm nhất: người tiêu dùng và nhà sản xuất', en: 'First-year micro: consumers and producers' }, m: ['2.1'] },
    { text: { vi: 'Lựa chọn trong bất định', en: 'Choice under uncertainty' }, m: ['2.7'] },
    { text: { vi: 'Cân bằng tổng thể', en: 'General equilibrium' }, m: ['2.2'] },
    { text: { vi: 'Thời gian liên tục: HJB và Itô', en: 'Continuous time: HJB and Itô' }, card: ['hjb', 'ito-brownian'] },
    { text: { vi: 'Search và matching (DMP)', en: 'Search and matching (DMP)' }, card: ['dmp'] },
    { text: { vi: 'Monotone comparative statics', en: 'Monotone comparative statics' }, card: ['topkis'] }] },
  { name: { vi: 'C. Theo việc cụ thể', en: 'C. By task' }, items: [
    { text: { vi: 'Mechanism design, ở mức làm việc được', en: 'Mechanism design, at a working level' }, card: ['myerson-ironing'] },
    { text: { vi: 'Điểm bất động, ở mức hiểu điều kiện', en: 'Fixed points, at the level of the conditions' }, card: ['brouwer-kakutani'] }] },
];
const ENOUGH = [
  ['bellman', { vi: 'Viết bài toán Bellman cho mô hình của mình và kiểm tra điều kiện để toán tử Bellman là ánh xạ co.', en: 'Write the Bellman problem of your own model and check the conditions under which the Bellman operator is a contraction.' }, 'contraction-vfi'],
  ['ramsey', { vi: 'Rút ra phương trình Euler và transversality. Vẽ sơ đồ pha Ramsey và giải thích saddle path.', en: 'Derive the Euler equation and transversality. Draw the Ramsey phase diagram and explain the saddle path.' }, 'ramsey-phase'],
  ['comparative-statics', { vi: 'Chứng minh dấu comparative statics trong mô hình hai thời kỳ không cần dạng hàm cụ thể.', en: 'Prove the sign of a comparative static in a two-period model without a functional form.' }, 'topkis'],
  ['vfi', { vi: 'Viết value function iteration và kiểm tra với nghiệm đóng.', en: 'Code value function iteration and check it against a closed-form solution.' }, 'contraction-vfi'],
  ['ghkt', { vi: 'Đọc phần mô hình của Golosov, Hassler, Krusell và Tsyvinski (2014, Econometrica) về thuế tối ưu với nhiên liệu hóa thạch, và tự dựng lại công thức chính.', en: 'Read the model section of Golosov, Hassler, Krusell and Tsyvinski (2014, Econometrica) on optimal taxes with fossil fuel, and derive the main formula yourself.' }, null],
];

function render(index) {
  const cards = allCards(index), mods = Object.fromEntries(index.layers.flatMap(l => l.modules.map(m => [m.id, m])));
  const card = id => {
    const c = cards.find(x => x.id === id);
    if (!c?.ready) return h('span', { cls: 'todo' }, bi(c?.title ?? id), both(' (chưa có thẻ)', ' (not written yet)'));
    const { box } = record(id);
    return h('a', { href: `card.html?id=${id}` }, bi(c.title), box > 0 && both(`, hộp ${box}/5`, `, box ${box} of 5`));
  };
  const chap = n => (index.reading.some(r => r.ch === n) ? h('a', { href: `reading.html?ch=${n}` }, `Acemoglu ch. ${n}`) : h('span', { cls: 'todo' }, `Acemoglu ch. ${n}`));
  const mod = id => h('a', { href: `module.html?m=${id}` }, `${id} `, bi(mods[id].title));
  const recs = all(), step = id => { const m = mods[id], ready = m.cards.filter(c => c.ready), seen = ready.filter(c => recs[`card/${c.id}`]?.box > 0).length;
    return h('li', { 'data-hue': moduleHue(index, id) }, ready.length ? h('a', { href: `module.html?m=${id}` }, h('i', {}, id), ' ', bi(m.title)) : h('span', { cls: 'todo' }, h('i', {}, id), ' ', bi(m.title)),
      h('small', {}, ready.length ? both(`${seen}/${ready.length} thẻ đã ôn`, `${seen} of ${ready.length} cards reviewed`) : both('đang lên kế hoạch', 'planned'))); };
  const exam = id => { const e = index.exams?.find(x => x.id === id); return e && h('a', { href: `exam.html?id=${id}` }, bi(e.title)); };
  const year = part('year', { vi: 'Lịch năm nhất', en: 'A first-year calendar' }, { vi: 'Mỗi ô là phần việc của nửa kỳ, theo thứ tự nên học.', en: 'Each cell is the work of half a semester, in study order.' },
    h('div', { cls: 'before' }, h('h3', {}, both('Trước khi vào học', 'Before classes start')), h('ul', { cls: 'steps wide' }, ...BEFORE.map(step))),
    h('ol', { cls: 'year' }, ...YEAR.map(t => h('li', {}, h('h3', {}, both(...t.name)), ...Object.entries(F).map(([k, [hue, vi, en]]) => h('div', { cls: 'cell', 'data-hue': hue },
      h('p', { cls: 'field' }, h('b', {}, both(vi, en)), h('small', {}, `MIT ${t[k][0]}, Harvard ${t[k][1]}`)), h('ul', { cls: 'steps' }, ...t[k][2].map(step)))),
      h('div', { cls: 'cell exam' }, ...(t.exam.map(exam).filter(Boolean).length ? [h('p', { cls: 'field' }, h('b', {}, both('Đề thử', 'Mock exams'))), h('ul', { cls: 'steps' }, ...t.exam.map(exam).filter(Boolean).map(a => h('li', {}, a)))] : []))))),
    h('div', { cls: 'before' }, h('h3', {}, both('Từ năm hai, theo lĩnh vực', 'From the second year, by field')), h('ul', { cls: 'steps wide' }, ...AFTER.map(step))),
    h('p', { cls: 'small' }, both('Cách xếp là gợi ý của trang này, không phải của hai trường. Mã môn lấy từ các trang: ', 'The mapping is a suggestion of this site, not of either school. Course numbers come from: '), ...OFFICIAL.flatMap(([u, n], i) => [i ? '; ' : '', h('a', { href: u, target: '_blank', rel: 'noopener' }, n)]), both('. Xem ngày 25/12/2026.', '. Seen on 25 December 2026.')));
  year.classList.add('full');
  const done = h('p', { cls: 'meta', role: 'status' });
  const count = () => { const n = ENOUGH.filter(([id]) => isDone('criterion', id)).length; done.replaceChildren(both(`Đã đạt ${n}/${ENOUGH.length} tiêu chí.`, `${n} of ${ENOUGH.length} criteria met.`)); };
  count();
  root.replaceChildren(opening({ vi: 'Lộ trình', en: 'Roadmap' }, h('p', { cls: 'lede plain' }, both('Lịch năm nhất PhD xếp theo nửa kỳ, rồi các đường học theo mục tiêu. Cuối trang là những việc bạn phải tự làm được.', 'A first-year PhD calendar by half semester, then paths by goal. At the end are the things you should be able to do on your own.'))),
    year,
    ...LEVELS.map(l => part(null, l.name, null, h('ul', { cls: 'road' }, ...l.items.map(i => h('li', {}, h('h3', {}, bi(i.text)), h('div', { cls: 'chips' }, ...(i.m ?? []).map(mod), ...(i.ch ?? []).map(chap), ...(i.card ?? []).map(card))))))),
    part(null, { vi: 'Thế nào là đủ', en: 'What counts as enough' }, null, done, h('ul', { cls: 'checks' }, ...ENOUGH.map(([id, text, ref]) => h('li', {},
      h('label', { for: `c-${id}` }, h('input', { type: 'checkbox', id: `c-${id}`, checked: isDone('criterion', id), onchange: e => { setDone('criterion', id, e.target.checked); count(); sync().catch(() => {}); } }), h('span', {}, bi(text))),
      ref && h('p', { cls: 'go' }, card(ref)))))));
}
(async () => {
  const { index } = await initShell();
  render(index);
  if (await sync().catch(() => 'off') === 'ok') render(index);
})().catch(fail(root));
