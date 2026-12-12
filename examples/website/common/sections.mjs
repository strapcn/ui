import { photo, icon, link } from '../shared/site.mjs';
import { library, cash, pictures, programme, programmeData, slot, weekdays, hour } from './library.mjs';
import { stock } from './collection.mjs';
export const data = { library, programme: programmeData, books: stock };
const { options } = library;
export const scene = (key, eager = false) => photo(key, pictures[key], eager);
export const title = (label, h, body) =>
  `<header class="wrap intro stack"><small>${label}</small><h1>${h}</h1><p class="copy">${body}</p></header>`;
export const heading = (h, path, text) =>
  `<div class="split"><h2>${h}</h2>${path ? link(path, text, 'textlink') : ''}</div>`;
export const band = (h, desc, url, label) =>
  `<section class="sun"><div class="wrap banner"><div class="stack"><h2>${h}</h2><p>${desc}</p></div>${link(url, label, 'action', 'up')}</div></section>`;
export const feature = (image, label, h, body, buttons = '', tone = '') =>
  `<div class="${tone}"><section class="wrap section duo feature">${scene(image)}<div class="stack"><small>${label}</small><h2>${h}</h2>${body}${buttons ? `<div class="cluster">${buttons}</div>` : ''}</div></section></div>`;
export const steps = (rows) =>
  `<div class="trio steps">${rows.map(([name, body], i) => `<div class="stack"><b>${i + 1}</b><h3>${name}</h3><p>${body}</p></div>`).join('')}</div>`;
export const faq = (h, rows) =>
  `<section class="wrap section duo questions"><div class="stack"><small>Good to know</small><h2>${h}</h2>${link('contact', 'Ask the team', 'textlink')}</div><div>${rows.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`;
export const visiting = [
  [
    'Do I need a library card to come in?',
    'Come straight in to read, use a table or join a session. A free card lets you borrow books. Pick one up at the desk or <a href="@/join">request a card</a> before visiting.'
  ],
  [
    'Can I bring children?',
    'Yes. Please stay together during your visit. There are low shelves, a family reading corner and space for pushchairs near the entrance. We run <a href="@/events/stories">family stories</a> every Wednesday.'
  ],
  [
    'Is there a step-free entrance?',
    'The green double doors open onto the paved yard. The reading room, borrowing desk and accessible toilet are on the same floor. Tell us if you’d like someone to meet you outside.'
  ],
  [
    'When is it quietest?',
    'Try Tuesday or Friday between 10 am and noon. If you’d like to know what else is happening before setting out, call the desk.'
  ]
];
export const borrowing = [
  [
    'How many books can I take home?',
    'Borrow up to three books at a time for three weeks. We’ll stamp a return date inside the cover and can write it on a separate slip.'
  ],
  [
    'Can I renew a loan?',
    'If nobody else has requested it, we can renew a book once for another three weeks. <a href="@/contact?topic=Renew%20a%20loan">Ask for a renewal</a> with the title and the name you used to borrow. Wait for the new date from the team.'
  ],
  [
    'Where do returns go?',
    'Bring books to the front desk during opening hours or to the <a href="@/events/bike">Saturday book bike</a>. Please keep them with you when the room is closed.'
  ],
  [
    'What if I lose a book or bring it back late?',
    'Tell us what happened so we can update the shelf record. There are no daily late fees. Bring damaged books back as they are so our repair team can have a look.'
  ]
];
export const eventFaq = [
  [
    'Can I come on the day?',
    'Drop in at the book bike anytime during its round. For indoor groups you can ask at the desk about spare seats. We take advance requests from tomorrow onwards.'
  ],
  [
    'How do I know I have a place?',
    'Wait for the team to confirm your request before making a special journey. You can also check the private link from a direct request. Adding a date to your calendar only saves a reminder.'
  ],
  [
    'How do I cancel?',
    'Use your private link up to the day before. For email requests, reply to our message. For same-day changes call the desk so we can offer your seat to someone else.'
  ],
  ['Are sessions free?', 'Yes, including materials. You can join a session without a library card.']
];
export const progress = `<div class="fund"><div><b>${cash(library.raised)} raised</b><span>${cash(library.goal)} goal</span></div><progress aria-label="Reading room fund" value="${library.raised}" max="${library.goal}"></progress><p>${cash(Math.max(0, library.goal - library.raised))} left to fund another year at Orchard Yard. Updated ${library.asOf}.</p></div>`;
export const telephone = `<a href="tel:${library.phone.replaceAll(' ', '')}">${library.phone}</a>`;
export const mail = `<a href="mailto:${library.email}">${library.email}</a>`;
export const hours = `<div class="panel sky stack hours"><small>Leeds local time</small><h2>Opening hours</h2><strong data-open>Regular weekly hours</strong><dl>${[1, 2, 3, 4, 5, 6, 0].map((i) => `<div data-day="${i}"><dt>${weekdays[i]}</dt><dd>${library.hours[i]?.map(hour).join(' – ') || 'Closed'}</dd></div>`).join('')}</dl><p data-closures hidden></p></div>`;
export const contact = `<div class="stack contact"><small>Talk to us</small><h3>${library.address}</h3><p data-open>Tuesday to Saturday</p>${telephone}${mail}<p>We check the inbox on opening days. Allow two open days for a reply.</p></div>`;
export const programLink = (p) => 'volunteer?shift=' + encodeURIComponent(p.shift);
export const events = `<div class="agenda">${programme.map((p) => `<a class="session" data-session="${p.id}" data-audience="${p.audience}" href="@/events/${p.id}"><time>${weekdays[p.day]}</time><div><h3>${p.tag}</h3><p>${hour(p.start)} – ${hour(p.end)} · ${p.where}</p></div><span>${p.capacity ? p.audience + ' · Free' : 'All ages · Drop in'}</span>${icon('up')}</a>`).join('')}</div>`;
export const schedule = `<section class="wrap section">${heading('Coming up', 'events', 'All events')}${events}</section>`;
export const requestDate = `<label class="field">Choose a date<select class="form-select" name="date" required><option value="">Choose a date</option></select></label>`;
export const selectField = (label, key, values = options[key]) =>
  `<label class="field">${label}<select class="form-select" name="${key}" required>${values.map((v) => `<option>${v}</option>`).join('')}</select></label>`;
export const close = `<button type="button" class="tool" data-close aria-label="Close">${icon('close')}</button>`;
export function form(kind, h, fields = '', message = 'Anything else? (optional)', note = '') {
  const required = kind === 'contact' || kind === 'donate';
  return `<div class="panel sky stack form-panel" id="apply"><h2>${h}</h2>${note ? '<p>' + note + '</p>' : ''}
 <form class="stack" id="enquiry" data-kind="${kind}" data-receipt="@/request" method="dialog">
 ${fields}<p class="availability" role="status" hidden></p>
 <label class="field">Your name<input class="form-control" autocomplete="name" name="name" maxlength="80" required pattern=".*\\S.*"></label>
 <label class="field">Email address<input class="form-control" autocomplete="email" name="email" type="email" maxlength="160" required></label>
 <label class="field">${message}<textarea class="form-control" name="message" rows="3" maxlength="800" ${required ? 'required' : ''}></textarea></label>
 <p class="hint" data-method>Review your details and send the draft in your email app.</p>
 <p role="alert" id="invalid"></p>
 <button class="action" type="submit">Review ${kind === 'pledge' ? 'pledge' : kind === 'contact' ? 'message' : 'request'} ${icon('next')}</button>
 <p class="hint">Use an adult’s contact details. Leave out children’s names, private documents and bank details. <a href="@/contact#privacy">Privacy</a></p>
 <noscript>Please call the desk or use the email address below to get in touch.</noscript></form>
 <dialog id="review" aria-labelledby="review-title">${close}<div class="stack"><h2 id="review-title">Check your details</h2><p id="instructions">Nothing has been sent. Open your email app to send this to ${kind === 'pledge' ? library.support : library.email}.</p>
 <textarea readonly rows="9" class="form-control" aria-label="Your message"></textarea>
 <p role="alert" id="send-error"></p><div class="cluster"><a id="email" class="action">Open email app ${icon('up')}</a><button id="send" class="action" hidden>Send ${kind === 'pledge' ? 'pledge' : 'request'}</button><button id="draft" class="under">Download</button><button class="under" data-close>Edit</button></div></div></dialog></div>`;
}
