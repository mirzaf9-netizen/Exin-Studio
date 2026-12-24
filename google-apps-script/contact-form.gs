/**
 * ExIn Studio form receiver: the contact form and the careers form.
 * Paste into the Google Sheet's Extensions > Apps Script (replacing the old code), then
 * Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy.
 * Keeping the same deployment keeps the same /exec URL, so FORM_ENDPOINT in js/site.js stays as it is.
 * The first deploy of this version asks you to allow Google Drive access, for saving CVs.
 */
var NOTIFY_TO = 'farman.m@exinstudio.com';
var CV_FOLDER = 'ExIn Studio job applications';
var CV_TYPES = /\.(pdf|doc|docx)$/i;
var CV_MAX_BYTES = 5 * 1024 * 1024;

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.website) return ContentService.createTextOutput('ok'); // honeypot: bots fill this, humans never see it
  if (p.form === 'career') return saveApplication(p);
  return saveEnquiry(p);
}

function safe(row) { // stops a typed value from running as a sheet formula
  return row.map(function (v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; });
}

function sheetNamed(name, header) {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(name) || book.insertSheet(name);
  if (sheet.getLastRow() === 0) sheet.appendRow(header);
  return sheet;
}

function saveEnquiry(p) {
  var sheet = sheetNamed('Enquiries', ['Received', 'First name', 'Last name', 'Email', 'Organization', 'Service', 'Message']);
  sheet.appendRow(safe([new Date(), p['first-name'], p['last-name'], p.email, p.organization, p.service, p.message]));
  MailApp.sendEmail({
    to: NOTIFY_TO,
    replyTo: p.email,
    subject: 'Project enquiry from ' + p['first-name'] + ' ' + p['last-name'] + (p.organization ? ', ' + p.organization : ''),
    body: ['Name: ' + p['first-name'] + ' ' + p['last-name'], 'Email: ' + p.email,
           'Organization: ' + (p.organization || '-'), 'Service: ' + (p.service || '-'), '', p.message].join('\n')
  });
  return ContentService.createTextOutput('ok');
}

function saveApplication(p) {
  var cvUrl = '';
  if (p['cv-data'] && CV_TYPES.test(p['cv-name'] || '')) {
    var bytes = Utilities.base64Decode(p['cv-data']);
    if (bytes.length <= CV_MAX_BYTES) {
      var folders = DriveApp.getFoldersByName(CV_FOLDER);
      var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(CV_FOLDER);
      var ext = (p['cv-name'].match(CV_TYPES) || ['', 'pdf'])[1].toLowerCase();
      var file = folder.createFile(Utilities.newBlob(bytes, p['cv-type'] || 'application/octet-stream', (p.name || 'Applicant') + ' - CV.' + ext));
      cvUrl = file.getUrl();
    }
  }
  var sheet = sheetNamed('Applications', ['Received', 'Name', 'Email', 'Country and time zone', 'Role', 'Portfolio',
    'CV file', 'CV link', 'Availability', 'Can start', 'Experience', 'Rate', 'Tools', 'LinkedIn or website', 'Note']);
  sheet.appendRow(safe([new Date(), p.name, p.email, p.country, p.role, p.portfolio, cvUrl, p['cv-link'],
    p.availability, p.start, p.experience, p.rate, p.tools, p.profile, p.note]));
  MailApp.sendEmail({
    to: NOTIFY_TO,
    replyTo: p.email,
    subject: 'Job application: ' + (p.role || 'designer') + ', ' + p.name,
    body: ['Name: ' + p.name, 'Email: ' + p.email, 'Country and time zone: ' + p.country, 'Role: ' + p.role,
           'Portfolio: ' + p.portfolio, 'CV file: ' + (cvUrl || '-'), 'CV link: ' + (p['cv-link'] || '-'),
           'Availability: ' + p.availability, 'Can start: ' + p.start, 'Experience: ' + p.experience,
           'Rate: ' + (p.rate || '-'), 'Tools: ' + (p.tools || '-'), 'LinkedIn or website: ' + (p.profile || '-'),
           '', p.note || ''].join('\n')
  });
  return ContentService.createTextOutput('ok');
}
