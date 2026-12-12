import { mark, link, icon } from '../shared/site.mjs';
import { brand, routes, example } from './catalogue.mjs';
import { articles } from './articles.mjs';

export const logo = mark('<path fill="#7754f3" d="M0 24 14 2h12L12 24l14 22H14zm22 0L36 2h12L34 24l14 22H36z"/>');
export const text = (value) =>
  String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const data = (id, value) =>
  `<script type="application/json" id="${id}">${JSON.stringify(value).replaceAll('<', '\\u003c')}</script>`;
export const symbols = {
  orders: 'M3 7h18l-1 14H4L3 7Zm5 1V6a4 4 0 1 1 8 0v2',
  payments: 'M2 5h20v14H2zM2 10h20M6 15h4',
  stock: 'm12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
  invoices: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h4',
  contacts: 'M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM3 21a9 7 0 0 1 18 0',
  shipping:
    'M3 17V5h11v12H8m6-9h4l4 5v4h-2m-4 0h-2M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  route: 'M4 12h4c6 0 4-7 9-7h4l-3-3m3 3-3 3M8 12c6 0 4 7 9 7h4l-3-3m3 3-3 3',
  log: 'M3 6h2m4 0h12M3 12h2m4 0h12M3 18h2m4 0h12',
  retry: 'M4 12a8 8 0 1 0 2-5L3 10m0-6v6h6',
  graph: 'M4 20V10m5 10V5m6 15v-8m5 8V3',
  box: 'm8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',
  copy: 'M8 8h12v13H8zM4 16V4h12'
};
export const symbol = (id) =>
  `<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[id] || symbols.route}"/></svg>`;
export const tile = (id) => `<span class="tile ${id}">${symbol(id)}</span>`;
export const studio = (route, style = 'action', label = 'Open in Studio', failure = false) =>
  link('studio' + (route ? '?route=' + route.id : '') + (failure ? '&amp;receiver=down' : ''), label, style, 'up');
export const demo = (r, style = 'textlink') => link('demo' + (r ? '?route=' + r.id : ''), 'Book a demo', style);
export const back = (url, label) => link(url, label, 'textlink', 'back');
export const banner = (kicker, title, desc, actions = '') =>
  `<header class="lead wrap stack"><small>${text(kicker)}</small><h1>${text(title)}</h1><p class="copy">${text(desc)}</p>${actions ? `<div class="cluster">${actions}</div>` : ''}</header>`;
export const heading = (kicker, title, desc = '') =>
  `<div class="caption stack"><small>${text(kicker)}</small><h2>${text(title)}</h2>${desc ? `<p class="copy">${text(desc)}</p>` : ''}</div>`;
export const closing = (
  title = 'Try a route with your own data.',
  lead = 'Open a local workspace, paste a test payload and see exactly what reaches the destination.'
) =>
  `<section class="closing"><div class="wrap section stack"><h2>${text(title)}</h2><p class="copy">${text(lead)}</p><div class="cluster">${studio(null, 'action', 'Open Studio')}${demo()}</div></div></section>`;
export const footer = `<div class="directory">
 <div><b>Product</b>${link('product', 'How it works', '', '')}${link('studio', 'Event studio', '', '')}${link('pricing#estimate', 'Plan calculator', '', '')}</div>
 <div><b>Workflows</b>${routes
   .slice(0, 3)
   .map((r) => link('integrations/' + r.id, r.from + ' to ' + r.to, '', ''))
   .join('')}</div>
 <div><b>Developers</b>${link('guides/first-event', 'Quick start', '', '')}${link('reference', 'Event reference', '', '')}${link('guides/replay', 'Replay guide', '', '')}</div>
 <div><b>Get help</b>${link('support', 'Troubleshooting', '', '')}${link('support#data', 'Data handling', '', '')}<a href="mailto:${brand.email}">${brand.email}</a></div>
 </div><div class="base">© ${new Date().getUTCFullYear()} ${text(brand.name)}<a href="#main">Back to top ↑</a></div>`;
export const chips = (label, values) =>
  `<div class="filters" role="group" aria-label="${label}">${['All', ...new Set(values)].map((v, i) => `<button type="button" data-category="${i ? text(v) : ''}" aria-pressed="${!i}">${text(v)}</button>`).join('')}</div>`;
export const browse = (label, topics, hint) => `<div class="split browse">${chips(label, topics)}
 <label class="field"><span class="sr-only">Search ${label}</span><input id="search" type="search" class="form-control" placeholder="${hint}"></label></div>
 <div class="split results"><output id="results" aria-live="polite"></output><button id="reset-search" type="button" hidden class="textlink">Clear filters</button></div>`;
export const routeCards = (items) =>
  `<div class="trio directory-list">${items
    .map(
      (r) => `<a href="@/integrations/${r.id}" class="connector stack" data-topic="${r.category}">
 <div class="between">${tile(r.id)}<small>${r.category}</small></div>
 <h3>${r.from} ${icon('next')} ${r.to}</h3><p>${text(r.description)}</p><div class="between"><code>${r.type}</code>${icon('up')}</div></a>`
    )
    .join('')}</div>`;
export const related = (items) =>
  `<div class="trio suggestions">${items.map((a) => `<a href="@/guides/${a.id}" class="stack"><small>${a.topic} / ${a.time} min</small><h3>${text(a.title)} ${icon('next')}</h3><p>${text(a.intro)}</p></a>`).join('')}</div>`;
export const getArticle = (r) => articles.find((a) => a.id === r.guide);
export const diagram = (r) => `<div class="pipeline"><div>${tile(r.id)}<b>${r.from}</b><code>${r.type}</code></div>
 <i></i><div>${tile('route')}<b>${r.match ? 'Filter & map' : 'Map fields'}</b><code>${r.match ? r.match.join(' = ') : r.fields.length + ' fields'}</code></div>
 <i></i><div>${tile('log')}<b>${r.to}</b><code>${r.fields[0][1]} · ${r.fields[0][2]}</code></div></div>`;
export const snippet = (value, title = 'Incoming event') =>
  `<div class="snippet"><div class="between"><small>${text(title)}</small><button type="button" data-copy>${symbol('copy')} Copy</button></div><pre><code>${text(typeof value === 'string' ? value : JSON.stringify(value, null, 2))}</code></pre></div>`;
export const routeData = (items = routes) =>
  data(
    'routes',
    items.map((r) => ({ ...r, sample: example(r), alt: example(r, true) }))
  );
export const trial = (r) => `<section class="trial" id="sample">${routeData([r])}
 <div class="between"><label for="payload">Test payload</label><div class="cluster"><button type="button" class="textlink" id="alternate">Alternate example</button>
 <button class="textlink" type="button" id="reset-json">Reset</button></div></div>
 <textarea id="payload" maxlength="32768" rows="10" spellcheck="false" autocomplete="off">${text(JSON.stringify(example(r), null, 2))}</textarea>
 <div class="cluster"><button type="button" class="action" id="run">${icon('play')} Run local sample</button><button class="textlink" type="button" id="save-json">Save JSON ${icon('down')}</button></div>
 <p role="status" id="reply">Edit the JSON and run the check. Data stays in this tab.</p>
 <div id="mapping" hidden>${snippet('', 'Mapped event')}</div></section>`;
export const faq = (title, questions) =>
  `<section class="wrap section faq duo" id="questions"><div class="stack"><h2>${title}</h2>${link('support', 'Visit support', 'textlink')}</div><div>${questions.map(([q, a]) => `<details><summary>${text(q)}</summary><p>${text(a)}</p></details>`).join('')}</div></section>`;
