// Tải thẻ JSON. id chỉ gồm chữ thường, số, gạch nối, nên không thể trỏ ra ngoài data/cards/.
export const TIERS = ['', 'Giải tích thực', 'Tối ưu', 'Monotone comparative statics', 'Điểm bất động',
  'Quy hoạch động và điều khiển tối ưu', 'Xác suất', 'Mechanism design', 'Search và matching'];

export const validId = id => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(id ?? '');

export async function loadCard(id) {
  if (!validId(id)) throw new Error('Địa chỉ thiếu mã thẻ. Dạng đúng: card.html?id=berge-maximum');
  const res = await fetch(`data/cards/${id}.json`);
  if (!res.ok) throw new Error(`Chưa có thẻ “${id}”. Thêm file data/cards/${id}.json rồi tải lại trang.`);
  return res.json();
}

export async function loadIndex() {
  const res = await fetch('data/index.json');
  if (!res.ok) throw new Error('Không tải được data/index.json. Chạy python3 scripts/build_index.py rồi tải lại trang.');
  return res.json();
}
