import { allCards } from './core/cards.js';
import { bi, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { both, fail, opening, part } from './core/parts.js';
import { isDone, record, setDone, sync } from './core/progress.js';

const root = document.getElementById('page');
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
  const done = h('p', { cls: 'meta', role: 'status' });
  const count = () => { const n = ENOUGH.filter(([id]) => isDone('criterion', id)).length; done.replaceChildren(both(`Đã đạt ${n}/${ENOUGH.length} tiêu chí.`, `${n} of ${ENOUGH.length} criteria met.`)); };
  count();
  root.replaceChildren(opening({ vi: 'Học đến đâu là đủ', en: 'How much is enough' }, h('p', { cls: 'lede plain' }, both('Ba mức, xếp theo việc cần làm trước. Cuối trang là năm việc bạn phải tự làm được.', 'Three levels, ordered by what to do first. At the end are five things you should be able to do on your own.'))),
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
