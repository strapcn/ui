import { page, link, icon, photo } from '../shared/site.mjs';
import { office, homes } from './properties.mjs';
import { header, close, contact, questions, buyerQuestions, sellerQuestions, banner, steps } from './sections.mjs';
const { choices } = office;
const options = (items) => items.map((value) => `<option>${value}</option>`).join('');
const select = (label, key, items) =>
  `<label class="field">${label}<select class="form-select" name="${key}" required>${options(items)}</select></label>`;
const schedule = `<div class="stack schedule"><div class="pair">
<label class="field">Preferred date<input class="form-control" type="date" name="date" required></label>
<label class="field">Start time · Pacific<select class="form-select" name="time" required><option value="">Choose a time</option>${office.times.map(([part, time]) => `<option value="${time}">${time} · ${part}</option>`).join('')}</select></label>
</div><p class="hint" role="status" data-times>Tuesday through Sunday, up to ${office.days} days ahead.</p></div>`;
const details = `<label class="field">Your name<input class="form-control" name="name" autocomplete="name" maxlength="80" required pattern=".*\\S.*"></label>
<div class="pair"><label class="field">Email<input type="email" name="email" class="form-control" autocomplete="email" maxlength="160" required></label><label class="field">Phone (optional)<input type="tel" name="phone" class="form-control" autocomplete="tel" maxlength="28"></label></div>`;
const review = `<dialog class="draft" id="review" aria-labelledby="review-title">${close('review')}<h2 id="review-title">Review your request</h2>
<p id="send-help">Send this message to ${office.email} in your email app. Nothing has been sent yet.</p>
<textarea class="form-control" aria-label="Your request" rows="10" readonly></textarea>
<p role="alert" id="send-error"></p>
<div class="cluster"><a id="email-request" class="action">Open email app ${icon('up')}</a><button type="button" id="send" class="action" hidden>Send request</button><button type="button" id="save-request" class="under">Download text</button><button type="button" class="under" data-close>Edit</button></div></dialog>`;
const property = (optional) =>
  `<label class="field">Property${optional ? ' (optional)' : ''}<select name="property" class="form-select" ${optional ? '' : 'required'}><option value="">${optional ? 'General enquiry' : 'Choose a home'}</option>${homes.map((h) => `<option data-listing="@/homes/${h.key}">${h.address}</option>`).join('')}</select></label>`;
const configs = {
  viewing: {
    title: 'Book a viewing',
    label: 'Private viewings',
    intro:
      'Meet us at the house or take a live video tour. Allow about 45 minutes to explore the rooms and ask questions.',
    fields: property(false) + select('How would you like to visit?', 'format', choices.format),
    prompt: 'Questions or access needs (optional)',
    image: 'pine-living',
    alt: 'A quiet sitting area framed by large windows',
    next: [
      ['Choose a visit', 'Pick a home, a format and a time. Tell us about any rooms you’d like to spend more time in.'],
      ['Wait for our reply', 'We check access with the owner. Please wait for a confirmed time before travelling.'],
      ['Meet your agent', 'We’ll share the entrance and parking details or send a link for your video visit.']
    ],
    faq: buyerQuestions.slice(0, 5),
    cta: banner('Still looking?', 'homes', 'Browse homes')
  },
  valuation: {
    title: 'Request a valuation',
    label: 'Selling with Hearth',
    intro:
      'Invite an agent for a complimentary first visit in Alder Bay. Set aside about an hour to walk through the property together.',
    fields: `<label class="field">Street address in Alder Bay<input class="form-control" name="address" required autocomplete="street-address" maxlength="150" placeholder="Street and unit number"></label><div class="pair">${select('Home type', 'type', choices.type)}${select('When might you sell?', 'timeline', choices.timeline)}</div>`,
    prompt: 'Recent updates or access needs (optional)',
    image: 'lilac-kitchen',
    alt: 'Garden light falling across a kitchen table',
    next: [
      ['Arrange access', 'We check the address, confirm a visit with you and arrange to meet at the entrance.'],
      [
        'Show us around',
        'Share what you’ve changed and what you’d leave for the next owner. We’ll take notes on each space.'
      ],
      [
        'Read your plan',
        'We follow up with a suggested asking range and a written plan. Take your time before deciding whether to list.'
      ]
    ],
    faq: sellerQuestions,
    cta: banner('How would we market your home?', 'sell', 'Read our selling guide')
  },
  contact: {
    title: 'Contact the team',
    label: 'The Alder Bay office',
    intro:
      'Ask about a listing, share what you’re looking for or tell us about a possible sale. We’ll direct your enquiry to the right person.',
    fields: property(true),
    prompt: 'Your question',
    image: 'team',
    alt: 'The Hearth team at the office',
    next: [
      [
        'Visiting a property',
        'Use the <a href="@/viewing">viewing form</a> to choose a home and a time. Include any questions you’d like us to check before the visit.'
      ],
      [
        'Preparing to sell',
        'Request a <a href="@/valuation">home visit</a> and tell us your plans. The first conversation and visit are complimentary.'
      ],
      [
        'Changing plans',
        'Use your private request link or reply to the email arranging the visit. On the day itself, call our office.'
      ]
    ],
    cta: banner('Get to know the office.', 'about', 'Meet the team')
  }
};
const privacy = `<section id="privacy" class="wrap section duo questions"><div class="stack"><small>Your information</small><h2>Privacy and enquiries</h2></div>
<div class="stack"><p>We use the information you send to answer your enquiry and arrange visits. Leave out financial documents, entry codes and personal identification numbers.</p><p id="privacy-mode">Email drafts stay on your device until you choose to share them. If you send an email, your email service and our office receive a copy.</p>
<p>Saved homes stay in this browser when storage is available. Offline or with storage blocked, listing IDs travel in page links. Use Clear saved homes on your shortlist to remove them.</p>
<p>Contact <a href="mailto:${office.email}">${office.email}</a> to correct your details or ask us to remove an enquiry.</p></div></section>`;
function formPage(kind, c) {
  const visit = kind !== 'contact';
  return page(
    c.title,
    `${header(c.label, c.title, c.intro)}
 <div class="wrap enquiry-layout"><form id="enquiry" method="dialog" data-kind="${kind}" data-manage="@/request" class="stack">
 ${c.fields}${visit ? schedule : ''}${details}
 <label class="field">${c.prompt}<textarea class="form-control" name="message" maxlength="800" rows="4" ${visit ? '' : 'required'}></textarea></label>
 <p class="hint" id="process">Review your details, then send the draft using your email app.</p>
 <p id="invalid" role="alert"></p><button type="submit" class="action">Review ${visit ? 'request' : 'enquiry'} ${icon('next')}</button>
 <p class="hint">Please leave out private documents and entry codes. <a href="@/contact#privacy">How we use your details</a></p>
 <noscript>Use the office phone or email to get in touch.</noscript></form>${review}
 <aside class="mist visit-info">${photo(c.image, c.alt, true)}<div class="stack panel"><div class="stack" id="visit-home" hidden><small></small><h3></h3><a class="textlink" href="@/homes">View property ${icon('up')}</a></div><h3>We’ll reply ${office.response}.</h3>${contact}</div></aside></div>
 <div class="mist"><section class="wrap section stack"><h2>${visit ? 'What happens next' : 'How we can help'}</h2>${steps(c.next)}</section></div>
 ${visit ? questions(c.faq, kind === 'viewing' ? 'About your visit' : 'Planning to sell?') : privacy}${c.cta}`,
    c.intro
  );
}
const manage = page(
  'Manage a request',
  `${header('Hearth / Appointments', 'Manage a request', 'For a request made directly on this site, open the private link you saved after sending it. If you used email, reply to the original conversation.')}
<div class="wrap duo management"><div class="panel mist stack">
<div id="missing" class="stack"><h2>Need your link?</h2><p>Check the request file you downloaded. If you can’t find it, call us with your reference or email the office from the address you used.</p>${link('contact', 'Contact the team')}</div>
<div id="receipt" class="stack" hidden><small id="reference"></small><h2 id="status"></h2><p id="booked"></p><p id="outcome"></p>
<button id="save-link" class="action">${icon('down')} Save private link</button><p class="hint">Keep this link private. Anyone with it can see the status and make changes to an open request.</p>
<div class="cluster"><button id="refresh" class="textlink">Check status</button><button id="change" class="under">Change time</button><button id="withdraw" class="under">Cancel request</button></div>
<form id="move" method="dialog" hidden class="stack">${schedule}<button class="action" type="submit">Request new time</button><p class="hint">The old time will be released once we receive your new request. We’ll confirm the new time separately.</p></form>
<dialog id="cancel-window" aria-label="Cancel request">${close('cancellation')}<div class="stack"><h2>Cancel your request?</h2><p>This will close your enquiry and release any time held for you.</p><div class="cluster"><button data-close class="action">Keep request</button><button id="cancel" class="under">Yes, cancel</button></div></div></dialog>
</div><p id="manage-error" role="alert"></p></div>${contact}</div>
<div class="mist">${questions(buyerQuestions.slice(2, 5), 'Already made plans?')}</div>`
);
export const requestPages = {
  request: manage,
  ...Object.fromEntries(Object.entries(configs).map(([kind, config]) => [kind, formPage(kind, config)]))
};
