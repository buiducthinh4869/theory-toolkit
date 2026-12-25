// Song ngữ Việt–Anh. Khóa `lang` trong localStorage dùng chung với trang cá nhân (cùng tên miền), nên lưu chuỗi trần, không qua store.js.
// Chữ tĩnh trong HTML dùng data-l="vi" / data-l="en"; css/base.css ẩn ngôn ngữ kia.
let mem = 'vi';
const root = () => globalThis.document?.documentElement;

export const lang = () => (root()?.dataset.lang ?? mem) === 'en' ? 'en' : 'vi';
export function setLang(l) {
  mem = l === 'en' ? 'en' : 'vi';
  const r = root(); if (!r) return;
  r.dataset.lang = r.lang = mem;
  try { localStorage.setItem('lang', mem); } catch { /* bị chặn: chỉ đổi trong trang này */ }
  document.dispatchEvent(new CustomEvent('tt:lang'));
}
export const onLang = fn => { document.addEventListener('tt:lang', fn); return () => document.removeEventListener('tt:lang', fn); };

// t({vi, en}) hoặc t('chuỗi chung') → chuỗi theo ngôn ngữ đang chọn. L(vi, en) là dạng ngắn, gọi lúc vẽ.
export const t = o => (o != null && typeof o === 'object' && 'vi' in o ? (lang() === 'en' ? o.en : o.vi) : o ?? '');
export const L = (vi, en) => (lang() === 'en' ? en : vi);
export const both = (vi, en) => ({ vi, en });

export const UI = {
  loading: both('Đang tải…', 'Loading…'),
  layer: both('Tầng', 'Layer'), review: both('Ôn tập', 'Review'), sources: both('Nguồn', 'Sources'), exams: both('Đề thi', 'Exams'), find: both('Tìm', 'Search'),
  dark: both('Nền tối', 'Dark'), light: both('Nền sáng', 'Light'),
  planned: both('chưa có thẻ', 'not written yet'), box: both('Hộp', 'Box'),
  toCheck: both('cần đối chiếu', 'to check'), verified: both('đã đối chiếu', 'verified'),
  level: [null, both('hiểu khái niệm', 'understanding'), both('dạng đề CASED', 'CASED exam style'), both('thử thách', 'challenge')],
};
