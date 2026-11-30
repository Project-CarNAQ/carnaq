/**
 * CarNAQ website: Google Apps Script web app that stores early-access registrations and contact messages in the
 * Google Sheet it is bound to.
 *
 * Setup (once):
 *   1. Create a Google Sheet, e.g. "CarNAQ early access". Extensions > Apps Script, paste this file in, save.
 *   2. Project Settings > Script properties: add WAITLIST_SECRET with a long random value
 *      (the same value goes into Vercel's WAITLIST_SECRET env var).
 *   3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the /exec URL into
 *      Vercel's GOOGLE_SHEETS_WEBHOOK_URL env var.
 *   After editing this script, deploy a new version (Manage deployments > Edit > New version) or the old code runs.
 *
 * The site's server posts JSON as text/plain: { secret, type: "waitlist" | "contact", ...fields }.
 * Waitlist emails are stored lower-cased and kept unique: a repeat registration changes nothing and answers
 * { ok: true, duplicate: true }. Only the sheet's owner can read the data; the web app never returns any of it.
 */

var TABS = {
  waitlist: {
    name: 'Waitlist',
    headers: ['Registered (UTC)', 'Email', 'Full name', 'Phone', 'City', 'Interest', 'Consent', 'Consent at', 'Status', 'Source'],
  },
  contact: {
    name: 'Messages',
    headers: ['Received (UTC)', 'Email', 'Name', 'Message'],
  },
};

function doPost(e) {
  var data;
  try {
    data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'bad json' });
  }

  var secret = PropertiesService.getScriptProperties().getProperty('WAITLIST_SECRET');
  if (!secret || data.secret !== secret) return json_({ ok: false, error: 'unauthorised' });

  var type = data.type === 'contact' ? 'contact' : 'waitlist';
  var email = String(data.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json_({ ok: false, error: 'bad email' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = sheet_(TABS[type]);
    if (type === 'waitlist') {
      var last = sheet.getLastRow();
      if (last > 1) {
        var found = sheet.getRange(2, 2, last - 1, 1).createTextFinder(email).matchEntireCell(true).findNext();
        if (found) return json_({ ok: true, duplicate: true });
      }
      sheet.appendRow([
        new Date(), email, clean_(data.full_name, 80), clean_(data.phone, 20), clean_(data.city, 60),
        clean_(data.interest, 40), data.consent === true ? 'yes' : 'no', clean_(data.consent_at, 40), 'registered', clean_(data.source, 60),
      ]);
    } else {
      sheet.appendRow([new Date(), email, clean_(data.name, 80), clean_(data.message, 2000)]);
    }
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

function doGet() {
  return json_({ ok: true, service: 'carnaq-website' });
}

function sheet_(tab) {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(tab.name) || book.insertSheet(tab.name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(tab.headers);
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
