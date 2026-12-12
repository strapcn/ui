import { page, icon, link } from '../shared/site.mjs';
import { routes } from './catalogue.mjs';
import { articles } from './articles.mjs';
import {
  text,
  back,
  studio,
  demo,
  banner,
  heading,
  closing,
  browse,
  diagram,
  getArticle,
  related,
  routeCards,
  trial,
  symbol
} from './sections.mjs';

const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
const paragraphs = (items) => items.map((item) => `<p>${text(item)}</p>`).join('');
const problems = [
  [
    'No event in the log',
    'Match the source ID and event type with the selected route. In Studio, an invalid message stops before the log. Read the field error and correct the JSON.',
    'first-event'
  ],
  [
    'The route says Filtered',
    'Compare the actual status with the route’s exact match. A pending payment needs a fresh settlement update before it can reach dispatch.',
    'filter'
  ],
  [
    'The receiver was unavailable',
    'Check for a completed action at the destination. If the record is still missing, restore the receiver and replay the failed entry from its history.',
    'replay'
  ],
  [
    'I see the same message twice',
    'Compare the IDs. If they match, find the first successful receipt. If they differ, check whether the source published two separate changes.',
    'duplicates'
  ],
  [
    'A field disappeared',
    'Open the integration and compare the expected output with the field map. Unlisted keys are left out. A missing required value stops the route.',
    'mapping'
  ],
  [
    'A notification never arrived',
    'Check the last recorded status for the parcel. If the notification service already accepted it, use its own queue reference to follow the message.',
    'triage'
  ]
];

export const developer = {
  integrations: page(
    'Integrations',
    `<div class="signal">${banner('Integration library', 'Pick a destination.', 'Start with a route between two systems. Inspect the field map, try a real JSON transformation and export the mapping function.')}</div>
 <section class="wrap section catalogue" aria-label="Integration routes" data-library="route">${browse(
   'routes',
   routes.map((r) => r.category),
   'Search by event or app'
 )}${routeCards(routes)}</section>
 <section class="tinted"><div class="wrap section duo chapter"><div class="stack">${heading('Your own stack', 'Bring your own event.', 'Recipes describe a data flow between two systems. You can use the exported function in your application and adapt its keys to your provider.')}${link('reference#export', 'Read the export instructions', 'textlink')}</div>
 <ol class="numbered"><li>Choose the closest message shape.</li><li>Check a redacted example in Studio.</li><li>Save the mapping and connect it in your own service.</li></ol></div></section>
 ${closing('Need a different route?', 'Bring a field list and an example result to a walkthrough. We’ll work through the mapping with you.')}`,
    'Search six integration recipes for orders, payments, stock, invoices, contacts and parcel updates. Inspect the output and export the route.'
  ),
  guides: page(
    'Product guides',
    `<div class="wrap section library"><aside><nav aria-label="Learning path"><strong>Learning path</strong>
 ${articles.map((a, i) => `<a href="@/guides/${a.id}"><small>0${i + 1}</small> ${text(a.title)}</a>`).join('')}
 ${link('reference', 'Event reference', 'textlink', 'up')}</nav></aside>
 <section id="guides" data-library="guide"><small>Developer journal</small><h1>Product guides</h1>
 <p class="copy">Short, hands-on tutorials for the team that builds a route and the people who look after it.</p>
 <a class="feature-guide" href="@/guides/replay"><div><small>Incident notebook / Recovery</small><h2>Is it safe to replay?</h2><p>Compare two stock revisions before restoring a missed change.</p><span class="textlink">Read the guide ${icon('next')}</span></div>
 <div class="revision" aria-hidden="true"><span>v11 <s>18 units</s></span>${symbol('retry')}<span>v12 <b>16 units</b></span></div></a>
 ${browse(
   'guides',
   articles.map((a) => a.topic),
   'Search guides or events'
 )}
 <div class="guide-index">${articles
   .map(
     (a) => `<a href="@/guides/${a.id}" class="guide" data-topic="${a.topic}">
 <small>${a.topic} · ${a.time} min</small><h2>${text(a.title)} ${icon('next')}</h2><p>${text(a.intro)}</p>
 <div class="between"><code>${routes.find((r) => r.guide === a.id).type}</code><time datetime="${a.updated}">${formatDate(a.updated)}</time></div></a>`
   )
   .join('')}</div>
 </section></div>${closing()}`,
    'Search developer tutorials on webhook mapping, route filters, duplicate events and recovery. Try every example locally.'
  ),
  support: page(
    'Support',
    `<div class="signal">${banner('Support', 'Find the last good step.', 'Start with the message you can see. Check what happened before making another attempt.', studio(null, 'action', 'Open Studio') + link('reference#states', 'Decision reference', 'textlink'))}</div>
 <section class="wrap section duo troubleshooting">${heading('Troubleshooting', 'What happened to my event?', 'Keep the source ID, the route and the last decision together while you investigate.')}
 <div>${problems.map(([title, body, id], i) => `<details ${i === 0 ? 'open' : ''}><summary>${text(title)}</summary><p>${text(body)}</p>${link('guides/' + id, 'Read the guide', 'textlink')}</details>`).join('')}</div></section>
 <section class="tinted"><div class="wrap section duo chapter"><div class="stack">${heading('Incident handover', 'Leave a useful record.', 'Build a short incident note for the next person on call. The file is created on your device. Keep customer details and credentials out of it.')}</div>
 <form id="incident" class="stack" method="dialog"><label class="field">Event ID<input name="event" required maxlength="128" pattern=".*\\S.*" class="form-control" placeholder="evt_orders_001"></label>
 <label class="field">Route<select class="form-select" name="route">${routes.map((r) => `<option>${r.from} → ${r.to}</option>`).join('')}</select></label>
 <label class="field">Last observation and next step<textarea class="form-control" name="details" rows="4" required maxlength="1500" placeholder="When did it stop? What have you checked?"></textarea></label>
 <button class="action" type="submit">Save incident note ${icon('down')}</button></form></div></section>
 <section id="data" class="wrap section duo chapter"><h2>Where your data goes</h2><div class="stack">
 <p>Studio, the log on the homepage and guide exercises process messages in the current tab. They never forward a payload to a remote endpoint. Clear Studio or reload to start a new session. Files you save remain on your device.</p>
 <p>The pricing calculator uses your numbers in this browser. When you open a walkthrough request we carry over the plan and estimate so you can review them.</p>
 <p>Opening an email draft leaves the final send to you. If the site offers direct requests, choosing Send request stores your contact details and brief with the site owner so the team can follow up.</p>
 ${link('demo?topic=Support', 'Contact the team', 'textlink')}</div></section>`,
    'Troubleshoot missing, filtered and failed webhook deliveries. Prepare a local incident handover and review where your data goes.'
  )
};

for (const [i, r] of routes.entries()) {
  const a = getArticle(r);
  const more = routes[(i + 1) % routes.length];
  developer['integrations/' + r.id] = page(
    r.from + ' to ' + r.to,
    `<article class="wrap route-page">
 <div class="split trail">${back('integrations', 'All integrations')}<small>${r.category} / ${r.type}</small></div>
 <header class="duo chapter"><div class="stack"><small>${r.from} → ${r.to}</small><h1>${text(r.title)}</h1><p class="copy">${text(r.purpose)}</p>
 <div class="cluster">${studio(r)}${link('guides/' + a.id, 'Read tutorial', 'textlink')}</div></div>
 <div class="visual">${diagram(r)}</div></header>
 <section class="section field-map">${heading('Field mapping', 'What reaches ' + r.to + '?', r.match ? 'Only messages with ' + r.match[0] + ' equal to ' + r.match[1] + ' reach this destination.' : 'Keep the original ID with each record. These are the fields passed to the destination.')}
 <div class="map-grid"><div><b>Incoming field</b><b>Destination field</b><b>Mapping notes</b></div>
 ${r.fields.map(([field, out, value, hint]) => `<div><code>${field}</code><code>${out}</code><span>${text(hint)} <b>${text(value)}</b></span></div>`).join('')}</div></section>
 <div class="duo route-lab"><div class="stack">${heading('Local check', 'Test the mapping.', r.result)}<h3>Try the alternate example</h3><p>${text(r.problem)}</p>${studio(r, 'textlink', 'Test a failed delivery', true)}</div>
 ${trial(r)}</div>
 <section class="section duo chapter"><div class="stack"><h2>Verify the handoff</h2><p class="copy">${text(r.verify)}</p>${demo(r)}</div>
 <div class="follow"><small>Continue with</small>${link('guides/' + a.id, a.title, 'index-link')}${link('reference#export', 'Use the JavaScript mapper', 'index-link')}${link('integrations/' + more.id, more.from + ' to ' + more.to, 'index-link')}</div></section></article>`,
    r.description
  );
}

for (const a of articles) {
  const r = routes.find((route) => route.guide === a.id);
  const next = articles.find((article) => article.id === a.next);
  developer['guides/' + a.id] = page(
    a.title,
    `<div class="wrap section library">
 <aside><nav aria-label="On this page">${back('guides', 'All guides')}<strong>On this page</strong>
 <a href="#setup">${text(a.task)}</a><a href="#sample">Test payload</a><a href="#result">${text(a.inspect)}</a><a href="#diagnosis">Troubleshooting</a>${studio(r, 'textlink')}</nav></aside>
 <article class="manual"><small>${a.topic} / ${a.time} min read</small><h1>${text(a.title)}</h1>
 <p class="copy">${text(a.intro)}</p><div class="byline">${symbol('box')} Developer relations · Updated <time datetime="${a.updated}">${formatDate(a.updated)}</time></div>
 ${diagram(r)}
 <section id="setup"><h2>${text(a.task)}</h2>${paragraphs(a.setup)}</section>
 <h2>Run a local check</h2><p>${text(a.run)}</p>${trial(r)}
 <p class="expected"><b>Expected output</b> ${text(r.result)}</p>
 <section id="result"><h2>${text(a.inspect)}</h2><ol class="numbered">${a.steps.map((s) => `<li>${text(s)}</li>`).join('')}</ol></section>
 <section class="tip" id="diagnosis"><h2>Troubleshooting</h2><p>${text(a.diagnosis)}</p>${link('support', 'Get help', 'textlink')}</section>
 <div class="cluster">${studio(r)}${link('integrations/' + r.id, 'View field map', 'textlink')}</div>
 <a href="@/guides/${next.id}" class="continue"><small>Next guide / ${next.time} min</small><h2>${text(next.title)} ${icon('next')}</h2><p>${text(next.intro)}</p></a>
 </article></div>`,
    a.intro
  );
}
