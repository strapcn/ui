import { link, icon, page } from '../shared/site.mjs';
import { studio, choices } from './studio.mjs';
import { projects } from './gardens.mjs';
import { faq, questions, process, intro } from './parts.mjs';

const field = (key, label) =>
  `<label class="field">${label}<select name="${key}" class="form-select" required>${choices[key].map((o) => `<option>${o}</option>`).join('')}</select></label>`;
const close = `<button type="button" data-close class="tool" aria-label="Close">${icon('close')}</button>`;
const quote = page(
  'Request a garden quote',
  `<div class="wrap section brief-grid">
 <div class="brief-copy stack"><small>Free initial enquiry</small><h1>Tell us about your garden.</h1><p class="copy">A rough size and a few words are plenty. We work across Bristol and North Somerset and aim to reply ${studio.reply}.</p>
 <div class="sage panel stack" id="fee" aria-live="polite"><small>Your starting point</small><h3></h3><p></p><p id="budget-note"></p>${link('services', 'See services & prices', 'textlink', 'back')}</div>
 <div class="brief-support"><h3>Before you start</h3>${faq([questions[0], ['Do you need photos?', 'Two or three views are helpful. Attach them in your email app or send them after we reply. Please avoid showing your neighbours or their windows.'], questions[4]])}</div></div>
 <form id="brief" class="stack" method="dialog">
 <fieldset class="stack"><legend>1. The space</legend>
 ${field('service', 'Service')}
 <div class="pair"><label class="field">Postcode area<input class="form-control" name="area" type="text" placeholder="BS6" maxlength="8" spellcheck="false" required aria-describedby="coverage"></label>${field('size', 'Garden size')}</div>
 <p id="coverage" role="status">We only need the first part of your postcode.</p>
 ${field('access', 'Access to your garden')}</fieldset>
 <fieldset class="stack"><legend>2. The project</legend>
 <div class="pair">${field('budget', 'Budget')}${field('timing', 'Ideal start')}</div>
 <label class="field">A garden that caught your eye<select class="form-select" name="project"><option value="">No preference</option>${projects.map((p) => `<option value="${p.id}">${p.title}</option>`).join('')}</select></label>
 <label class="field">What would you like to change? (optional)<textarea class="form-control" rows="5" name="message" maxlength="900" placeholder="What works now, what gets in the way, what you’d love to keep…"></textarea></label></fieldset>
 <fieldset class="stack"><legend>3. Your details</legend>
 <div class="pair"><label class="field">Your name<input class="form-control" name="name" maxlength="80" autocomplete="name" pattern=".*\\S.*" required></label>
 <label class="field">Email<input class="form-control" name="email" type="email" maxlength="140" autocomplete="email" pattern=".+@.+\\..+" required></label></div>
 ${field('preference', 'When suits you?')}</fieldset>
 <p id="method">Review the brief, then send it with your email app. No visit is booked at this stage.</p><p><a href="@/contact#privacy">How we use your details</a></p>
 <p id="brief-error" role="alert" hidden></p><button class="action" type="submit">Review my enquiry ${icon('next')}</button>
 <dialog class="draft" id="review" aria-labelledby="review-title">${close}<h2 id="review-title">Your garden brief</h2>
 <textarea class="form-control" rows="11" readonly aria-label="Garden brief"></textarea>
 <p id="send-note">Open your email app to send this to ${studio.email}. You can also save a copy and attach it to an email. Add photos if you have them.</p>
 <div class="cluster"><a class="action" data-mail>Open email app ${icon('up')}</a><button type="button" class="action" hidden id="send">Send enquiry ${icon('up')}</button><button class="textlink" type="button" id="download-brief">${icon('down')} Save a copy</button></div>
 <p role="alert" id="send-error"></p><a hidden id="recovery" href="@/request" class="more">Check my request</a></dialog>
 </form></div>
 <div class="sage">${process}</div>`,
  'Share your garden size, location, budget and priorities for a local garden quote.'
);
const request = page(
  'Manage an enquiry',
  `${intro('Your garden / Enquiries', 'Manage a request', 'Use the private link you saved when you sent your brief. We agree a visit with you before any work begins.')}
 <div class="wrap duo manage"><section class="stack panel sage" id="status-panel"><small>Enquiry status</small><h2 id="reference">Already in touch?</h2>
 <p id="status" role="status">If you enquired by email, reply to your existing thread. If you’ve lost your private link, email the studio with your name and the date you got in touch.</p>
 <div id="visit-details" class="stack" hidden><h3 id="slot"></h3>
 <div class="cluster"><button class="action" id="accept" hidden>Confirm visit</button><button id="change" class="textlink" hidden>Ask for another time</button></div>
 <button id="save-link" class="textlink">${icon('down')} Save private link</button><button id="withdraw" class="more">Withdraw enquiry</button></div>
 <p><a href="mailto:${studio.email}">${studio.email}</a></p></section>
 <section class="stack"><h3>What happens next?</h3><p>We read the brief and contact you about the scope, access and any visit fee. A proposed time is yours to confirm or change. Times use the Bristol local time zone.</p><p>Once the visit is agreed, send your full address directly to the studio. You can withdraw here or write to us about a change.</p>
 <p>After the visit we prepare an itemised quote for you to consider. Only an accepted quote starts the work.</p>${link('contact', 'Find answers', 'textlink')}</section></div>
 <dialog id="confirm-action" aria-labelledby="confirm-title">${close}<h3 id="confirm-title"></h3><p id="confirm-text"></p><div class="cluster"><button type="button" class="action" id="proceed">Continue</button><button type="button" data-close class="textlink">Go back</button></div></dialog>`
);
export const requestPages = { quote, request };
