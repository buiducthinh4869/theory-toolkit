// Tải dữ liệu JSON. id chỉ gồm chữ thường, số, gạch nối, nên không thể trỏ ra ngoài thư mục data/.
export const TIERS = ['', 'Giải tích thực', 'Tối ưu', 'Monotone comparative statics', 'Điểm bất động',
  'Quy hoạch động và điều khiển tối ưu', 'Xác suất', 'Mechanism design', 'Search và matching'];

export const validId = id => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(id ?? '');

async function json(path, missing) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(missing);
  return res.json();
}
export async function loadCard(id) {
  if (!validId(id)) throw new Error('Địa chỉ thiếu mã thẻ. Dạng đúng: card.html?id=berge-maximum');
  return json(`data/cards/${id}.json`, `Chưa có thẻ “${id}”. Thêm file data/cards/${id}.json rồi tải lại trang.`);
}
export async function loadReading(ch) {
  if (!/^\d{1,2}$/.test(ch ?? '')) throw new Error('Địa chỉ thiếu số chương. Dạng đúng: reading.html?ch=6');
  return json(`data/reading/ch${ch}.json`, `Chưa có phần đọc kèm cho chương ${ch}. Thêm file data/reading/ch${ch}.json rồi tải lại trang.`);
}
// {cards: [...], reading: [{ch, title}]}
export const loadIndex = () => json('data/index.json', 'Không tải được data/index.json. Chạy python3 scripts/build_index.py rồi tải lại trang.');
export const loadSources = () => json('data/sources.json', 'Không tải được data/sources.json.');

// Chỉ nhận link https từ dữ liệu
export const safeUrl = u => (/^https:\/\//.test(u ?? '') ? u : null);
// "6.3" trong chương 6 → ch6.3
export const sectionId = (ch, s, i) => `ch${ch}.${(s.section.match(/\d+(?:\.[0-9a-z]+)+/gi)?.at(-1) ?? String(i + 1)).toLowerCase().replace(new RegExp(`^${ch}\\.`), '')}`;
