import { loadIndex, loadReading, loadSources, safeUrl, sectionId } from './core/cards.js';
import { h, inline, rich } from './core/render.js';
import { initTheme } from './core/theme.js';
import { isDone, setDone, sync } from './core/progress.js';
import { mountViz } from './core/viz.js';

const OCW = 'https://ocw.mit.edu/courses/economics/14-452-economic-growth-fall-2016/';
const root = document.getElementById('page');
initTheme(document.getElementById('theme'));
const part = (title, ...kids) => h('section', { cls: 'part' }, h('h2', {}, title), h('div', { cls: 'body' }, ...kids));
const link = (url, text) => (safeUrl(url) ? h('a', { href: url, rel: 'noopener' }, text) : text);

// Danh sách chương khi địa chỉ không có ?ch=
async function list() {
  const [index, sources] = await Promise.all([loadIndex(), loadSources()]);
  const book = sources.find(s => s.id === 'acemoglu-2007');
  root.replaceChildren(h('header', { cls: 'opening' }, h('h1', { cls: 'title' }, 'Đọc kèm giáo trình'),
    h('p', { cls: 'byline' }, 'Gia sư AI hướng dẫn'),
    h('p', { cls: 'intuition' }, 'Mở sách bên cạnh: ', link(book.url, `${book.author}, ${book.title} (${book.year})`), '. Trang này đi cùng từng mục, không thay sách.')),
  part('Các chương', h('ul', { cls: 'road' }, ...book.chapters.map(c => {
    const has = index.reading.find(r => String(r.ch) === c.ch);
    return h('li', {}, h('h3', {}, has ? h('a', { href: `reading.html?ch=${c.ch}` }, `Chương ${c.ch}. ${c.title}`) : `Chương ${c.ch}. ${c.title}`),
      h('p', { cls: 'meta' }, !has ? 'Chưa có phần đọc kèm' : has.title.startsWith('MẪU') ? 'Mới có dữ liệu MẪU để thử giao diện' : 'Đã có phần đọc kèm'));
  }))));
}

async function chapter(ch) {
  const [data, index] = await Promise.all([loadReading(ch), loadIndex().catch(() => ({ cards: [] }))]);
  document.title = `Chương ${data.ch}. Đọc kèm`;
  const ids = data.sections.map((s, i) => sectionId(data.ch, s, i)), jobs = [];
  const bar = h('progress', { max: ids.length, 'aria-label': 'Tiến độ đọc' }), note = h('p', { cls: 'meta', role: 'status' });
  const count = () => { const n = ids.filter(id => isDone('section', id)).length; bar.value = n; note.textContent = `Đã đọc ${n}/${ids.length} mục.`; };
  const cardLink = id => {
    const c = index.cards.find(x => x.id === id);
    return !id ? null : h('p', { cls: 'go' }, c?.ready ? h('a', { href: `card.html?id=${id}` }, `Mở thẻ: ${c.title}`) : `Thẻ ${c?.title ?? id}: chưa có`);
  };
  const sections = data.sections.map((s, i) => {
    const btn = h('button', { type: 'button' }), sync1 = () => { const d = isDone('section', ids[i]); btn.textContent = d ? 'Đã đọc xong. Bỏ đánh dấu' : 'Đánh dấu đã đọc'; btn.setAttribute('aria-pressed', d); btn.className = d ? '' : 'solid'; count(); };
    btn.addEventListener('click', () => { setDone('section', ids[i], !isDone('section', ids[i])); sync1(); sync().catch(() => {}); });
    sync1();
    const viz = s.viz && h('div', { cls: 'reading-viz' });
    if (viz) jobs.push(() => mountViz(s.viz, viz));
    return h('section', { cls: 'reading-section', id: ids[i].replace('.', '-') }, h('h2', {}, `Mục ${s.section}`),
      h('p', { cls: 'question' }, ...inline(s.question)),
      ...s.key_results.map(k => h('div', { cls: 'result' }, rich(k.text_latex), cardLink(k.card_id))), viz,
      s.checks.length > 0 && h('div', { cls: 'stop' }, h('h3', {}, 'Dừng lại tự kiểm tra'), h('ol', {}, ...s.checks.map(c => h('li', {}, rich(c))))),
      s.pitfalls.length > 0 && h('div', {}, h('h3', {}, 'Bẫy khi đọc'), h('ul', { cls: 'pitfalls' }, ...s.pitfalls.map(p => h('li', {}, rich(p))))), btn);
  });
  root.replaceChildren(
    h('header', { cls: 'opening' }, h('h1', { cls: 'title' }, `Chương ${data.ch}. ${data.title}`),
      h('p', { cls: 'byline' }, 'Gia sư AI hướng dẫn. Kết quả được viết lại, không phải lời của tác giả sách.'), bar, note),
    part('Lộ trình đọc', h('ul', { cls: 'plan' }, ...data.reading_plan.map(p => h('li', {}, h('b', {}, p.section), h('span', { cls: 'mode' }, p.mode), h('span', {}, p.why))))),
    ...sections,
    data.extensions.length > 0 && part('Mở rộng: khí hậu và lao động', h('ul', { cls: 'uses' }, ...data.extensions.map(e => h('li', {}, h('p', { cls: 'ref' }, link(e.url, e.title)), rich(e.why))))),
    part('Tài liệu của tác giả', h('p', {}, link(OCW, 'MIT OCW 14.452 Economic Growth (Fall 2016)'))));
  for (const job of jobs) await job();
}
const ch = new URLSearchParams(location.search).get('ch');
(ch ? chapter(ch) : list()).catch(e => { console.error(e); root.replaceChildren(h('p', { cls: 'page-message' }, e.message, ' ', h('a', { href: 'reading.html' }, 'Xem danh sách chương'))); });
