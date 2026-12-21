import { validId } from './cards.js';
import { bi, h } from './render.js';

// Gắn một mô phỏng theo tên. Trả về {mod, viz} hoặc null nếu tải không được; phần còn lại của trang vẫn chạy.
export async function mountViz(name, box, opts = {}) {
  if (!validId(name)) return null;
  try {
    const mod = await import(`../viz/${name}.js`);
    return { mod, viz: mod.mount(box, opts) };
  } catch (e) {
    console.error(e);
    box.replaceChildren(h('p', {}, bi({ vi: 'Mô phỏng không tải được. Phần còn lại của trang vẫn dùng bình thường.', en: 'The simulation could not be loaded. The rest of the page still works.' })));
    return null;
  }
}
