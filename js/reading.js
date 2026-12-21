import { allCards, loadReading, loadSources, safeUrl, sectionId } from './core/cards.js';
import { bi, biRich, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { both, opening, part, setTitle } from './core/parts.js';
import { isDone, setDone, sync } from './core/progress.js';
import { mountViz } from './core/viz.js';

const OCW = 'https://ocw.mit.edu/courses/economics/14-452-economic-growth-fall-2016/';
const root = document.getElementById('page');
const link = (url, ...text) => (safeUrl(url) ? h('a', { href: url, rel: 'noopener' }, ...text) : h('span', {}, ...text));
const chapterName = (ch, title) => [both(`Chương ${ch}. `, `Chapter ${ch}. `), bi(title)];

// Danh sách chương khi địa chỉ không có ?ch=
async function list(index) {
  const book = (await loadSources()).find(s => s.id === 'acemoglu-2007');
  root.replaceChildren(opening({ vi: 'Đọc kèm giáo trình', en: 'Reading companion' },
    h('p', { cls: 'lede plain' }, both('Mở sách bên cạnh: ', 'Keep the book open: '), link(book.url, `${book.author}, ${book.title}` + (book.year ? ` (${book.year})` : "")), both('. Trang này đi cùng từng mục, không thay sách.', '. These pages follow the sections. They do not replace the book.'))),
  part(null, { vi: 'Các chương', en: 'Chapters' }, null, h('ul', { cls: 'road' }, ...book.chapters.map(c => {
    const has = index.reading.find(r => String(r.ch) === c.ch);
    return h('li', {}, h('h3', {}, has ? h('a', { href: `reading.html?ch=${c.ch}` }, ...chapterName(c.ch, c.title)) : h('span', {}, ...chapterName(c.ch, c.title))),
      h('p', { cls: 'meta' }, !has ? both('Chưa có phần đọc kèm', 'No companion yet') : has.title.vi.startsWith('MẪU') ? both('Mới có dữ liệu mẫu để thử giao diện', 'Sample data only, to test the layout') : both('Đã có phần đọc kèm', 'Companion available')));
  }))));
}

async function chapter(ch, index) {
  const data = await loadReading(ch), cards = allCards(index), jobs = [];
  setTitle({ vi: `Chương ${data.ch}, đọc kèm`, en: `Chapter ${data.ch}, reading companion` });
  const ids = data.sections.map((s, i) => sectionId(data.ch, s, i));
  const bar = h('progress', { max: ids.length, 'aria-label': 'Tiến độ đọc / Reading progress' }), note = h('p', { cls: 'meta', role: 'status' });
  const count = () => { const n = ids.filter(id => isDone('section', id)).length; bar.value = n; note.replaceChildren(both(`Đã đọc ${n}/${ids.length} mục.`, `${n} of ${ids.length} sections read.`)); };
  const cardLink = id => { const c = cards.find(x => x.id === id); return id ? h('p', { cls: 'go' }, c?.ready ? h('a', { href: `card.html?id=${id}` }, both('Mở thẻ: ', 'Open the card: '), bi(c.title)) : h('span', {}, bi(c?.title ?? id), both(' (chưa có thẻ)', ' (not written yet)'))) : null; };
  const sections = data.sections.map((s, i) => {
    const btn = h('button', { type: 'button' });
    const show = () => { const d = isDone('section', ids[i]); btn.replaceChildren(d ? both('Đã đọc xong. Bỏ đánh dấu', 'Read. Remove the mark') : both('Đánh dấu đã đọc', 'Mark as read')); btn.setAttribute('aria-pressed', d); btn.className = d ? '' : 'solid'; count(); };
    btn.addEventListener('click', () => { setDone('section', ids[i], !isDone('section', ids[i])); show(); sync().catch(() => {}); });
    show();
    const viz = s.viz && h('div', { cls: 'reading-viz' });
    if (viz) jobs.push(() => mountViz(s.viz, viz));
    return h('section', { cls: 'reading-section', id: ids[i].replace('.', '-') }, h('h2', {}, both(`Mục ${s.section}`, `Section ${s.section.replace('MẪU', 'SAMPLE')}`)), h('p', { cls: 'question' }, bi(s.question)),
      ...s.key_results.map(k => h('div', { cls: 'result' }, biRich(k.text_latex), cardLink(k.card_id))), viz,
      s.checks.length > 0 && h('div', { cls: 'stop' }, h('h3', {}, both('Dừng lại tự kiểm tra', 'Stop and check')), h('ol', {}, ...s.checks.map(c => h('li', {}, biRich(c))))),
      s.pitfalls.length > 0 && h('div', {}, h('h3', {}, both('Bẫy khi đọc', 'Pitfalls')), h('ul', { cls: 'pitfalls' }, ...s.pitfalls.map(p => h('li', {}, biRich(p))))), btn);
  });
  const mode = { 'kỹ': 'close read', 'lướt': 'skim', 'bỏ': 'skip' };
  root.replaceChildren(...[
    h('header', { cls: 'opening' }, h('h1', { cls: 'title' }, ...chapterName(data.ch, data.title)), h('p', { cls: 'by' }, both('Kết quả được viết lại, không phải lời của tác giả sách.', 'Results are restated here. They are not the words of the author.')), bar, note),
    part(null, { vi: 'Lộ trình đọc', en: 'Reading plan' }, null, h('ul', { cls: 'plan' }, ...data.reading_plan.map(p => h('li', {}, h('b', {}, both(p.section, p.section.replace('MẪU', 'SAMPLE'))), h('span', { cls: 'mode' }, both(p.mode, mode[p.mode] ?? p.mode)), h('span', {}, bi(p.why)))))),
    ...sections,
    data.extensions.length > 0 && part(null, { vi: 'Mở rộng: khí hậu và lao động', en: 'Extensions: climate and labour' }, null, h('ul', { cls: 'uses' }, ...data.extensions.map(e => h('li', {}, h('p', { cls: 'ref' }, link(e.url, e.title)), biRich(e.why))))),
    part(null, { vi: 'Tài liệu của tác giả', en: 'Material by the author' }, null, h('p', {}, link(OCW, 'MIT OCW 14.452 Economic Growth (Fall 2016)')))].filter(Boolean));
  for (const job of jobs) await job();
}
(async () => { const { index, params } = await initShell(), ch = params.get('ch'); await (ch ? chapter(ch, index) : list(index)); })()
  .catch(e => { console.error(e); root.replaceChildren(h('p', { cls: 'page-message' }, e.message, ' ', h('a', { href: 'reading.html' }, both('Xem danh sách chương', 'See the list of chapters')))); });
