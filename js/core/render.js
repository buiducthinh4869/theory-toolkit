// Dựng DOM an toàn từ văn bản trong thẻ: $...$, $$...$$, **đậm**, *nghiêng*, dòng trống = đoạn mới.
// Không đưa dữ liệu thẻ vào innerHTML. Chỉ KaTeX (trust mặc định tắt) sinh HTML.

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k === 'cls' ? 'class' : k, v === true ? '' : v);
  }
  el.append(...kids.filter(k => k != null && k !== false));
  return el;
}

// Tách chuỗi thành các mảnh {type: text|bold|em|inline|block, value}. Hàm thuần, test được bằng node.
export function tokenize(text) {
  const out = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$|\*\*([\s\S]+?)\*\*|\*((?:\$[^$]+\$|[^*$\n])+)\*/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ type: 'text', value: text.slice(last, m.index) });
    out.push(m[1] != null ? { type: 'block', value: m[1].trim() }
      : m[2] != null ? { type: 'inline', value: m[2] }
      : m[3] != null ? { type: 'bold', value: m[3] } : { type: 'em', value: m[4] });
    last = re.lastIndex;
  }
  if (last < text.length) out.push({ type: 'text', value: text.slice(last) });
  return out;
}

function math(tex, displayMode) {
  if (!window.katex) return document.createTextNode(tex);                      // CDN hỏng: vẫn đọc được công thức thô
  const el = h(displayMode ? 'div' : 'span', { cls: displayMode ? 'math-block' : null, tabindex: displayMode ? 0 : null });
  try { window.katex.render(tex, el, { displayMode, throwOnError: true }); }
  catch (e) {
    console.error('LaTeX lỗi:', tex, e.message);
    el.className = 'math-error'; el.textContent = tex;
  }
  return el;
}

export function inline(text) {
  return tokenize(text).map(t =>
    t.type === 'bold' || t.type === 'em' ? h(t.type === 'em' ? 'em' : 'strong', {}, ...inline(t.value))
      : t.type === 'text' ? document.createTextNode(t.value)
        : math(t.value, t.type === 'block'));
}

export function rich(text, cls = '') {
  const box = h('div', { cls: `rich ${cls}`.trim() });
  for (const para of String(text ?? '').split(/\n\s*\n/)) {
    if (para.trim()) box.append(h(para.trim().startsWith('$$') ? 'div' : 'p', {}, ...inline(para.trim())));
  }
  return box;
}

// Song ngữ: đặt cả hai bản vào trang, CSS ẩn một bản. Nhờ vậy đổi ngôn ngữ không làm mất gợi ý đã mở hay bước chứng minh đang xem.
// o là {vi, en} hoặc một chuỗi chung. Kết quả là DocumentFragment để chèn được vào mọi thẻ.
export function bi(o, view = inline) {
  const f = document.createDocumentFragment();
  if (typeof o === 'string') { const v = view(o); f.append(...(Array.isArray(v) ? v : [v])); return f; }
  if (!o) return f;
  for (const l of ['vi', 'en']) {
    const v = view(o[l]);
    f.append(Array.isArray(v) ? h('span', { 'data-l': l, lang: l }, ...v) : (v.setAttribute('data-l', l), v.setAttribute('lang', l), v));
  }
  return f;
}
export const biRich = (o, cls) => bi(o, s => rich(s, cls));
