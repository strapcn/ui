import { icon, link, photo } from '../shared/site.mjs';
import { store, product, products, colors, combinations } from './catalogue.mjs';

const pictures = {
  trail: 'Walker with an orange pack overlooking a mountain lake',
  moorland: 'A walker in a rust jacket with a green pack on a stone bridge',
  mist: 'A blue hood drawn close against the rain',
  bench: 'Stitching an orange ripstop panel at the workshop',
  pause: 'A map, ribbed hat and lime bottle above the loch'
};
export const landscape = (id, eager = false) => photo(id, pictures[id], eager);
export const title = (kicker, heading, sub = '') =>
  `<header class="wrap page-intro stack"><small>${kicker}</small><h1>${heading}</h1>${sub ? `<p class="copy">${sub}</p>` : ''}</header>`;
export const heading = (label, href = '', text = '') =>
  `<div class="split"><h2>${label}</h2>${href ? link(href, text, 'textlink') : ''}</div>`;
export const close = (label) =>
  `<button type="button" class="tool" data-close aria-label="Close ${label}">${icon('close')}</button>`;
export const filters = (values, initial = '') =>
  `<div class="filters">${values.map(([id, label]) => `<button type="button" data-filter="${id}" aria-pressed="${id === initial}">${label}</button>`).join('')}</div>`;
export const groups = [...new Set(products.map((p) => p.group))];
export const service = `<nav class="wrap service" aria-label="Shopping benefits">${[
  ['help#delivery', 'bag', 'Free standard UK delivery'],
  ['help#returns', 'back', store.returnDays + '-day returns'],
  ['care', 'tick', 'Repairs & care']
]
  .map(([url, ico, label]) => `<a href="@/${url}">${icon(ico)} ${label}</a>`)
  .join('')}</nav>`;
export const details = (rows) => rows.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
export const deliveryInfo = store.delivery
  .map((m) => `${m.label} takes ${m.eta} from dispatch${m.price ? ' and costs £' + m.price : ' and is free'}.`)
  .join(' ');
export const common = [
  ['How soon will my order arrive?', deliveryInfo + ' <a href="@/help#delivery">Delivery details</a>'],
  [
    'What if the fit isn’t right?',
    `Try it on indoors. You have ${store.returnDays} days from delivery to request a return on unused gear. <a href="@/help#returns">How returns work</a>`
  ],
  [
    'Can you fix worn gear?',
    'Send us a description and a close-up of the wear. We’ll advise on a fix and quote for any workshop work before you post it. <a href="@/care">Care & repairs</a>'
  ]
];
export const helpSection = `<section class="wrap section duo ruled"><div class="stack"><small>Shop support</small><h2>Before you head out.</h2>${link('help', 'Visit the help desk', 'textlink')}</div><div>${details(common)}</div></section>`;
export function spotlight(image, kicker, label, body, url, cta, eager = false) {
  return `<section class="feature">${landscape(image, eager)}<div class="stack"><small>${kicker}</small><h2>${label}</h2><p>${body}</p>${link(url, cta, 'action', 'up')}</div></section>`;
}
export const workshop = spotlight(
  'bench',
  'The workshop',
  'Keep it in play.',
  'A loose strap or a sticky zip shouldn’t mean a new pack. Start with a few minutes of care at home or ask the team in Inverness about a repair.',
  'care',
  'Care & repairs'
);
export const save = (p) =>
  `<button type="button" data-save="${p.id}" aria-label="Save ${p.name}" aria-pressed="false" class="tool favourite" title="Save gear">${icon('heart')}</button>`;
export const swatches = (p) =>
  p.colors.map((c) => `<i class="swatch" style="--tone:${colors[c]}" title="${c}"></i>`).join('');
export function card(p, compare = false, eager = false) {
  return `<article class="product" data-id="${p.id}"><a href="@/shop/${p.id}"><div class="studio">${photo(p.id, p.name + ' in ' + p.colors[0], eager)}</div><div class="between"><h3>${p.name}</h3><b>£${p.price}</b></div><p>${p.purpose} · ${p.weight} g</p><div class="tones">${swatches(p)}<span data-level="${p.id}"></span></div></a>${save(p)}
 ${compare ? `<label class="choice-row"><input type="checkbox" value="${p.id}" data-compare aria-label="Compare ${p.name}"> Compare</label>` : ''}</article>`;
}
export const shelf = (ids, headingText, route = 'shop', linkText = 'Shop all') =>
  `<section class="wrap section">${heading(headingText, route, linkText)}<div class="shelf">${ids.map((id) => card(product(id))).join('')}</div></section>`;
export const kits = `<section class="tinted" id="kits"><div class="wrap section"><div class="split"><h2>What’s the plan?</h2>${filters(
  combinations.map((c) => [c.id, c.title]),
  combinations[0].id
)}</div>
 ${combinations
   .map((c, i) => {
     const list = c.items.map(product);
     return `<div class="kit" data-kit="${c.id}" ${i ? 'hidden' : ''}>${landscape(['pause', 'trail', 'moorland'][i])}<div class="stack"><small>Kit list / 0${i + 1}</small><h3>${c.title}</h3><p>${c.story}</p><div>${list.map((p) => `<a class="kit-row" href="@/shop/${p.id}">${photo(p.id, '')}<b>${p.name}</b><span>£${p.price}</span>${icon('up')}</a>`).join('')}</div><div class="between"><b>${list.reduce((sum, p) => sum + p.weight, 0)} g combined</b><strong>£${list.reduce((sum, p) => sum + p.price, 0)}</strong></div><button class="textlink" data-save-kit="${c.items.join(',')}">${icon('heart')} Save this kit</button></div></div>`;
   })
   .join('')}</div></section>`;
