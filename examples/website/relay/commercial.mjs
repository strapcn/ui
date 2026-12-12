import { link, page, icon } from '../shared/site.mjs';
import { brand, plans, routes } from './catalogue.mjs';
import { banner, heading, faq, studio, text, data, tile } from './sections.mjs';

const number = (n) => (n == null ? 'Unlimited' : n.toLocaleString('en-US'));
const duration = (d) => (d === 1 ? '24 hours' : d + ' days');
const rows = [
  ['Incoming events / month', (p) => number(p.events)],
  ['Connected endpoints', (p) => number(p.endpoints)],
  ['Delivery history', (p) => duration(p.days)],
  ['Team members', (p) => number(p.users)],
  ['Mapping & filters', () => 'Included'],
  ['Event replay', () => 'Included'],
  ['Support', (p) => p.support]
];
const prices = `<div class="trio pricing-grid">${plans
  .map(
    (p) => `<section class="plan stack">
 <h2>${text(p.name)}</h2><p>${text(p.copy)}</p><div class="price"><output data-cost="${p.price}">$${p.price}</output> / month</div>
 <span class="billing">${p.price ? 'Billed monthly' : 'No charge'}</span>
 <ul>${[number(p.events) + ' events per month', number(p.endpoints) + (p.endpoints === 1 ? ' endpoint' : ' endpoints'), duration(p.days) + ' of history', p.support + ' support'].map((item) => `<li>${icon('tick')}${item}</li>`).join('')}</ul>
 <a class="action ${p === plans[1] ? '' : 'alt'}" href="@/demo?plan=${encodeURIComponent(p.name)}" data-plan="${text(p.name)}">Discuss ${text(p.name)} ${icon('next')}</a>
 </section>`
  )
  .join('')}</div>`;
const estimate = `<section id="estimate" class="tinted"><div class="wrap section duo estimator">
 <div class="stack">${heading('Plan calculator', 'Size your busiest month.', 'Enter your peak incoming event count, the endpoints you need and the history you want to retain.')}
 <label class="field">Events per month<input class="form-control" type="number" value="50000" min="1" step="1" id="volume" required></label>
 <div class="pair"><label class="field">Endpoints<input class="form-control" type="number" value="4" min="1" step="1" id="targets" required></label>
 <label class="field">History in days<input class="form-control" type="number" value="30" min="1" step="1" id="history-days" required></label></div>
 </div><div class="estimate-result stack">
 <span><small>Estimated plan</small></span><div class="stack" role="status"><h3 id="suggestion"></h3><p id="amount"></p><p id="reason"></p></div>
 <label class="field">Billing period<select class="form-select" id="period"><option value="1">Monthly</option><option value="12">Yearly</option></select></label>
 <a class="action" id="quote" href="@/demo">Discuss this estimate ${icon('next')}</a>
 <p class="fine">Estimates are in USD before taxes. Confirm your team size and support needs below.</p></div>
 </div></section>`;
const planFaq = faq('Billing questions', [
  [
    'What counts as an event?',
    'One incoming payload uses one event. Filtering a message or sending it to multiple destinations keeps the same incoming count. Replays add attempts to the original event.'
  ],
  [
    'How does annual billing work?',
    'A paid annual plan costs ten times the monthly rate, paid in one instalment. Each month still has its own allowance. The displayed monthly equivalent divides the annual bill by twelve.'
  ],
  [
    'How should I estimate volume?',
    'Count incoming messages for the busiest month in your current log. Include updates as well as new records. For a new launch, try your expected daily peak across a full month.'
  ],
  [
    'What if I need more history or volume?',
    'Choose Custom in the walkthrough request. Include peak volume, number of receiving apps and your retention requirement so the team can scope an appropriate plan.'
  ],
  [
    'Can I test a route first?',
    'Open Studio to validate a payload, inspect the output and download a mapper. It works locally without an account or a paid subscription.'
  ]
]);
const options = (items) => items.map((value) => `<option>${text(value)}</option>`).join('');
const request = `<form class="request" data-email="${brand.email}" data-subject="${text(brand.name)} walkthrough" method="dialog">
 <h2>Tell us about your setup</h2>
 <div class="pair"><label>Your name<input class="form-control" required maxlength="80" autocomplete="name" name="name" pattern=".*\\S.*"></label>
 <label>Work email<input class="form-control" type="email" maxlength="180" required name="email" autocomplete="email"></label></div>
 <label>Company or team<input class="form-control" name="company" maxlength="110" autocomplete="organization" required pattern=".*\\S.*"></label>
 <div class="pair"><label>Interested in<select name="plan" class="form-select">${options(['Not sure yet', ...plans.map((p) => p.name), 'Custom'])}</select></label>
 <label>Billing<select name="billing" class="form-select">${options(['Undecided', 'Monthly', 'Yearly'])}</select></label></div>
 <label>Topic<select class="form-select" name="topic">${options(['Product walkthrough', 'Plan estimate', 'Integration', 'Support'])}</select></label>
 <label>Workflow<select class="form-select" name="route"><option value="other">Another workflow</option>${routes.map((r) => `<option value="${r.id}">${r.from} → ${r.to}</option>`).join('')}</select></label>
 <label>Capacity needs (optional)<input class="form-control" name="capacity" maxlength="150" placeholder="Events, endpoints and history"></label>
 <label>What should we cover?<textarea class="form-control" name="details" rows="4" maxlength="1200" required placeholder="Which apps are involved and where does the handoff break down?"></textarea></label>
 <label>Preferred time and time zone (optional)<input class="form-control" name="availability" maxlength="100" placeholder="Weekday mornings, London time"></label>
 <p id="privacy" class="fine">Review your request before sharing it. Leave out credentials, private endpoints and customer data. ${link('support#data', 'How your data is used', '', '')}</p>
 <button type="submit" class="action">Review request ${icon('next')}</button>
 <dialog class="draft" aria-labelledby="review-title"><button type="button" class="tool" data-close aria-label="Close review">${icon('close')}</button>
 <h2 id="review-title">Review your request</h2>
 <div id="delivery"><p>Check the details for ${brand.email}. A meeting is scheduled only after the team confirms a time.</p>
 <textarea class="form-control" rows="10" aria-label="Request text" readonly></textarea>
 <div class="cluster"><button hidden class="action" type="button" id="submit-request">Send request ${icon('next')}</button><a class="action" data-mail>Open email app ${icon('up')}</a></div>
 <div class="cluster"><button type="button" class="textlink" id="copy-brief">Copy</button><button type="button" class="textlink" id="download-brief">Download .txt</button><button type="button" class="textlink" id="edit">Edit details</button></div><p class="fine">To send by email, choose Send in your email app.</p></div>
 <p role="status" id="request-status"></p></dialog></form>`;

export const commercial = {
  pricing: page(
    'Pricing',
    `${data('plans', plans)}
 <section class="wrap section pricing">
 <header class="stack"><small>Pricing / USD</small><h1>Plans for every volume</h1><p class="copy">Choose by incoming events, connected apps and how far back you need to look.</p>
 <div class="filters" role="group" aria-label="Billing period"><button aria-pressed="true" data-term="1">Monthly</button><button aria-pressed="false" data-term="12">Yearly · 2 months free</button></div></header>
 ${prices}<div class="cluster">${link('pricing#estimate', 'Estimate your plan', 'textlink', 'down')}${link('pricing#compare', 'Compare features', 'textlink', 'down')}</div>
 </section>
 ${estimate}
 <section class="wrap section comparison" id="compare">${heading('Feature comparison', 'What’s included?')}
 <table><caption class="sr-only">Plan features and usage allowances</caption><thead><tr><th scope="col">Usage</th>${plans.map((p) => `<th scope="col">${text(p.name)}</th>`).join('')}</tr></thead>
 <tbody>${rows.map(([name, value]) => `<tr><th scope="row">${name}</th>${plans.map((p) => `<td data-name="${text(p.name)}">${text(value(p))}</td>`).join('')}</tr>`).join('')}</tbody></table>
 <div class="split"><p>More than ${number(plans.at(-1).events)} incoming events a month?</p>${link('demo?plan=Custom', 'Discuss custom capacity', 'textlink')}</div></section>
 ${planFaq}`,
    'Compare monthly and yearly plans. Estimate cost from event volume, destinations and history, then take the details into a walkthrough.'
  ),
  demo: page(
    'Talk to an engineer',
    `<div class="wrap section duo contact">
 <div class="stack"><small>Contact / ${brand.duration}-minute walkthrough</small><h1>Talk to an engineer</h1>
 <p class="copy">Bring one workflow. We’ll map the handoff, walk through a failed delivery and estimate what the route would cost.</p>
 <ol class="numbered"><li>Identify the apps and the change that starts the route.</li><li>Inspect a redacted example and agree on the output.</li><li>Review recovery, rollout and plan limits with your team.</li></ol>
 <p>${text(brand.response)}</p><a class="textlink" href="mailto:${brand.email}">${brand.email} ${icon('up')}</a>
 </div>${request}</div>
 <section class="tinted"><div class="wrap section duo chapter">${heading('Before we meet', 'Test your workflow now.', 'Try a local route or get help with an existing delivery while you wait.')}
 <div class="follow">${studio(null, 'index-link', 'Open Studio')}${link('pricing#estimate', 'Estimate your plan', 'index-link')}${link('support', 'Diagnose an incident', 'index-link')}</div></div></section>`,
    'Prepare a technical walkthrough request with your workflow, usage estimate, questions and preferred meeting time.'
  )
};
