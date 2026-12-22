// Tải dữ liệu JSON. id chỉ gồm chữ thường, số, gạch nối, nên không thể trỏ ra ngoài thư mục data/.
import { L } from './i18n.js';

export const validId = id => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(id ?? '');

async function json(path, missing) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(missing());
  return res.json();
}
export async function loadCard(id) {
  if (!validId(id)) throw new Error(L('Địa chỉ thiếu mã thẻ. Dạng đúng: card.html?id=berge-maximum', 'The address has no card id. Correct form: card.html?id=berge-maximum'));
  return json(`data/cards/${id}.json`, () => L(`Chưa có thẻ ${id}.`, `There is no card ${id} yet.`));
}
export async function loadReading(ch) {
  if (!/^\d{1,2}$/.test(ch ?? '')) throw new Error(L('Địa chỉ thiếu số chương. Dạng đúng: reading.html?ch=6', 'The address has no chapter number. Correct form: reading.html?ch=6'));
  return json(`data/reading/ch${ch}.json`, () => L(`Chưa có phần đọc kèm cho chương ${ch}.`, `There is no companion for chapter ${ch} yet.`));
}
// {layers: [{n, title, desc, drawing, modules: [{id, title, desc, prereqs, drawing, status, cards: [...]}]}], reading: [...], citations: [...]}
export const loadIndex = () => json('data/index.json', () => L('Không tải được data/index.json. Chạy python scripts/build_index.py rồi tải lại trang.', 'data/index.json could not be loaded. Run python scripts/build_index.py and reload.'));
export const loadSources = () => json('data/sources.json', () => L('Không tải được data/sources.json.', 'data/sources.json could not be loaded.'));

export const allCards = index => (index?.layers ?? []).flatMap(l => l.modules.flatMap(m => m.cards.map(c => ({ ...c, layer: l.n, module: m.id }))));
export const findModule = (index, id) => { for (const layer of index.layers) for (const module of layer.modules) if (module.id === id) return { layer, module }; return null; };

// Chỉ nhận link https từ dữ liệu
export const safeUrl = u => (/^https:\/\//.test(u ?? '') ? u : null);
// "6.3" trong chương 6 → ch6.3
export const sectionId = (ch, s, i) => `ch${ch}.${(s.section.match(/\d+(?:\.[0-9a-z]+)+/gi)?.at(-1) ?? String(i + 1)).toLowerCase().replace(new RegExp(`^${ch}\\.`), '')}`;

// Màu (1..5) của một module: theo thứ tự trong tầng, bắt đầu từ màu của tầng, nên hai module kề nhau luôn khác màu.
export const moduleHue = (index, id) => { const f = index && findModule(index, id); return f ? (f.layer.modules.indexOf(f.module) + f.layer.n - 1) % 5 + 1 : 1; };
