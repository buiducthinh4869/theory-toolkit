// Tiến độ: localStorage là bản chạy ngay, Google Sheet là bản lâu dài (nếu người dùng đã cài).
import { get, set } from './store.js';
import { blank, dayString, grade, keyOf, mergeRecords, upgrade, valid } from './leitner.js';

const now = () => new Date().toISOString();
export const today = () => dayString(new Date());
let memory = null;                                     // dùng khi localStorage bị chặn

const byKey = list => Object.fromEntries(list.map(upgrade).filter(valid).map(r => [keyOf(r), r]));
export const all = () => byKey(Object.values(get('progress') ?? memory ?? {}));
function save(records) { memory = records; set('progress', records); }
const put = r => { save({ ...all(), [keyOf(r)]: r }); return r; };
export const record = (id, type = 'card') => all()[`${type}/${id}`] ?? blank(id, type);

export const rate = (id, remembered) => put(grade(record(id), remembered, today(), now()));
export const isDone = (type, id) => record(id, type).read_status === 'done';
export const setDone = (type, id, done) => put({ ...record(id, type), read_status: done ? 'done' : '', updated_at: now() });

// Số gợi ý nhiều nhất từng dùng ở mỗi bài. hints_used là tổng của thẻ.
export const hintsOf = id => get(`hints:${id}`, {});
export function noteHints(id, exercise, used) {
  const h = hintsOf(id);
  if (used <= (h[exercise] ?? 0)) return;
  h[exercise] = used;
  set(`hints:${id}`, h);
  const total = Object.values(h).reduce((a, b) => a + b, 0), r = record(id);
  if (total > r.hints_used) put({ ...r, hints_used: total, updated_at: now() });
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
  save(mergeRecords(all(), byKey(data.rows)));
  return 'ok';
}
