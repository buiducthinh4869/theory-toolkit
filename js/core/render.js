// Dựng DOM an toàn từ văn bản trong thẻ: $...$, $$...$$, **đậm**, dòng trống = đoạn mới.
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

// Tách chuỗi thành các mảnh {type: text|bold|inline|block, value}. Hàm thuần, test được bằng node.
export function tokenize(text) {
  const out = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$|\*\*([\s\S]+?)\*\*/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ type: 'text', value: text.slice(last, m.index) });
    out.push(m[1] != null ? { type: 'block', value: m[1].trim() }
      : m[2] != null ? { type: 'inline', value: m[2] }
      : { type: 'bold', value: m[3] });
    last = re.lastIndex;
  }
  if (last < text.length) out.push({ type: 'text', value: text.slice(last) });
  return out;
}

function math(tex, displayMode) {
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
    t.type === 'bold' ? h('strong', {}, ...inline(t.value))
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
