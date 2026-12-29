import C from './config.js';
import { brideCostume, groomCostume } from './costumes.js';

const $ = (s) => document.querySelector(s);
const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };
for (const e of document.querySelectorAll('[data-t]')) e.textContent = e.dataset.t.split('.').reduce((o, k) => o[k], C);
document.title = `${C.bride.name} & ${C.groom.name}: engagement invitation`;

// dates
const start = new Date(C.starts), end = new Date(C.ends), fmt = (o, locale = 'en-GB') => new Intl.DateTimeFormat(locale, { timeZone: C.timeZone, ...o }).format(start);
const day = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '');
$('#when').textContent = $('#date').textContent = day;
$('#hijri').textContent = C.hijriDate || fmt({ day: 'numeric', month: 'long', year: 'numeric' }, 'en-u-ca-islamic-umalqura').replace(/^(\D+?) (\d+), (\d+).*/, '$2 $1 $3 AH');
const midnight = (d) => Date.parse(new Intl.DateTimeFormat('en-CA', { timeZone: C.timeZone }).format(d) + 'T00:00:00Z');
const left = Math.round((midnight(start) - midnight(new Date())) / 864e5);
$('#countdown').textContent = left > 1 ? `${left} days to go, in shaa Allah.` : left === 1 ? 'Tomorrow, in shaa Allah.' : left === 0 ? 'It is today, alhamdulillah.' : '';

// a personal link: add ?to=Ahmed%20family
const guest = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 60);
if (guest) $('#dear').textContent = `Assalamu alaikum, ${guest},`;

for (const [time, title, note] of C.programme) { const li = el('li'), d = el('div'); d.append(el('h3', title), el('p', note)); li.append(el('time', time), d); $('#programme').append(li); }
for (const [title, note] of C.goodToKnow) { const d = el('div'); d.append(el('dt', title), el('dd', note)); $('#know').append(d); }
$('#map').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${C.venue.name}, ${C.venue.address}`);

// costumes: a photo if there is one, the drawing if not
for (const [who, draw] of [['bride', brideCostume], ['groom', groomCostume]]) { const box = $(`#${who} .costume`);
  if (C[who].photo) { const img = el('img'); img.src = C[who].photo; img.alt = `${C[who].fullName}. ${C[who].costume}`; img.loading = 'lazy'; box.append(img); } else box.innerHTML = draw(C[who]); }

$('#ics').onclick = () => {
  const z = (d) => d.toISOString().replace(/[-:]|\.\d+/g, ''), x = (s) => s.replace(/([\\;,])/g, '\\$1');
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//engagement-invitation//EN', 'BEGIN:VEVENT', `UID:${z(start)}@engagement-invitation`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(start)}`, `DTEND:${z(end)}`,
    `SUMMARY:${x(`Engagement of ${C.bride.name} and ${C.groom.name}`)}`, `LOCATION:${x(`${C.venue.name}, ${C.venue.address}`)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = el('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = 'engagement.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

// the reply is written for the guest and opened in WhatsApp. Nothing is stored on this page
const form = $('#form'), coming = () => form.elements.coming.value === 'yes';
if (guest) form.elements.name.value = guest;
form.addEventListener('change', () => { $('#counts').hidden = !coming(); });
form.addEventListener('submit', (e) => {
  e.preventDefault(); const f = form.elements, n = (k) => Math.max(0, parseInt(f[k].value, 10) || 0), ladies = n('ladies'), men = n('gentlemen');
  $('#problem').textContent = !f.name.value.trim() ? 'Please add your name so the family knows who is replying.' : coming() && ladies + men === 0 ? 'Please add at least one guest.' : '';
  if ($('#problem').textContent) return;
  const lines = [`Assalamu alaikum, this is ${f.name.value.trim()}.`, coming() ? `We will join you for the engagement of ${C.bride.name} and ${C.groom.name}, in shaa Allah.` : `Sorry, we can’t come to the engagement of ${C.bride.name} and ${C.groom.name}.`];
  if (coming()) lines.push(`Ladies: ${ladies}`, `Gentlemen: ${men}`); if (f.note.value.trim()) lines.push('', f.note.value.trim());
  window.open(`https://wa.me/${C.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
});

// scrolling through the first section moves the rings
const hero = $('#hero'), opening = $('#opening'), promise = $('#promise');
const fade = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const show = (e, o) => { e.style.opacity = o; e.style.visibility = o < .01 ? 'hidden' : 'visible'; };
const progress = () => Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / (hero.offsetHeight - innerHeight)));
const words = () => { const p = progress(); show(opening, 1 - fade(.24, .38, p)); show(promise, fade(.46, .6, p)); };
addEventListener('scroll', words, { passive: true }); addEventListener('resize', words); words();
import('./scene.js').then((m) => m.start({ canvas: $('#scene'), hero, progress, config: C })).catch((e) => { console.warn('The 3D scene could not start:', e); hero.style.height = '100svh'; $('#scene').remove(); });
