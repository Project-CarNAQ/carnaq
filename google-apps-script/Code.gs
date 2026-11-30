/**
 * CarNAQ waitlist: Google Apps Script web app that appends one row per sign-up to the sheet it is bound to.
 *
 * Setup (once):
 *   1. Create a Google Sheet named "CarNAQ waitlist". Extensions > Apps Script, paste this file in.
 *   2. Project Settings > Script properties: add WAITLIST_SECRET with a long random value
 *      (the same value goes into Vercel's WAITLIST_SECRET env var).
 *   3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the /exec URL into
 *      Vercel's GOOGLE_SHEETS_WEBHOOK_URL env var.
 *   After editing this script, deploy a new version (Manage deployments > Edit > New version) or the old code runs.
 *
 * The site's server (app/api/waitlist/route.ts) posts JSON as text/plain:
 *   { secret, email, name, city, role, consent_at, source }
 * A second sign-up with the same email changes nothing and still answers ok.
 */

var SHEET_NAME = 'Waitlist';
var HEADERS = ['Signed up (UTC)', 'Email', 'Name', 'City', 'Role', 'Consent at', 'Source'];

function doPost(e) {
  var data;
  try {
    data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'bad json' });
  }

  var secret = PropertiesService.getScriptProperties().getProperty('WAITLIST_SECRET');
  if (!secret || data.secret !== secret) return json_({ ok: false, error: 'unauthorised' });

  var email = String(data.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json_({ ok: false, error: 'bad email' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = sheet_();
    var last = sheet.getLastRow();
    if (last > 1) {
      var found = sheet.getRange(2, 2, last - 1, 1).createTextFinder(email).matchEntireCell(true).findNext();
      if (found) return json_({ ok: true, duplicate: true });
    }
    sheet.appendRow([
      new Date(),
      email,
      clean_(data.name, 80),
      clean_(data.city, 60),
      clean_(data.role, 20),
      clean_(data.consent_at, 40),
      clean_(data.source, 60),
    ]);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

function doGet() {
  return json_({ ok: true, service: 'carnaq-waitlist' });
}

function sheet_() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Cells that start with = + - @ would run as formulas; prefix them so they stay text.
function clean_(value, max) {
  var s = String(value == null ? '' : value).trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
