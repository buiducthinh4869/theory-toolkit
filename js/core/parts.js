// Các khối dùng chung giữa các trang: mục có tiêu đề ở lề trái, đường dẫn, ô mực Leitner, thông báo lỗi.
import { onLang, t } from './i18n.js';
import { bi, h } from './render.js';

export const both = (vi, en) => bi({ vi, en });
export const part = (id, title, note, ...kids) => h('section', { cls: 'part', id },
  h('div', { cls: 'rail' }, h('h2', {}, bi(title)), note && h('p', { cls: 'small' }, bi(note))), h('div', { cls: 'body' }, ...kids));
export const opening = (title, ...kids) => h('header', { cls: 'opening' }, h('h1', { cls: 'title' }, bi(title)), ...kids);
export const crumb = (...items) => h('p', { cls: 'crumb' }, ...items.flatMap((x, i) => (i ? [' › ', x] : [x])));
export function setTitle(o) { const put = () => { document.title = `${t(o).replaceAll('$', '')}, Theory Toolkit`; }; put(); onLang(put); }
export const fail = root => e => { console.error(e); root.replaceChildren(h('p', { cls: 'page-message' }, e.message)); };

// Ô mực: càng đậm thì hộp Leitner càng cao. f trong [0, 1].
const FILL = [0, 10, 22, 36, 78, 100];
export const boxCell = (box, label) => h('span', { cls: 'box', style: `--f:${FILL[Math.round(box)]}%`, title: label, role: 'img', 'aria-label': label });
export const vnDate = d => d.split('-').reverse().map(Number).join('/');
export const enDate = d => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
