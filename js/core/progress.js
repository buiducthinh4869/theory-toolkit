// Tiến độ: localStorage là bản chạy ngay, Google Sheet là bản lâu dài (nếu người dùng đã cài).
import { get, set } from './store.js';
import { blank, dayString, grade, mergeRecords, ISO } from './leitner.js';
import { validId } from './cards.js';

const now = () => new Date().toISOString();
export const today = () => dayString(new Date());

const good = r => r && validId(r.card_id) && Number.isInteger(r.box) && r.box >= 0 && r.box <= 5
  && Number.isInteger(r.hints_used) && typeof r.updated_at === 'string'
  && [r.last_review, r.next_due].every(d => d === '' || ISO.test(d));
let memory = null;                                     // dùng khi localStorage bị chặn

export function all() {
  const raw = get('progress') ?? memory ?? {};
  return Object.fromEntries(Object.values(raw).filter(good).map(r => [r.card_id, r]));
}
function save(records) { memory = records; set('progress', records); }
export const record = id => all()[id] ?? blank(id);

export function rate(id, remembered) {
  const r = grade(record(id), remembered, today(), now());
  save({ ...all(), [id]: r });
  return r;
}

// Số gợi ý nhiều nhất từng dùng ở mỗi bài. hints_used là tổng của thẻ.
export const hintsOf = id => get(`hints:${id}`, {});
export function noteHints(id, exercise, used) {
  const h = hintsOf(id);
  if (used <= (h[exercise] ?? 0)) return;
  h[exercise] = used;
  set(`hints:${id}`, h);
  const total = Object.values(h).reduce((a, b) => a + b, 0), r = record(id);
  if (total > r.hints_used) save({ ...all(), [id]: { ...r, hints_used: total, updated_at: now() } });
}

/* Đồng bộ. Địa chỉ và khóa chỉ nằm trong trình duyệt này, không nằm trong repo. */
export const syncConfig = () => get('sync');
export function setSyncConfig(url, key) {
  if (!url && !key) { set('sync', null); return; }
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) throw new Error('Địa chỉ phải có dạng https://script.google.com/macros/s/…/exec');
  if (!key) throw new Error('Cần nhập khóa đồng bộ do setup() tạo ra.');
  if (!set('sync', { url, key })) throw new Error('Trình duyệt này đang chặn lưu dữ liệu, nên không nhớ được cài đặt.');
}

// Gửi toàn bộ bản ghi, nhận lại bản đã gộp. Trả về 'off' | 'ok'. Lỗi mạng thì ném lỗi, dữ liệu vẫn còn trên máy.
export async function sync() {
  const cfg = syncConfig();
  if (!cfg) return 'off';
  // text/plain để trình duyệt không gửi preflight, thứ Apps Script không trả lời được
  const res = await fetch(cfg.url, {
    method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ key: cfg.key, rows: Object.values(all()) }),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || 'Google Sheet từ chối');
  save(mergeRecords(all(), Object.fromEntries(data.rows.filter(good).map(r => [r.card_id, r]))));
  return 'ok';
}
