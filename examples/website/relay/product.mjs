import { page, link, icon } from '../shared/site.mjs';
import { routes, example } from './catalogue.mjs';
import {
  text,
  banner,
  heading,
  closing,
  studio,
  demo,
  diagram,
  snippet,
  routeData,
  tile,
  symbol,
  related,
  getArticle
} from './sections.mjs';

const process = [
  [
    '01 / Receive',
    'Keep the original message.',
    'The first thing to capture is the event as the sender published it. The event ID ties each attempt to the same change. A separate order reference lets you find every change for one purchase.',
    'Send your first webhook',
    'guides/first-event',
    snippet(example(routes[0]), 'Incoming · Storefront')
  ],
  [
    '02 / Decide',
    'Let the right changes through.',
    'The payments route checks an exact status before building the dispatch record. The mapping selects just the fields the warehouse uses. A held update has a reason and no outgoing payload.',
    'Inspect the payment rule',
    'integrations/payments',
    `<div class="decision"><code>payment.updated</code><b>Does status equal paid?</b><div><div><small>Yes</small><strong>Dispatch</strong><span>Map 3 fields</span></div><div><small>No</small><strong>Filtered</strong><span>Wait for settlement</span></div></div></div>`
  ],
  [
    '03 / Recover',
    'Retry the event you inspected.',
    'When a receiver is unavailable, check for a receipt and compare revisions first. Retry the original message to keep its identity and review all attempts in one place.',
    'Work through a recovery',
    'guides/replay',
    snippet(
      {
        id: 'evt_stock_001',
        destination: 'Storefront',
        attempts: [
          { attempt: 1, status: 503 },
          { attempt: 2, status: 200 }
        ],
        revision: 12
      },
      'Delivery record · Stock'
    )
  ]
];
const referenceRows = [
  ['id', 'String', 'An identifier unique to one event. Reuse it only for retries of that same event.'],
  ['type', 'String', 'The event name used to select the route. Names are case sensitive.'],
  ['data', 'Object', 'A flat set of values for the selected recipe. Additional keys are left out of the result.']
];

export const product = {
  product: page(
    'Product',
    `<div class="signal">${banner('Product / Event delivery', 'One event. Every attempt.', 'Follow a message from the moment it arrives to the change it makes. Keep the original ID as it moves between your apps.', studio(null, 'action', 'Try Studio') + demo())}
 <div class="wrap architecture">${diagram(routes[1])}</div></div>
 <div class="wrap">${process.map(([tag, title, desc, label, to, visual]) => `<section class="duo chapter section"><div class="stack">${heading(tag, title, desc)}${link(to, label, 'textlink')}</div><div class="visual">${visual}</div></section>`).join('')}</div>
 <section class="tinted"><div class="wrap section">${heading('Working together', 'A record each team can read.')}
 <div class="trio features">${[
   [
     'box',
     'Engineering',
     'Inspect the original fields, map a new response and export the mapping as a JavaScript module.',
     'reference',
     'Read the contract'
   ],
   [
     'log',
     'Support',
     'Trace an order using its reference. Check the last delivery decision before asking someone to resubmit.',
     'support',
     'Diagnose a delivery'
   ],
   [
     'graph',
     'Operations',
     'Estimate peak volume across your destinations and choose an appropriate history window.',
     'pricing#estimate',
     'Plan capacity'
   ]
 ]
   .map(
     ([s, h, p, url, name]) =>
       `<div class="stack">${tile(s)}<h3>${h}</h3><p>${p}</p>${link(url, name, 'textlink')}</div>`
   )
   .join('')}</div></div></section>
 <section class="wrap section duo chapter"><div class="stack">${heading('Implementation', 'From Studio to your application.', 'Studio runs a local route against your payload. The exported function gives you a starting point for your own application.')}${link('reference#export', 'How to use the export', 'textlink')}</div>
 <ol class="numbered"><li>Pick a recipe and run both example messages.</li><li>Replace the data with a redacted event from your app.</li><li>Save the mapper and test the output in your own code.</li><li>Connect your receiver and verify the result in a development environment.</li></ol></section>${closing()}`,
    'See how webhook routing, delivery records and replay work together. Try a practical implementation path for engineering and operations.'
  ),
  studio: page(
    'Event studio',
    `<section class="wrap workbench">
 <div class="split"><div class="stack"><h1>Event studio</h1><p>Test a route, inspect the result and replay a failed attempt.</p></div>${link('reference', 'Event reference', 'textlink', 'up')}</div>
 ${routeData()}
 <div class="workspace">
 <div class="console-tools">
 <label class="field">Route<select id="recipe" class="form-select">${routes.map((r) => `<option value="${r.id}">${r.from} → ${r.to}</option>`).join('')}</select></label>
 <label class="field">Local receiver<select class="form-select" id="receiver"><option value="ready">Ready · 200</option><option value="down">Unavailable · 503</option></select></label>
 <button class="action" id="deliver" type="button">${icon('play')} Run event</button></div>
 <div class="console-body">
 <div class="editor">
 <div class="between"><label for="payload">Incoming JSON</label><div class="cluster"><button class="textlink" type="button" id="alternate">Alternate</button><button id="reset-json" class="textlink" type="button">Reset</button></div></div>
 <textarea id="payload" rows="13" aria-describedby="local" spellcheck="false" autocomplete="off" maxlength="32768"></textarea>
 <div class="between"><button class="textlink" type="button" id="format">Format JSON</button><label class="textlink upload">Import JSON<input type="file" id="import" accept=".json,application/json"></label></div>
 <p role="alert" id="invalid"></p></div>
 <div class="inspect"><div class="between"><b>Route result</b><span class="flag" id="state">Ready</span></div>
 <p role="status" id="reply">Run an event to see the decision and mapped fields.</p>
 <div id="key-map" aria-label="Incoming and outgoing fields" role="group"></div>
 <div id="mapping" hidden>${snippet('', 'Mapped event')}</div>
 <div id="rule"></div>
 <div class="cluster"><button type="button" class="textlink" id="save-json">Save input ${icon('down')}</button>
 <button type="button" id="mapper" class="textlink">Export mapper ${icon('down')}</button></div>
 </div></div>
 <div class="local" id="local">${symbol('box')} <span>Local only. No requests go to your apps. Use redacted data. Reloading clears this workspace.</span></div></div>
 <section class="attempts"><div class="split"><h2>Delivery log</h2><div class="cluster">
 <button type="button" class="textlink" disabled id="save-history">Save log ${icon('down')}</button>
 <button type="button" class="textlink" disabled id="clear-history">Clear log</button></div></div>
 <div class="filters" role="group" aria-label="Delivery status">${['All', 'Delivered', 'Failed', 'Skipped'].map((name, i) => `<button type="button" data-status="${name}" aria-pressed="${i === 0}">${name}</button>`).join('')}</div>
 <div id="records"></div><p id="log-note">Each run adds a decision here. A replay adds an attempt to the original record.</p></section>
 <dialog id="clear-dialog" aria-labelledby="clear-title"><div class="stack"><h2 id="clear-title">Clear this session?</h2><p>This removes the local log, receipts and stored revisions. Saved files will stay on your device.</p><div class="cluster"><button type="button" data-close class="action alt">Keep log</button><button type="button" class="action" id="confirm-clear">Clear session</button></div></div></dialog>
 <noscript>Enable JavaScript to run this workspace.</noscript>
 </section><section class="tinted"><div class="wrap section">${heading('Practice runs', 'Three things to try next.')}${related([routes[1], routes[2], routes[3]].map(getArticle))}</div></section>`,
    'Import JSON, validate and transform webhook messages, test recovery locally and export the mapping as a JavaScript module.'
  ),
  reference: page(
    'Event reference',
    `<div class="wrap library section">
 <aside><nav aria-label="Event reference"><strong>Event reference</strong><a href="#shape">Event fields</a><a href="#types">Route directory</a><a href="#states">Decisions</a><a href="#export">Use the mapper</a>${studio(null, 'textlink', 'Open Studio')}</nav></aside>
 <article class="manual"><small>Developer reference</small><h1>Event format</h1>
 <p class="copy">The contract used by the interactive guides, Studio and the exported mapping functions.</p>
 <section id="shape"><h2>Event fields</h2>
 <p>Start with one JSON object per event. Studio accepts up to 32 KB per file. Give each new change a unique ID. A replay keeps the original message intact.</p>
 ${snippet(example(routes[0]))}
 <dl class="definitions">${referenceRows.map(([field, kind, notes]) => `<div><dt><code>${field}</code><small>${kind}</small></dt><dd>${notes}</dd></div>`).join('')}</dl></section>
 <section id="types"><h2>Route directory</h2><p>Open a route to see the required fields and a complete example.</p>
 ${routes.map((r) => `<a href="@/integrations/${r.id}" class="between ref-link"><code>${r.type}</code><span>${r.to} ${icon('next')}</span></a>`).join('')}</section>
 <section id="states"><h2>Decisions</h2>
 <dl class="definitions">${[
   ['Invalid', 'JSON or fields need a correction. No attempt was made.'],
   ['Filtered', 'The message missed a status rule. Wait for a matching change.'],
   ['Duplicate', 'A successful receipt already exists for this route and ID.'],
   ['Stale', 'A stock revision is equal to or older than the one already recorded for this SKU.'],
   ['Failed · 503', 'The local receiver was set to unavailable. Set it to ready and replay the record.'],
   ['Delivered · 200', 'The local receiver accepted the mapped output. Check a real application separately.']
 ]
   .map(([term, copy]) => `<div><dt>${term}</dt><dd>${copy}</dd></div>`)
   .join('')}</dl></section>
 <section id="export"><h2>Use the mapper</h2><p>Select the orders route in Studio and choose <b>Export mapper</b>. Save the original example with <b>Save input</b>. Put both files next to a new file named <code>check.mjs</code>.</p>
 ${snippet(
   `import { mapEvent } from './orders.mjs';
import { readFileSync } from 'node:fs';

const event = JSON.parse(
  readFileSync('orders.json', 'utf8')
);
const result = mapEvent(event);
console.log(result);`,
   'check.mjs'
 )}
 <p>Run <code>node check.mjs</code> in that folder. A valid order returns a <code>Mapped</code> decision with a payload containing the event ID and the three selected fields. A filtered or invalid message has no payload.</p>
 <p>The exported function only validates and transforms one message. Your application handles delivery, authentication, durable receipt storage and ordering. Test those steps separately before connecting live events.</p>
 ${studio(routes[0])}</section></article></div>`,
    'Look up the event envelope, individual route fields, decision labels and instructions for using the exported JavaScript mapper.'
  )
};
