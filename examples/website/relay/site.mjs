import { website, page, link, icon } from '../shared/site.mjs';
import { brand, routes, plans } from './catalogue.mjs';
import {
  logo,
  symbol,
  tile,
  heading,
  closing,
  footer,
  routeCards,
  related,
  faq,
  studio,
  demo,
  routeData,
  getArticle
} from './sections.mjs';
import { developer } from './developer.mjs';
import { product } from './product.mjs';
import { commercial } from './commercial.mjs';

const start = link('guides/first-event', 'Read the quick start', 'textlink');
const monitor = `<section class="monitor" aria-label="Interactive event log" id="monitor">
 ${routeData()}
 <div class="rail"><b>${logo} Studio</b><div role="group" aria-label="Activity view">
 ${[
   ['Overview', 'graph'],
   ['Deliveries', 'route'],
   ['Destinations', 'box'],
   ['Logs', 'log']
 ]
   .map(
     ([name, id]) =>
       `<button type="button" data-panel="${name}" aria-pressed="${name === 'Deliveries'}">${symbol(id)}${name}</button>`
   )
   .join('')}</div>
 ${studio(null, 'textlink', 'Open Studio')}</div>
 <div class="screen"><div class="split"><b id="panel-name">Event deliveries</b><button class="action" id="send" type="button">${icon('play')} Send test event</button></div>
 <div class="chart" aria-label="Local example response times" id="chart"></div>
 <div class="between meta"><span>Local examples · ms</span><output id="count" aria-live="polite"></output></div>
 <div id="events"></div><div class="between monitor-bottom"><p role="status" id="feedback">Select a delivery to inspect its attempts.</p>${studio(null, 'textlink', 'Full workspace')}</div>
 <noscript>Enable JavaScript to inspect deliveries here. ${start}</noscript></div>
 <dialog id="inspector" aria-labelledby="event-title"><button type="button" class="tool" data-close aria-label="Close event">${icon('close')}</button>
 <small>Delivery details</small><h2 id="event-title"></h2><p id="event-dest"></p><ol id="history"></ol>
 <pre><code id="event-json"></code></pre><div class="cluster"><button id="retry" type="button" class="action">${symbol('retry')} Replay event</button>${link('guides/replay', 'Replay guide', 'textlink')}</div><p id="replay-result" role="status"></p></dialog></section>`;
const features = [
  [
    'route',
    'Route by content',
    'Send a paid order to dispatch and keep a pending payment with billing. Start with one field and a clear rule.',
    'integrations/payments',
    'See a payment filter'
  ],
  [
    'log',
    'Follow an event',
    'Compare incoming fields with the outgoing record. Find out whether an update stopped at a rule or at the receiver.',
    'reference',
    'Read the event format'
  ],
  [
    'retry',
    'Recover a missed change',
    'Inspect the original payload, check for a newer version and replay a failed attempt with its ID intact.',
    'guides/replay',
    'Follow the recovery guide'
  ]
];
const home = page(
  'Home',
  `<div class="signal"><section class="wrap hero"><span class="beta">${icon('tick')} Event delivery for product teams</span>
 <h1>Webhooks you can <em>replay.</em></h1><p>Route events to your apps, trace every delivery and retry a missed update from one log.</p>
 <div class="cluster">${demo(null, 'action')}${start}</div></section>${monitor}</div>
 <section class="wrap section">
 ${heading('Inside the product', 'From one event to the right action.', 'See what arrived, which rule matched and what happened at the other end.')}
 <div class="trio features">${features.map(([id, title, copy, to, label]) => `<div class="stack">${tile(id)}<h3>${title}</h3><p>${copy}</p>${link(to, label, 'textlink')}</div>`).join('')}</div></section>
 <section class="tinted"><div class="wrap section duo walkthrough">
 <div class="stack">${heading('Interactive walkthrough', 'Where did the order go?', 'Follow a single purchase across the shop, billing and dispatch. Pick a step to inspect the handoff.')}
 <div class="steps" role="group" aria-label="Order steps">${['Receive an order', 'Check the payment', 'Notify dispatch'].map((name, i) => `<button type="button" aria-pressed="${i === 0}" data-step="${i}"><small>0${i + 1}</small> ${name} ${icon('next')}</button>`).join('')}</div></div>
 <div class="terminal" aria-live="polite"><div class="between"><span>Order B-438</span><span id="trace-state"></span></div><h3 id="trace-heading"></h3><pre><code id="trace"></code></pre><p id="trace-note"></p>${studio(routes[1], 'textlink', 'Try the rule in Studio')}</div>
 </div></section>
 <section class="wrap section"><div class="split">${heading('Integration recipes', 'Connect the tools behind an order.')}${link('integrations', 'All integrations', 'textlink')}</div>
 ${routeCards(routes.slice(0, 3))}</section>
 <section class="band"><div class="wrap section duo"><div class="stack"><small>Incident response</small><h2>When the warehouse comes back online.</h2>
 <p>The stock update failed. Has the count changed since? Check the revision before sending it again.</p><div class="cluster">${studio(routes[2], 'action', 'Try a replay', true)}${link('product', 'How it works', 'textlink')}</div></div>
 <figure class="timeline"><figcaption>${symbol('retry')} stock.changed <span>evt_stock_001</span></figcaption>
 ${[
   ['09:02', 'Unavailable', 'Storefront returned 503.'],
   ['09:06', 'Checked', 'Revision 12 is still current.'],
   ['09:07', 'Delivered', 'Same ID. Second attempt accepted.']
 ]
   .map(([time, state, copy]) => `<div><code>${time}</code><div><b>${state}</b><p>${copy}</p></div></div>`)
   .join('')}</figure></div></section>
 <section class="wrap section"><div class="split">${heading('Developer guides', 'Build your first route.')}${link('guides', 'All guides', 'textlink')}</div>${related(routes.slice(0, 3).map(getArticle))}</section>
 <section class="wrap plan-strip split"><div><h2>How much will it cost?</h2><p>Start with ${plans[0].events.toLocaleString('en-US')} events a month. Compare plans using your peak traffic and history needs.</p></div>${link('pricing#estimate', 'Estimate your plan')}</section>
 ${faq('Questions before you start', [
   [
     'Can I try a route without an account?',
     'Yes. Open Studio to load a recipe or paste JSON, inspect the mapped result and save the mapping function. It runs in the browser.'
   ],
   [
     'Does the interactive log contact my apps?',
     'No. The log uses local examples. You control when to connect the exported mapping to your own receiver.'
   ],
   [
     'What should I check before a replay?',
     'Look for an existing receipt and a newer update. Retry only after you know the original action is still needed.'
   ],
   [
     'How are retries counted?',
     'A replay adds an attempt to the original event. It does not use a second event from your monthly allowance.'
   ]
 ])}
 ${closing()}`,
  'Try webhook delivery, filtering and replay in your browser. Explore integration recipes, compare pricing and plan a walkthrough with the team.'
);
const pages = { '': home, ...product, ...developer, ...commercial };
export default {
  ...website({
    slug: 'relay',
    name: brand.name,
    tagline: brand.tagline,
    logo,
    nav: { product: 'Product', integrations: 'Integrations', pricing: 'Pricing', guides: 'Guides', studio: 'Studio' },
    cta: ['demo', 'Book a demo'],
    description: home.description,
    blogIndex: 'guides',
    phonePage: 'pricing/',
    pages,
    footer,
    photos: false,
    fonts: ['inter', 'geist-mono']
  }),
  archiveModules: [
    'site.mjs',
    'catalogue.mjs',
    'articles.mjs',
    'sections.mjs',
    'product.mjs',
    'developer.mjs',
    'commercial.mjs',
    'build.mjs',
    'server.mjs'
  ]
};
