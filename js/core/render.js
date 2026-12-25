// Dựng DOM an toàn từ văn bản trong thẻ: $...$, $$...$$, **đậm**, *nghiêng*, dòng trống = đoạn mới, các dòng mở bằng '- ' = danh sách.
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

// Dấu câu đi liền công thức: '(' ở trước, '. , ; : )' ở sau. Gói chung để dấu không rơi xuống dòng mới một mình;
// <wbr> giữa các mảnh của KaTeX giữ nguyên các chỗ công thức dài được phép ngắt.
const OPEN = /[([]$/, CLOSE = /^[-–.,;:!?)\]…%]+/;
function glue(el, before, after) {
  el.querySelectorAll?.('.katex-html > .base').forEach((b, i) => i && b.before(document.createElement('wbr')));
  return h('span', { cls: 'nb' }, before, el, after);
}

export function inline(text) {
  const tokens = tokenize(text), out = [];
  tokens.forEach((t, i) => {
    if (t.type === 'text') { if (t.value) out.push(document.createTextNode(t.value)); }
    else if (t.type === 'bold' || t.type === 'em') out.push(h(t.type === 'em' ? 'em' : 'strong', {}, ...inline(t.value)));
    else if (t.type === 'block') out.push(math(t.value, true));
    else {
      const prev = out.at(-1), next = tokens[i + 1], el = math(t.value, false);
      const before = prev?.nodeType === 3 && OPEN.test(prev.data) ? prev.data.slice(-1) : '';
      const after = next?.type === 'text' ? CLOSE.exec(next.value)?.[0] ?? '' : '';
      if (before) prev.data = prev.data.slice(0, -1);
      if (after) next.value = next.value.slice(after.length);
      out.push(before || after ? glue(el, before, after) : el);
    }
  });
  return out;
}

export function rich(text, cls = '') {
  const box = h('div', { cls: `rich ${cls}`.trim() });
  for (const para of String(text ?? '').split(/\n\s*\n/)) {
    const t = para.trim(), lines = t.split('\n');
    if (t && lines.every(l => l.startsWith('- '))) box.append(h('ul', {}, ...lines.map(l => h('li', {}, ...inline(l.slice(2))))));
    else if (t) box.append(h(t.startsWith('$$') ? 'div' : 'p', {}, ...inline(t)));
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
