/**
 * Theory Toolkit: lưu tiến độ vào Google Sheet.
 * Dán file này vào Apps Script của một Google Sheet RIÊNG (Tiện ích mở rộng > Apps Script).
 * Không có ID sheet hay khóa nào trong mã. Khóa do setup() sinh và nằm trong Script Properties.
 */
var COLS = ['item_type', 'item_id', 'box', 'last_review', 'next_due', 'hints_used', 'read_status', 'updated_at'];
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
  var ok = ['card', 'section', 'criterion'].indexOf(r.item_type) !== -1 &&
    typeof r.item_id === 'string' && r.item_id.length <= 80 && /^[a-z0-9]+([.-][a-z0-9]+)*$/.test(r.item_id) &&
    (r.read_status === '' || r.read_status === 'done') &&
    Number.isInteger(r.box) && r.box >= 0 && r.box <= 5 &&
    typeof r.last_review === 'string' && date.test(r.last_review) &&
    typeof r.next_due === 'string' && date.test(r.next_due) &&
    Number.isInteger(r.hints_used) && r.hints_used >= 0 && r.hints_used <= 1000 &&
    typeof r.updated_at === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(r.updated_at);
  if (!ok) return null;
  var out = {};
  COLS.forEach(function (c) { out[c] = r[c]; });
  return out;
}

function fromCells_(c) {
  return cleanRow_({ item_type: c[0], item_id: c[1], box: Number(c[2]), last_review: c[3], next_due: c[4], hints_used: Number(c[5]), read_status: c[6], updated_at: c[7] });
}

/** Mỗi mục giữ bản có updated_at mới nhất. */
function merge_(stored, incoming) {
  var by = {};
  stored.concat(incoming).forEach(function (r) {
    var k = r.item_type + '/' + r.item_id;
    if (!by[k] || r.updated_at > by[k].updated_at) by[k] = r;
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
    if (rows.length > MAX_ROWS) return reply_({ ok: false, error: 'Quá nhiều mục' });
    if (incoming.length) {
      sh.getRange(2, 1, rows.length, COLS.length)
        .setValues(rows.map(function (r) { return COLS.map(function (c) { return String(r[c]); }); }));
    }
    return reply_({ ok: true, rows: rows });
  } finally { lock.releaseLock(); }
}
