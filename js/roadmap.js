import { loadIndex } from './core/cards.js';
import { h } from './core/render.js';
import { initTheme } from './core/theme.js';
import { isDone, record, setDone, sync } from './core/progress.js';

const root = document.getElementById('page');
initTheme(document.getElementById('theme'));

// ch: chương Acemoglu (draft v1.1, 2007); card: id thẻ
const LEVELS = [
  { name: 'A. Bắt buộc trước PhD', items: [
    { text: 'Toán nền', ch: [29, 30, 31] },
    { text: 'Quy hoạch động, điều khiển tối ưu, Ramsey', ch: [6, 7, 8] },
    { text: 'Tầng 2: KKT, envelope, hàm ẩn', card: ['kkt-cq', 'envelope', 'implicit-function'] }] },
  { name: 'B. Theo lĩnh vực', items: [
    { text: 'Quy hoạch động ngẫu nhiên', ch: [16, 17] },
    { text: 'Search và matching (DMP)', card: ['dmp'] },
    { text: 'Monotone comparative statics', card: ['topkis'] }] },
  { name: 'C. Theo việc cụ thể', items: [
    { text: 'Mechanism design, ở mức làm việc được', card: ['myerson-ironing'] },
    { text: 'Điểm bất động, ở mức hiểu điều kiện', card: ['brouwer-kakutani'] }] },
];
const ENOUGH = [
  ['bellman', 'Viết bài toán Bellman cho model của mình và kiểm tra điều kiện để toán tử Bellman là ánh xạ co.', 'contraction-vfi'],
  ['ramsey', 'Rút ra phương trình Euler và transversality. Vẽ sơ đồ pha Ramsey và giải thích saddle path.', 'ramsey-phase'],
  ['comparative-statics', 'Chứng minh dấu comparative statics trong model hai thời kỳ không cần dạng hàm cụ thể.', 'topkis'],
  ['vfi', 'Viết value function iteration và kiểm tra với nghiệm đóng.', 'contraction-vfi'],
  ['ghkt', 'Đọc phần model của Golosov, Hassler, Krusell và Tsyvinski (2014, Econometrica) về thuế tối ưu với nhiên liệu hóa thạch, và tự dựng lại công thức chính.', null],
];

function render(index) {
  const card = id => {
    const c = index.cards.find(x => x.id === id);
    if (!c?.ready) return h('span', { cls: 'todo' }, `${c?.title ?? id} (chưa có thẻ)`);
    const { box } = record(id);
    return h('a', { href: `card.html?id=${id}` }, `${c.title}${box ? `, hộp ${box}/5` : ''}`);
  };
  const chap = n => index.reading.some(r => r.ch === n) ? h('a', { href: `reading.html?ch=${n}` }, `Acemoglu ch. ${n}`)
    : h('span', { cls: 'todo' }, `Acemoglu ch. ${n} (chưa có phần đọc kèm)`);
  const done = h('p', { cls: 'meta', role: 'status' });
  const count = () => { done.textContent = `Đã đạt ${ENOUGH.filter(([id]) => isDone('criterion', id)).length}/${ENOUGH.length} tiêu chí.`; };
  count();
  root.replaceChildren(
    h('header', { cls: 'opening' }, h('h1', { cls: 'title' }, 'Học đến đâu là đủ'),
      h('p', { cls: 'intuition' }, 'Ba mức, xếp theo việc cần làm trước. Cuối trang là năm việc bạn phải tự làm được.')),
    ...LEVELS.map(l => h('section', { cls: 'part' }, h('h2', {}, l.name), h('ul', { cls: 'body road' },
      ...l.items.map(i => h('li', {}, h('h3', {}, i.text), h('div', { cls: 'chips' }, ...(i.ch ?? []).map(chap), ...(i.card ?? []).map(card))))))),
    h('section', { cls: 'part' }, h('h2', {}, 'Tiêu chí “đủ”'), h('div', { cls: 'body' }, done,
      h('ul', { cls: 'checks' }, ...ENOUGH.map(([id, text, ref]) => h('li', {},
        h('label', { for: `c-${id}` }, h('input', { type: 'checkbox', id: `c-${id}`, checked: isDone('criterion', id), onchange: e => { setDone('criterion', id, e.target.checked); count(); sync().catch(() => {}); } }), h('span', {}, text)),
        ref && h('p', { cls: 'go' }, card(ref))))))));
}
(async () => {
  const index = await loadIndex();
  render(index);
  if (await sync().catch(() => 'off') === 'ok') render(index);
})().catch(e => { console.error(e); root.replaceChildren(h('p', { cls: 'page-message' }, e.message)); });
