// Đầu trang, chân trang, công tắc ngôn ngữ và nền: dựng một lần cho mọi trang.
import { loadIndex } from './cards.js';
import { defs } from './drawings.js';
import { lang, setLang, UI } from './i18n.js';
import { bi, h } from './render.js';
import { initTheme } from './theme.js';

const params = new URLSearchParams(location.search);
const page = location.pathname.split('/').pop() || 'index.html';

function nav(layers, current) {
  const group = l => h('div', { cls: 'ng' },
    h('a', { href: `layer.html?l=${l.n}`, 'aria-current': current === l.n ? 'true' : null }, h('small', {}, bi(UI.layer), ` ${l.n}`), bi(l.title)),
    h('div', { cls: 'menu' }, ...l.modules.map(m => h('a', { cls: m.status === 'planned' ? 'w' : null, href: m.status === 'planned' ? `layer.html?l=${l.n}` : `module.html?m=${m.id}` }, h('i', {}, m.id), bi(m.title)))));
  const link = (href, label) => h('a', { cls: 'plain', href, 'aria-current': page === href ? 'page' : null }, bi(label));
  const pick = l => h('button', { type: 'button', 'data-set': l, 'aria-pressed': String(lang() === l), 'aria-label': l === 'vi' ? 'Tiếng Việt' : 'English', onclick: () => {
    setLang(l); document.querySelectorAll('.pill button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.set === l)));
  } }, l.toUpperCase());
  const theme = h('button', { type: 'button', cls: 'theme' });
  initTheme(theme);
  return h('nav', { cls: 'nav', 'aria-label': 'Chính / Main' }, ...layers.map(group), link('review.html', UI.review), link('sources.html', UI.sources),
    h('span', { cls: 'tools' }, h('span', { cls: 'pill', role: 'group', 'aria-label': 'Ngôn ngữ / Language' }, pick('vi'), pick('en')), theme));
}

const LOGO = '<svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="3" fill="var(--sheet)" stroke="var(--line)"/><path d="M4 8h12M16 24h12" stroke="var(--ink)" stroke-width="4"/><circle cx="16" cy="8" r="4" fill="var(--broken)"/></svg>';

// current: số tầng đang xem, hoặc hàm lấy số tầng từ index.
export async function initShell(current) {
  document.body.insertAdjacentHTML('afterbegin', defs);                         // chuỗi cố định, không có dữ liệu thẻ
  const home = h('a', { cls: 'home', href: 'index.html' }); home.innerHTML = LOGO; home.append('Theory Toolkit');
  const wrap = h('div', { cls: 'wrap' }, home), header = h('header', { cls: 'site' }, wrap);
  document.body.prepend(header);
  const more = [['method.html', 'Cách viết và kiểm chứng', 'How the site is written and checked'], ['notation.html', 'Ký hiệu', 'Notation'], ['roadmap.html', 'Lộ trình', 'Roadmap'], ['reading.html', 'Đọc kèm giáo trình', 'Reading companion']];
  document.body.append(h('footer', { cls: 'foot' }, h('div', { cls: 'wrap' }, h('p', { cls: 'links' }, ...more.map(([href, vi, en]) => h('a', { href }, bi({ vi, en })))),
    h('p', {}, bi({ vi: 'Nội dung hướng dẫn do Gia sư AI soạn, không phải lời của các tác giả được dẫn nguồn. Nguồn ghi "cần đối chiếu" chưa được kiểm tra với bản gốc.', en: 'The tutorial text is written by an AI tutor. It does not quote the cited authors. Sources marked "to check" have not been compared with the original.' })))));
  const index = await loadIndex().catch(() => null);
  wrap.append(nav(index?.layers ?? [], index && typeof current === 'function' ? current(index) : current));
  return { index, params };
}
