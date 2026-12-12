import { link, page, icon } from '../shared/site.mjs';
import { library, programme, cash, slot } from './library.mjs';
import {
  title,
  heading,
  scene,
  band,
  steps,
  faq,
  borrowing,
  form,
  selectField,
  requestDate,
  progress,
  contact,
  close,
  feature,
  mail,
  telephone
} from './sections.mjs';

const volunteer = page(
  'Volunteer',
  `<section class="wrap section duo journey"><div class="stack"><small>Join the team</small><h1>Two hours to spare?</h1><p class="copy">Start with a shift alongside a regular volunteer. We’ll show you around and pair you with someone from the team.</p>
${scene('team', true)}<h3>Start with one visit.</h3><p>Our introductions are for adults. You can try a shift before choosing a regular slot. Tell us if you’d like a seated role, a quieter task or someone to meet you at the door.</p><a href="#roles" class="textlink">Compare roles ${icon('down')}</a></div>
${form(
  'volunteer',
  'Try a shift',
  selectField(
    'Choose a shift',
    'shift',
    programme.map((p) => p.shift)
  ) +
    `<div id="when" role="status">${programme.map((p) => `<span>${slot(p)} · ${p.where}<br>With ${p.host} · ${p.role}</span>`).join('')}</div>` +
    requestDate +
    selectField('How often?', 'availability'),
  'What would help you join in? (optional)',
  'Choose a first date. We’ll confirm the details before you come. Your availability helps us plan future shifts.'
)}</section>
<div class="tint"><section class="wrap section" id="roles">${heading('Where you can help', 'events', 'See all sessions')}<div class="roles">${programme.map((p) => `<div><div><small>${slot(p)}</small><h3>${p.shift}</h3></div><p>${p.role}</p><button class="textlink" data-role="${p.id}">Choose role ${icon('up')}</button></div>`).join('')}</div></section></div>
<section class="wrap section stack"><h2>From enquiry to first shift</h2>${steps([
    ['A short chat', 'The coordinator checks your preferred day and replies with a host’s name and the meeting point.'],
    [
      'Work alongside us',
      'Meet your host, tour the room and try one task together. Your host stays with you during the shift.'
    ],
    [
      'Decide what suits',
      'At the end, tell us what worked. Try a different role, join the rota or leave it as a one-off.'
    ]
  ])}</section>
<div class="sky">${faq('Helping out', [
    [
      'Do I need experience?',
      'We show you the task and provide materials. Some roles need an extra introduction, including riding the book bike. You can help at the stall without riding.'
    ],
    ['What if I can only come once?', 'Choose “Just once” and a date. We plan each introduction as a complete shift.'],
    [
      'Can I change my first shift?',
      'Cancel using your direct request link and request another date, or reply to our email. Call the desk for a change on the day.'
    ],
    [
      'Can my group help together?',
      'Contact us with the size of your group and your preferred dates. We’ll check what can be shared without crowding the room.'
    ]
  ])}</div>
${band('See who you’ll work with.', 'Meet the people who look after the room.', 'about', 'Meet the team')}`,
  'Choose a first volunteer shift in Leeds, meet your host and help with books, family sessions, printmaking or the market round.'
);
const pledge = page(
  'Pledge support',
  `<section class="wrap section duo journey"><div class="stack"><small>Reading room fund</small><h1>Back the library.</h1>${progress}
<p>Keeping the room open starts with the rent and a warm, well-lit place to read. We record money received here separately from offers of support.</p>
${scene('window', true)}<a href="#budget" class="textlink">Explore the yearly budget ${icon('down')}</a></div>
${form(
  'pledge',
  'Your pledge',
  `<div class="filters amounts">${[5, 10, 20, 50].map((n) => `<button type="button" data-sum="${n}" aria-pressed="${n === 20}">£${n}</button>`).join('')}</div>
<label class="field">Amount (£)<input class="form-control" name="amount" type="number" min="1" max="10000" step="1" value="20" required></label>${selectField('Frequency', 'frequency')}<output id="impact" aria-live="polite"></output>
<p class="hint">Based on ${cash(library.paperback)} per paperback. This gives an idea of scale. Funds go towards the annual budget below.</p>`,
  'A message for the team (optional)',
  'Tell us what you’d like to contribute. No money is taken and no recurring payment is set up. We’ll contact you about next steps.'
)}</section>
<section class="tint"><div class="wrap section duo journey" id="budget"><div class="stack"><small>Annual appeal / Orchard Yard</small><h2>How we plan to spend ${cash(library.goal)}.</h2><p>Our volunteers agree the budget at an open meeting. Room costs come first, followed by the book orders and supplies that support each session.</p><p>Each story on the noticeboard includes a record of what that group spent.</p>${link('news', 'Read the project reports', 'textlink')}</div>
<dl class="ledger">${library.budget.map(([n, v]) => `<div><dt>${n}</dt><dd>${cash(v)}</dd></div>`).join('')}<div><dt>Annual goal</dt><dd>${cash(library.goal)}</dd></div></dl></div></section>
${feature('box', 'Give in kind', 'Make space on your shelf.', '<p>Large-print books, picture books and local history are at the top of our list. Check the guidelines and tell us what you have before bringing a box.</p>', link('donate', 'Offer books') + link('volunteer', 'Give time', 'textlink'))}
<div class="sky">${faq('Making a pledge', [
    [
      'When will I be charged?',
      'There is no checkout here. A pledge starts a conversation with the team. We never ask for your bank details in the form.'
    ],
    [
      'What does monthly mean?',
      'The estimate multiplies your amount by twelve. We’ll contact you to discuss how you’d like to give. Nothing starts automatically.'
    ],
    [
      'Can I change my mind?',
      'Of course. Cancel your open request using your private link or reply to the team. If you’ve already made separate payment arrangements, contact us directly.'
    ],
    [
      'When does the total change?',
      'The coordinator updates the total after checking contributions received. New pledges do not increase the amount shown.'
    ]
  ])}</div>`,
  'See the library’s annual budget, estimate the impact of a pledge and discuss an offer of support with the team.'
);
const donate = page(
  'Give books',
  `<section class="wrap section duo journey"><div class="stack"><small>Give in kind</small><h1>Pass a book on.</h1><p class="copy">Tell us what’s on your shelf before carrying it to the yard. We’ll check what we need and make room for it.</p>${scene('box', true)}
<p>Please wait for a reply with an agreed drop-off time. We can’t collect boxes or take deliveries outside opening hours.</p></div>
${form('donate', 'Offer your books', selectField('How many?', 'quantity'), 'What titles, formats and condition?', 'A short description will help us check for duplicates. Include a good day for you to visit.')}</section>
<section class="tint"><div class="wrap section stack"><h2>Check before you pack</h2>${steps([
    [
      'Especially welcome',
      'Clean, complete picture books, recent fiction in large print and books about Leeds and nearby towns.'
    ],
    [
      'Ask us first',
      'Collections of poetry, books in other languages and boxes of a single title. We may have a partner who can use them.'
    ],
    [
      'Please keep back',
      'Books with damp, loose pages or missing sections. We can’t use old textbooks, magazines or outdated travel guides.'
    ]
  ])}</div></section>
${feature('exchange', 'After drop-off', 'Finding the right shelf.', '<p>Volunteers check each book, record it and choose a place in the reading room or on the bike. Spare copies sometimes go to a neighbourhood swap. Please let us know about any inscriptions before handing a book over.</p>', link('news/exchange', 'Read about the last swap', 'textlink'))}
${band('Room for one more pair of hands.', 'Help us sort and prepare books for the next reader.', 'volunteer', 'Choose a shift')}`
);
const join = page(
  'Join the library',
  `<section class="wrap section duo journey"><div class="stack"><small>Free membership</small><h1>A card of your own.</h1><p class="copy">Borrow up to three books for three weeks. Choose from the reading room or the Saturday book bike and bring them back to either.</p>${scene('desk', true)}<p>Prefer to join in person? Come to the front desk during opening hours. A volunteer will fill in a card with you.</p>${link('projects', 'Opening hours', 'textlink')}</div>
${form('join', 'Request a library card', '', 'Anything we can prepare for you? (optional)', 'Apply for yourself or as the adult in your household. We’ll arrange card collection by email. Ask at the desk about adding young readers.')}</section>
<div class="tint"><section class="wrap section stack"><h2>Your first loan</h2>${steps([
    [
      'Collect your card',
      'Wait for our reply and tell us your name at the desk. We’ll finish your membership in person.'
    ],
    [
      'Choose your books',
      'Take a look at the display by the door, or show us your saved reading list. Ask if you need a different format.'
    ],
    [
      'Check the date',
      'We’ll stamp the due date in each book. Ask for extra time before it’s due if you’d like to keep reading.'
    ]
  ])}</section></div>
${faq('About borrowing', borrowing)}${band('What will you read first?', 'Save a list to bring to the library.', 'books', 'Browse the shelves')}`
);

const office = page(
  'Contact us',
  `<section class="wrap section duo journey"><div class="stack"><small>${library.address}</small><h1>Ask the desk.</h1><p class="copy">Looking for a book, checking a return date or planning your first visit? Write to the volunteers who look after the room.</p>${contact}
<p>For help with a scheduled visit today, please phone us. For a renewal, give us the book title and wait for a new return date.</p>${link('projects', 'Directions and access', 'textlink')}</div>
${form('contact', 'Write to us', selectField('How can we help?', 'topic'), 'Your message')}</section>
<div class="tint"><section class="wrap section stack"><h2>Go straight to the team</h2>${steps([
    [
      'Borrowing',
      '<a href="@/join">Request a free card</a> or <a href="@/books">find a book</a> to collect. We check holds each morning we open.'
    ],
    [
      'Giving',
      '<a href="@/donate">Tell us about a box of books</a> or <a href="@/pledge">start a conversation about a pledge</a>.'
    ],
    [
      'Taking part',
      '<a href="@/events">See dates for groups</a> or <a href="@/volunteer">choose an introduction</a> to a volunteer role.'
    ]
  ])}</section></div>
<section class="wrap section duo journey" id="privacy"><div class="stack"><small>Privacy</small><h2>Your information</h2></div><div class="stack"><p>We use your name, email and message to respond to your request, arrange a visit or prepare a membership. Please use an adult’s contact details for a family.</p>
<p id="privacy-mode">The form prepares a draft on your device. Sending it through your email app shares it with your email provider and our team. Keep your sent message if you need to change plans.</p>
<p>Saved reading lists use this browser’s storage. Offline, or when storage is unavailable, internal page links can include the saved book keys. Clear the list from <a href="@/shelf">My reading list</a> before sharing a device.</p>
<p>Contact ${mail} to ask about a record, correct a detail or request removal. We’ll check that the request is yours before changing it.</p></div></section>`
);
const request = page(
  'Manage a request',
  `${title('Your library desk', 'Manage a request', 'For requests made directly on this website, use the private link you saved when you sent the form. For requests made by email, reply to the original message.')}
<section class="wrap duo journey management"><div class="panel sky stack">
<div id="missing" class="stack"><h2>Looking for a request?</h2><p>Check your downloads for a file named common-room-request. Open the link inside. If you’ve lost it, send us the reference number from the email address you used.</p>${link('contact', 'Ask the desk')}</div>
<div class="stack" id="receipt" hidden>
<small id="reference"></small><h2 id="status" role="status"></h2><b id="booking"></b><p id="outcome"></p>
<button class="action" id="save-link">${icon('down')} Save private link</button>
<p class="hint">Anyone with the link can see the status and cancel an eligible request. Keep it private.</p>
<div class="cluster"><button id="refresh" class="textlink">Check status</button><button id="withdraw" class="under">Cancel request</button></div>
<dialog id="cancel-window" aria-label="Cancel request">${close}<div class="stack"><h2>Cancel this request?</h2><p>This releases any book or place held for you. You’ll need to make a new request if you change your mind.</p><div class="cluster"><button data-close class="action">Keep request</button><button class="under" id="cancel">Yes, cancel</button></div></div></dialog></div>
<p role="alert" id="manage-error"></p></div>${contact}</section>
<div class="tint">${faq('Changing plans', [
    [
      'Can I pick another date?',
      'Cancel the open request, then pick a new date on the session page. Phone the desk if the session is today.'
    ],
    [
      'How do I extend a loan?',
      '<a href="@/contact?topic=Renew%20a%20loan">Request a renewal</a> and include the title. A loan stays open until we record the return.'
    ],
    [
      'Will cancellation delete my information?',
      'Cancelling releases the place or book. Contact us if you would also like your record removed.'
    ]
  ])}</div>`
);
export const supportPages = { join, volunteer, pledge, donate, contact: office, request };
