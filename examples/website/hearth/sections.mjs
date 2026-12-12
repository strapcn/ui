import { link, icon, photo } from '../shared/site.mjs';
import { office, areas, money } from './properties.mjs';

export const header = (tag, title, desc) =>
  `<header class="wrap opener stack"><small>${tag}</small><h1>${title}</h1><p class="copy">${desc}</p></header>`;
export const heading = (label, url, text) =>
  `<div class="split"><h2>${label}</h2>${url ? link(url, text, 'textlink') : ''}</div>`;
export const close = (label) =>
  `<button type="button" class="tool" data-close aria-label="Close ${label}">${icon('close')}</button>`;
export const steps = (rows) =>
  `<div class="trio steps">${rows.map(([h, b], i) => `<div class="stack"><span>0${i + 1}</span><h3>${h}</h3><p>${b}</p></div>`).join('')}</div>`;
export const checklist = (id, items) =>
  `<div class="checklist stack" data-checklist="${id}"><div>${items.map((t) => `<label><input type="checkbox">${t}</label>`).join('')}</div><button class="textlink" type="button" data-copy-list>${icon('down')} Download checklist</button></div>`;
export const faq = (rows) => rows.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
export const buyerQuestions = [
  [
    'Can I see a home by video?',
    'Yes. Choose a live video tour on the viewing form. We’ll agree a time, send a meeting link and walk through the rooms in the order you choose.'
  ],
  [
    'How can I compare homes?',
    'Select the heart on two or more listings. Open <a href="@/saved">Saved homes</a> for a side-by-side comparison of price, space, parking and more. You can download the list for your visit.'
  ],
  [
    'When is a tour confirmed?',
    'A request holds a preference. We check access with the owner and confirm the time separately. Please wait for confirmation before travelling.'
  ],
  [
    'Can I arrange another time?',
    'For a direct request, open your private link and choose a different time. If you arranged it by email, reply to the same thread. For changes on the day, call the office.'
  ],
  [
    'What if I need a step-free route?',
    'Tell us which entrances and rooms you’d like to check. We’ll confirm stairs, lift access and parking with the owner before agreeing a visit.'
  ],
  [
    'How do I ask about a home that isn’t here?',
    'Use <a href="@/contact">the contact page</a> to tell us the street or type of home you have in mind. We’ll follow up with any details we have.'
  ]
];
export const sellerQuestions = [
  [
    'What does a first visit cost?',
    'Our introductory conversation and initial home visit are complimentary. We’ll explain the scope and fees for any further work before you decide.'
  ],
  [
    'Can we stay in the house during the sale?',
    'Yes. We agree photography dates, a notice period and viewing windows with you before arranging visits. We also plan around pets, work and any rooms you want to keep private.'
  ],
  [
    'Do I have to list straight away?',
    'No. Give us a rough timeline. We can prepare a list of jobs to spread over a few months or discuss a launch date closer to your move.'
  ],
  [
    'What should I have ready?',
    'A few notes on updates, dates and the spaces you use most are helpful. Please keep personal documents out of the initial request.'
  ]
];
export const questions = (rows = buyerQuestions.slice(0, 4), title = 'Planning a visit?') =>
  `<section class="wrap section duo questions"><div class="stack"><small>Common questions</small><h2>${title}</h2>${link('contact', 'Talk to the team', 'textlink')}</div><div>${faq(rows)}</div></section>`;
export const contact = `<div class="stack reach"><small>Hearth / Alder Bay</small><h2>Talk to a local agent.</h2><p>${office.hours}. For urgent changes on the day of a visit, please call us.</p><p><a href="tel:${office.phone.replaceAll(' ', '')}">${office.phone}</a><br><a href="mailto:${office.email}">${office.email}</a></p></div>`;
export const banner = (title = 'A home you’d like to see?', target = 'viewing', label = 'Request a viewing') =>
  `<div class="navy"><div class="wrap call"><h2>${title}</h2>${link(target, label, 'action', 'up')}</div></div>`;
export const facts = (h) => `<span>${h.beds} bed · ${h.baths} bath · ${h.feet.toLocaleString('en-US')} sq ft</span>`;
export const heart = (h) =>
  `<button type="button" class="save" data-save="${h.key}" aria-pressed="false" aria-label="Save ${h.address}" title="Save home">${icon('heart')}</button>`;
export function card(h, eager = false) {
  return `<article data-id="${h.key}"><a href="@/homes/${h.key}">${photo(h.key, h.alt, eager)}<div><small>${areas[h.area].name} · ${h.type}</small><h3>${h.address}</h3><strong>${money(h.price)}</strong>${facts(h)}<p class="list-copy">${h.detail}</p></div></a>${heart(h)}</article>`;
}
export const shelf = (items, label, url = 'homes', cta = 'All homes') =>
  `<section class="wrap section">${heading(label, url, cta)}<div class="${items.length === 2 ? 'duo' : 'trio'} listings">${items.map((h) => card(h)).join('')}</div></section>`;
export const areaCards = `<section class="wrap section">${heading('Explore Alder Bay', 'neighbourhoods', 'All neighbourhoods')}<div class="trio local">${Object.entries(
  areas
)
  .map(
    ([id, a]) =>
      `<a href="@/neighbourhoods/${id}" class="stack">${photo(id, a.image)}<small>${a.label}</small><h3>${a.name} ${icon('up')}</h3><p>${a.intro}</p></a>`
  )
  .join('')}</div></section>`;
export const team = `<section class="wrap section duo feature">${photo('team', 'Three Hearth agents reviewing a floor plan by the harbour')}<div class="stack"><small>Meet Hearth</small><h2>A small office on the bay.</h2><p class="copy">Three people share one desk by the harbour. The agent who walks a property with its owner is here to answer questions about it, right down to the last flight of stairs.</p>${link('about', 'Meet the team', 'textlink', 'up')}</div></section>`;
export const buyerSteps = `<section class="wrap section">${heading('From search to front door', 'buy', 'Buying with Hearth')}${steps(
  [
    [
      'Narrow the search',
      'Start with the things you can’t easily change. Try a neighbourhood, a bedroom count and a maximum price.'
    ],
    [
      'Build a shortlist',
      'Keep the homes you like together. Compare the details, then take one of our walks around the streets nearby.'
    ],
    ['See the space', 'Send your questions and a time that works. Meet us at the front door or join a live video tour.']
  ]
)}</section>`;
