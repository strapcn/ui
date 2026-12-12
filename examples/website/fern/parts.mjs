import { link, icon, photo, mark } from '../shared/site.mjs';
import { studio, images, services, pounds } from './studio.mjs';
export const leaf = mark(
  '<g fill="currentColor"><path d="M25 44C4 42 3 24 3 20c15 1 22 10 22 24Zm2-5C26 24 39 21 46 21c0 11-7 18-19 18ZM24 22C5 17 13 5 18 1c6 5 8 13 6 21Zm2 2C23 13 33 5 42 5c1 13-9 17-16 19Z"/></g>'
);

export const shot = (key, eager = false) => photo(key, images[key], eager);
export const faq = (items) => items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
export const intro = (tag, h, body) =>
  `<header class="wrap stack opening"><small>${tag}</small><h1>${h}</h1><p class="copy">${body}</p></header>`;
export const quote = (service, text = 'Ask about ' + service.toLowerCase(), style = 'textlink', project = '') =>
  link('quote?service=' + encodeURIComponent(service) + (project ? '&amp;project=' + project : ''), text, style, 'up');
export const timeline = (steps) =>
  `<div class="trio track">${steps.map(([title, body], i) => `<div><small>0${i + 1}</small><h3>${title}</h3><p>${body}</p></div>`).join('')}</div>`;
export const tags = (choices, first = '') =>
  `<div class="filters">${choices.map(([key, label]) => `<button type="button" aria-pressed="${first === key}" data-pick="${key}">${label}</button>`).join('')}</div>`;
export const offers = `<section class="sage"><div class="wrap section"><div class="split"><h2>How we can help</h2>${link('services', 'Services &amp; prices', 'textlink')}</div>
 <div class="offers">${services.map((s, i) => `<a href="@/services/${s.id}"><small>0${i + 1} / ${s.time}</small><h3>${s.title}</h3><p>${s.intro}</p><span>From ${pounds(s.from)} ${icon('up')}</span></a>`).join('')}</div></div></section>`;
export const process = `<section class="wrap section path"><div class="stack"><small>Working together</small><h2>From a conversation<br>to a garden.</h2></div>
${timeline([
  [
    'Tell us what matters',
    'Send a few details about your garden. We’ll reply ' +
      studio.reply +
      ' to talk through the possibilities and any survey fee.'
  ],
  [
    'Walk the site',
    'We agree a visit, look at access, soil and light, then send a written scope with costs, timings and any choices still open.'
  ],
  [
    'Make it yours',
    'Once you approve the quote, we agree dates and work in stages. We finish with a walk round and care notes for the seasons ahead.'
  ]
])}</section>`;
export const checker = `<form class="area-check stack" method="dialog"><label class="field">Your postcode district<input name="district" class="form-control" type="text" placeholder="e.g. BS6" maxlength="8" required autocapitalize="characters" spellcheck="false"></label><button type="submit" class="action">Check my area ${icon('next')}</button><output aria-live="polite"></output><a class="textlink" data-enquire hidden href="@/quote">Tell us about your garden ${icon('up')}</a></form>`;
export const catchment = `<section class="forest"><div class="wrap section duo"><div class="stack"><small>${icon('pin')} ${studio.base}</small><h2>Do we visit your area?</h2><p>We group visits by neighbourhood. Check the first part of your postcode to see where we work regularly.</p>${link('areas', 'Explore our service area', 'textlink')}</div>${checker}</div></section>`;
export const ask = `<section class="forest"><div class="wrap call"><div><small>Start a conversation</small><h2>What would you like to grow?</h2></div>${link('quote', 'Tell us about your garden', 'action', 'up')}</div></section>`;
export const questions = [
  [
    'How much will a first conversation cost?',
    'The initial enquiry and call are free. If a measured survey or design visit is the next step, we agree the fee with you before booking.'
  ],
  [
    'Can we split the work over two seasons?',
    'Yes. We can plan the whole space, then price the paths and beds first and leave planting until autumn. We show each stage separately.'
  ],
  [
    'What if I only have a small courtyard?',
    'That’s a good place to start. We work on single borders, containers and courtyards as well as larger gardens. A photo from the back door helps us understand the space.'
  ],
  [
    'Can you keep the plants I already have?',
    'We mark favourites on the first walk and look at what can stay or move. A mature shrub can give a new border a sense of scale from day one.'
  ],
  [
    'When can work begin?',
    'Tell us your preferred season. We check the diary, weather and nursery lead times before offering dates. The times alongside our services describe the work itself.'
  ],
  [
    'What happens to garden waste?',
    'We agree what stays for composting and price any removal in the quote. For care visits, let us know if there’s a green bin or compost area.'
  ],
  [
    'Can you work with access through the house?',
    'Often, yes. Tell us about narrow doors, shared paths and steps. We plan deliveries, protection and hand carrying during the visit.'
  ],
  [
    'Do you offer aftercare?',
    'Every planting job comes with care notes. You can also arrange a one-off garden care session or agree a seasonal schedule with the team.'
  ]
];
export const answers = (rows = questions.slice(0, 4), label = 'A few questions') =>
  `<section class="wrap section duo answers"><div class="stack"><small>Before you enquire</small><h2>${label}</h2>${link('contact', 'More questions & contact', 'textlink')}</div><div>${faq(rows)}</div></section>`;
export const people = `<section class="wrap duo feature section">${shot('team')}<div class="stack"><small>The studio / Bristol</small><h2>One designer,<br>two gardeners.</h2><p class="copy">We met looking after a community orchard. We still spend a few winter mornings there, pruning the trees that brought us together.</p>${link('visit', 'Meet the team', 'textlink', 'up')}</div></section>`;
export const checklist = (name, items) =>
  `<div class="stack listbox" data-list="${name}"><div>${items.map((t) => `<label><input type="checkbox">${t}</label>`).join('')}</div><button class="textlink" type="button" data-download>${icon('down')} Save checklist</button></div>`;
