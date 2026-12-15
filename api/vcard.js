// Vercel szerverless függvény: /api/vcard?slug=jedlicska-zsofia
// Valódi text/vcard választ ad, így iPhone-on és Androidon is a
// rendszer névjegykezelője tudja megnyitni (nem blob-letöltés).
const contacts = require('../data/contacts.json');

function esc(v) {
  return String(v || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\;')
    .replace(/,/g, '\\,');
}

// Magyar névsorrend: első szó a családnév, a többi az utónév,
// hacsak a rekord nem ad meg familyName / givenName mezőt.
function splitName(c) {
  if (c.familyName) return [c.familyName || '', c.givenName || ''];
  const parts = String(c.name || '').trim().split(/\s+/);
  return [parts.shift() || '', parts.join(' ')];
}

function normPhone(p) {
  let s = String(p || '').replace(/[^\d+]/g, '');
  if (s.startsWith('06')) s = '+36' + s.slice(2);
  else if (s.startsWith('0036')) s = '+' + s.slice(2);
  return s;
}

// Sorhajtogatás 75 oktetenként (RFC 2426), UTF-8 karaktereket nem vágva ketté.
function fold(line) {
  const out = [];
  let cur = '', bytes = 0, limit = 75;
  for (const ch of line) {
    const b = Buffer.byteLength(ch, 'utf8');
    if (bytes + b > limit) { out.push(cur); cur = ' '; bytes = 1; limit = 75; }
    cur += ch; bytes += b;
  }
  out.push(cur);
  return out.join('\r\n');
}

function asciiSlug(s) {
  return String(s || 'nevjegy').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'nevjegy';
}

function buildVCard(c) {
  const [fam, given] = splitName(c);
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N;CHARSET=UTF-8:${esc(fam)};${esc(given)};;${esc(c.prefix)};`,
    `FN;CHARSET=UTF-8:${esc(c.name)}`,
  ];
  if (c.nickname) lines.push(`NICKNAME;CHARSET=UTF-8:${esc(c.nickname)}`);
  const org = [c.organization, c.department, c.team].filter(Boolean).map(esc).join(';');
  if (org) lines.push(`ORG;CHARSET=UTF-8:${org}`);
  if (c.title) lines.push(`TITLE;CHARSET=UTF-8:${esc(c.title)}`);
  if (c.phone) lines.push(`TEL;TYPE=CELL,VOICE:${normPhone(c.phone)}`);
  if (c.phoneOffice) lines.push(`TEL;TYPE=WORK,VOICE:${normPhone(c.phoneOffice)}`);
  if (c.email) lines.push(`EMAIL;TYPE=INTERNET,WORK:${esc(c.email)}`);
  if (c.website) lines.push(`URL:${esc(c.website)}`);
  if (c.linkedin) lines.push(`X-SOCIALPROFILE;TYPE=linkedin:${esc(c.linkedin)}`);
  lines.push('END:VCARD');
  // Sorhajtogatás nélkül: a hosszú sorokat minden névjegykezelő elfogadja, a hajtogatást néhány régebbi Android nem.
  return lines.join('\r\n') + '\r\n';
}

module.exports = (req, res) => {
  const slug = String((req.query && req.query.slug) || '').toLowerCase();
  const c = Array.isArray(contacts) && contacts.find((x) => x && x.slug === slug);
  if (!c) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.end('A névjegy nem található.');
  }
  const file = asciiSlug(c.slug || c.name) + '.vcf';
  res.setHeader('Content-Type', 'text/vcard; charset=utf-8');
  // iPhone/iPad: inline, így a Safari azonnal a „Névjegy hozzáadása” nézetet mutatja.
  const ua = String(req.headers['user-agent'] || '');
  const mode = /iPhone|iPad|iPod/i.test(ua) ? 'inline' : 'attachment';
  res.setHeader('Content-Disposition', `${mode}; filename="${file}"`);
  res.setHeader('Cache-Control', 'no-store');
  res.end(buildVCard(c));
};

module.exports.buildVCard = buildVCard;
