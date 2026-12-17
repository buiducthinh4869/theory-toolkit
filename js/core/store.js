// localStorage có thể bị chặn hoặc đầy. Trang phải chạy tốt khi không có nó.
export function get(key, fallback = null) {
  try { const v = localStorage.getItem(`tt:${key}`); return v == null ? fallback : JSON.parse(v); }
  catch { return fallback; }
}
export function set(key, value) {
  try { localStorage.setItem(`tt:${key}`, JSON.stringify(value)); return true; }
  catch { return false; }
}
