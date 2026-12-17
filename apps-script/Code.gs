/**
 * Theory Toolkit: lưu tiến độ vào Google Sheet.
 * Dán file này vào Apps Script của một Google Sheet RIÊNG (Tiện ích mở rộng > Apps Script).
 * Không có ID sheet hay khóa nào trong mã. Khóa do setup() sinh và nằm trong Script Properties.
 */
var COLS = ['card_id', 'box', 'last_review', 'next_due', 'hints_used', 'updated_at'];
var TAB = 'progress';
var MAX_ROWS = 500;

/** Chạy một lần. Khóa đồng bộ hiện trong Nhật ký thực thi. */
function setup() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('KEY')) props.setProperty('KEY', Utilities.getUuid() + Utilities.getUuid());
  sheet_();
  Logger.log('Khóa đồng bộ: ' + props.getProperty('KEY'));
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
  if (sh.getLastRow() === 0) sh.appendRow(COLS);
  sh.getRange(1, 1, sh.getMaxRows(), COLS.length).setNumberFormat('@'); // giữ ngày ở dạng văn bản
  return sh;
}

/** Chỉ nhận đúng định dạng. Trả về null nếu dòng không hợp lệ. */
function cleanRow_(r) {
  if (!r || typeof r !== 'object') return null;
  var date = /^(\d{4}-\d{2}-\d{2})?$/;
  var ok = typeof r.card_id === 'string' && r.card_id.length <= 80 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.card_id) &&
    Number.isInteger(r.box) && r.box >= 0 && r.box <= 5 &&
    typeof r.last_review === 'string' && date.test(r.last_review) &&
    typeof r.next_due === 'string' && date.test(r.next_due) &&
    Number.isInteger(r.hints_used) && r.hints_used >= 0 && r.hints_used <= 1000 &&
    typeof r.updated_at === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(r.updated_at);
  if (!ok) return null;
  return { card_id: r.card_id, box: r.box, last_review: r.last_review, next_due: r.next_due, hints_used: r.hints_used, updated_at: r.updated_at };
}

function fromCells_(c) {
  return cleanRow_({ card_id: c[0], box: Number(c[1]), last_review: c[2], next_due: c[3], hints_used: Number(c[4]), updated_at: c[5] });
}

/** Mỗi thẻ giữ bản có updated_at mới nhất. */
function merge_(stored, incoming) {
  var by = {};
  stored.concat(incoming).forEach(function (r) {
    if (!by[r.card_id] || r.updated_at > by[r.card_id].updated_at) by[r.card_id] = r;
  });
  return Object.keys(by).sort().map(function (k) { return by[k]; });
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var body;
  try {
    if (e.postData.contents.length > 200000) return reply_({ ok: false, error: 'Dữ liệu quá lớn' });
    body = JSON.parse(e.postData.contents);
  } catch (err) { return reply_({ ok: false, error: 'Dữ liệu không đọc được' }); }

  var key = PropertiesService.getScriptProperties().getProperty('KEY');
  if (!key || !body || body.key !== key) return reply_({ ok: false, error: 'Sai khóa đồng bộ' });
  if (!Array.isArray(body.rows) || body.rows.length > MAX_ROWS) return reply_({ ok: false, error: 'Danh sách không hợp lệ' });
  var incoming = body.rows.map(cleanRow_);
  if (incoming.indexOf(null) !== -1) return reply_({ ok: false, error: 'Có dòng sai định dạng' });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return reply_({ ok: false, error: 'Sheet đang bận' });
  try {
    var sh = sheet_(), n = sh.getLastRow() - 1;
    var stored = n > 0 ? sh.getRange(2, 1, n, COLS.length).getDisplayValues().map(fromCells_).filter(Boolean) : [];
    var rows = merge_(stored, incoming);
    if (rows.length > MAX_ROWS) return reply_({ ok: false, error: 'Quá nhiều thẻ' });
    if (incoming.length) {
      if (rows.length) {
        sh.getRange(2, 1, rows.length, COLS.length)
          .setValues(rows.map(function (r) { return COLS.map(function (c) { return String(r[c]); }); }));
      }
    }
    return reply_({ ok: true, rows: rows });
  } finally { lock.releaseLock(); }
}
