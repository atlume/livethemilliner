/**
 * The Milliner priority list -> Google Sheet.
 * Paste this into the sheet's Extensions > Apps Script, then Deploy > New deployment >
 * type "Web app", Execute as "Me", Who has access "Anyone". Copy the web-app URL into
 * priority.html:  window.WL_ENDPOINT = 'https://script.google.com/macros/s/.../exec';
 *
 * Each signup becomes a row. "Stage" is "email" when someone only typed their email on the
 * opening photo, and "full" when they completed the tag form.
 */
const COLS = ['received', 'ts', 'stage', 'first', 'last', 'email', 'phone', 'home', 'movein', 'heard',
  'sms_consent', 'sms_wording', 'page', 'utm_source', 'utm_medium', 'utm_campaign'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    // basic guard against junk: an email is required and must look like one
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(d.email || ''))) return out_({ ok: false });
    d.received = Utilities.formatDate(new Date(), 'America/New_York', 'yyyy-MM-dd HH:mm:ss');
    const clean = v => String(v == null ? '' : v).slice(0, 500).replace(/^[=+\-@]/, "'$&"); // no formula injection
    SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow(COLS.map(k => clean(d[k])));
    return out_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
