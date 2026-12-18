/**
 * ExIn Studio contact form receiver.
 * Paste into a Google Sheet's Extensions > Apps Script, then Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone). Copy the /exec URL into FORM_ENDPOINT in js/site.js.
 */
var NOTIFY_TO = 'farman.m@exinstudio.com';

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.website) return ContentService.createTextOutput('ok'); // honeypot: bots fill this, humans never see it

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Enquiries')
    || SpreadsheetApp.getActiveSpreadsheet().insertSheet('Enquiries');
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Received', 'First name', 'Last name', 'Email', 'Organization', 'Service', 'Message']);
  }
  sheet.appendRow([new Date(), p['first-name'], p['last-name'], p.email, p.organization, p.service, p.message]);

  MailApp.sendEmail({
    to: NOTIFY_TO,
    replyTo: p.email,
    subject: 'Project enquiry from ' + p['first-name'] + ' ' + p['last-name'] + (p.organization ? ', ' + p.organization : ''),
    body: ['Name: ' + p['first-name'] + ' ' + p['last-name'], 'Email: ' + p.email,
           'Organization: ' + (p.organization || '-'), 'Service: ' + (p.service || '-'), '', p.message].join('\n')
  });
  return ContentService.createTextOutput('ok');
}
