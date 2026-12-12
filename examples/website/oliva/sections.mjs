import { mark, photo, link, icon } from '../shared/site.mjs';
import { venue, closing, hours } from './restaurant.mjs';
import { duration, total } from './recipes.mjs';
export const logo = mark(
  '<g fill="currentColor"><path d="M8 43Q21 19 42 6Q28 17 10 46ZM24 21Q20 5 40 4Q36 17 24 21ZM14 32Q0 13 9 7Q20 18 14 32ZM22 28Q32 16 46 22Q36 33 22 28Z"/><ellipse cx="27" cy="37" rx="8" ry="5" transform="rotate(-26 27 37)"/></g>'
);

export const text = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const data = (name, payload) =>
  `<script id="${name}" type="application/json">${JSON.stringify(payload).replaceAll('<', '\\u003c')}</script>`;
export const reserve = link('reserve', 'Reserve a table', 'action', '');
export const mail = `<a href="mailto:${venue.email}">${venue.email}</a>`;
export const photos = {
  supper: 'Pappardelle, focaccia and a glass of red wine on a walnut table',
  room: 'Sunlight streaming through the olive shutters in the dining room',
  garden: 'The long oak table in the garden room, set for supper by candlelight',
  entrance: 'Open front door with an olive-green awning and a potted olive tree',
  pasta: 'A cook gathering hand-cut ribbons of pappardelle in the kitchen',
  citrus: 'Orange, fennel and black olive salad',
  linguine: 'Mushroom linguine with parsley and lemon',
  figs: 'Honeyed figs with ricotta',
  tomatoes: 'Ripe tomatoes with torn basil',
  risotto: 'Green pea risotto',
  focaccia: 'Rosemary focaccia with flaky salt'
};
export const img = (name, priority = false) => photo(name, photos[name], priority);
export const timeTable = () =>
  `<dl class="hours">${venue.services.map((s) => `<div><dt>${s.name}</dt><dd>${s.open} – ${s.end}</dd></div>`).join('')}<div><dt>${closing}</dt><dd>Closed</dd></div></dl>`;
export const latest = `<span class="live" data-status>${venue.address}</span>`;
export const bookingInfo = `<div class="wrap facts"><div>${icon('pin')} <a href="@/visit">${text(venue.address)}</a></div><div>${icon('clock')} <span>${hours}</span></div><div>${latest}</div></div>`;
export const heading = (label, title, body = '') =>
  `<div class="stack heading"><small>${label}</small><h2>${title}</h2>${body ? ' <p class="copy">' + body + '</p>' : ''}</div>`;
export const questions = (title, items) =>
  `<section class="wrap duo section questions"><div class="stack">${heading('Good to know', title)}<p>Still have a question? Write to ${mail}.</p></div><div>${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`;
export const closingTable = (title = 'Come to <em>the table.</em>') =>
  `<section class="invitation"><div class="wrap section stack">${logo}<h2>${title}</h2><p>${venue.address} · Closed ${closing}</p><div class="cluster">${reserve}${link('visit', 'Plan your visit', 'textlink')}</div></div></section>`;
export const card = (r) =>
  `<a class="recipe-card" href="@/recipes/${r.id}" data-tags="${r.season}" data-course="${text(r.kind)}" data-minutes="${total(r)}" data-ingredients="${text(r.ingredients.map(([, i]) => i).join(' '))}">${photo(r.id, r.alt)}<small>${r.season} · ${duration(total(r))}</small><h3>${r.title}</h3><p>${r.summary}</p></a>`;
export const shelf = (list, title = 'Cook with us') =>
  `<section class="wrap section shelf"><div class="split">${heading('From the kitchen', title)}${link('recipes', 'Our recipe book', 'textlink')}</div><div class="trio">${list.map(card).join('')}</div></section>`;
export const filters = (name, label, labels) =>
  `<div class="filters" role="group" aria-label="${label}" data-group="${name}">${labels.map((l, i) => `<button type="button" aria-pressed="${!i}" data-filter="${text(i ? l : '')}">${text(l)}</button>`).join('')}</div>`;
export const finder = (label, placeholder) =>
  `<label class="field search"><span class="sr">${label}</span><input id="search" class="form-control" type="search" placeholder="${placeholder}"></label>`;
export const results = `<div class="split results"><output id="result-count" aria-live="polite"></output><button id="clear" class="textlink" type="button" hidden>Clear filters</button></div>`;
export const footer = `<div class="directory"><div><small>Find us</small><p>${venue.address}<br>${venue.location}</p>${link('visit#arrival', 'Directions', 'textlink')}</div><div><small>In the dining room</small><p>${venue.services.map((s) => s.name + ' ' + s.open + ' – ' + s.end).join('<br>')}<br>Closed ${closing}</p></div>
 <div><small>At your table</small><a href="@/drinks">Wine & drinks</a><a href="@/dining#planner">Plan a gathering</a><a href="@/reserve#policies">Booking policies</a></div>
 <div><small>Get in touch</small>${mail}<a href="@/visit#access">Access & families</a><a href="@/visit#privacy">Your information</a></div></div>
 <div class="base">© ${new Date().getUTCFullYear()} ${text(venue.name)} <a href="#main">Back to top ↑</a></div>
 ${data('venue', venue)}<script src="@root/booking.js"></script>`;
