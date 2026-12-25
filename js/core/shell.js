// Đầu trang, chân trang, công tắc ngôn ngữ và nền: dựng một lần cho mọi trang.
import { loadIndex } from './cards.js';
import { defs } from './drawings.js';
import { lang, setLang, UI } from './i18n.js';
import { bi, h } from './render.js';
import { initTheme } from './theme.js';
import { findButton } from './search.js';

const params = new URLSearchParams(location.search);
const page = location.pathname.split('/').pop() || 'index.html';

function nav(index, current) {
  const layers = index?.layers ?? [];
  const group = l => h('div', { cls: 'ng', 'data-hue': l.n },
    h('a', { href: `layer.html?l=${l.n}`, 'aria-current': current === l.n ? 'true' : null }, h('small', {}, bi(UI.layer), ` ${l.n}`), bi(l.title)),
    h('div', { cls: 'menu' }, ...l.modules.map(m => h('a', { cls: m.status === 'planned' ? 'w' : null, href: m.status === 'planned' ? `layer.html?l=${l.n}` : `module.html?m=${m.id}` }, h('i', {}, m.id), bi(m.title)))));
  const link = (href, label) => h('a', { cls: 'plain', href, 'aria-current': page === href ? 'page' : null }, bi(label));
  const pick = l => h('button', { type: 'button', 'data-set': l, 'aria-pressed': String(lang() === l), 'aria-label': l === 'vi' ? 'Tiếng Việt' : 'English', onclick: () => {
    setLang(l); document.querySelectorAll('.pill button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.set === l)));
  } }, l.toUpperCase());
  const theme = h('button', { type: 'button', cls: 'theme' });
  initTheme(theme);
  return h('nav', { cls: 'nav', 'aria-label': 'Chính / Main' }, ...layers.map(group), link('exams.html', UI.exams), link('review.html', UI.review),
    h('span', { cls: 'tools' }, findButton(index), h('span', { cls: 'pill', role: 'group', 'aria-label': 'Ngôn ngữ / Language' }, pick('vi'), pick('en')), theme));
}

const LOGO = '<svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="3" fill="var(--sheet)" stroke="var(--line)"/><path d="M4 8h12M16 24h12" stroke="var(--ink)" stroke-width="4"/><circle cx="16" cy="8" r="4" fill="var(--broken)"/></svg>';

// current: số tầng đang xem, hoặc hàm lấy số tầng từ index.
export async function initShell(current) {
  document.body.insertAdjacentHTML('afterbegin', defs);                         // chuỗi cố định, không có dữ liệu thẻ
  const home = h('a', { cls: 'home', href: 'index.html' }); home.innerHTML = LOGO; home.append('Theory Toolkit');
  const wrap = h('div', { cls: 'wrap' }, home), header = h('header', { cls: 'site' }, wrap);
  document.body.prepend(header);
  const more = [['problems.html', 'Ngân hàng bài tập', 'Problem bank'], ['method.html', 'Cách viết và kiểm chứng', 'How the site is written and checked'], ['notation.html', 'Ký hiệu', 'Notation'], ['roadmap.html', 'Lộ trình', 'Roadmap'], ['sources.html', 'Nguồn', 'Sources'], ['reading.html', 'Đọc kèm giáo trình', 'Reading companion']];
  document.body.append(h('footer', { cls: 'foot' }, h('div', { cls: 'wrap' }, h('p', { cls: 'links' }, ...more.map(([href, vi, en]) => h('a', { href }, bi({ vi, en })))))));
  const index = await loadIndex().catch(() => null);
  wrap.append(nav(index, index && typeof current === 'function' ? current(index) : current));
  return { index, params };
}
