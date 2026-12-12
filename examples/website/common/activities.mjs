import { page, link, icon } from '../shared/site.mjs';
import { library, programme, slot, hour } from './library.mjs';
import {
  band,
  title,
  heading,
  steps,
  feature,
  form,
  faq,
  visiting,
  eventFaq,
  events,
  programLink,
  requestDate,
  scene,
  hours,
  telephone
} from './sections.mjs';
import { recommendation } from './books.mjs';
const projects = page(
  'Visit us',
  `<section class="wrap section duo feature"><div class="stack"><small>${library.address}</small><h1>Drop in.</h1><p class="copy">Stay for a page or the whole afternoon. There’s no entry fee, no need to book a table and no obligation to borrow.</p>
<b data-open>Tuesday to Saturday</b><div class="cluster"><a href="#hours" class="action">Check the hours ${icon('down')}</a>${link('join', 'Join free', 'textlink')}</div></div>${scene('yard', true)}</section>
<section class="wrap duo journey" id="hours">${hours}<div class="stack"><small>Getting here</small><h2>Follow the green doors.</h2><p>${library.address}. From the fruit stalls on Market Square, turn into the brick passage beside the bakery. Cross the yard to the wide green doors on the corner.</p>
<h3>Arriving on foot or by bike</h3><p>The paved route from the square is level. You’ll find cycle stands to the left of the entrance. The yard is pedestrian only, so arrange drop-offs at the market entrance.</p><h3>At the door</h3><p>Ask a volunteer for a tour or head straight to the shelves. Call ${telephone} if you need a hand coming in.</p><button class="textlink" id="visit-notes">${icon('down')} Save visitor information</button></div></section>
${feature('window', 'Inside the room', 'A seat for every reader.', '<p>The main room, shelves and accessible toilet are all on one level. There’s a quiet chair by the window, upright chairs with arms and table space for a wheelchair. Our front table can get lively after school.</p><p>Ask at the desk for a reading lamp, a magnifier or help finding a large-print edition. We can put a selection within reach before you arrive.</p>', link('contact?topic=Access%20and%20visits', 'Plan an accessible visit', 'textlink'), 'tint')}
<section class="wrap section activities">${heading('A week at Common Room', 'events', 'Dates and places')}
${programme.map((p) => `<section class="activity duo">${scene(p.id)}<div class="stack"><small>${slot(p)}</small><h2>${p.tag}</h2><p>${p.sum}</p><b>${icon('pin')} ${p.where}</b><div class="cluster">${link('events/' + p.id, p.capacity ? 'Choose a date' : 'Find the bike')}${link('news/' + p.id, 'Read the report', 'textlink')}</div></div></section>`).join('')}</section>
<div class="sky">${faq('Your first visit', visiting)}</div>${band('Have a book in mind?', 'Check the shelf before you set out.', 'books', 'Browse books')}`,
  'Plan a visit to Common Room in Leeds. Check opening hours, step-free access, where to find us and what’s on during the week.'
);
const filters = [
  ['', 'All groups'],
  ['Adults', 'Adults'],
  ['Families', 'Families'],
  ['All ages', 'All ages']
];
const calendar = page(
  'What’s on',
  `${title('Free events in Leeds', 'What’s on', 'Find a weekly group, try a workshop or catch the book bike. Pick a session for dates, access details and a calendar reminder.')}
<section class="wrap diary"><div class="split"><div class="filters" id="audience">${filters.map(([v, t]) => `<button data-group="${v}" aria-pressed="${!v}">${t}</button>`).join('')}</div><b role="status" id="session-count"></b></div>${events}<p class="hint">All times are local to Leeds. We take requests up to ${library.horizon} days ahead. Contact the desk for same-day availability.</p></section>
${feature('stories', 'Wednesday mornings', 'For small listeners.', '<p>Listen together, move around or settle into a quiet corner with your own story. Adults stay for the hour. There’s space for pushchairs by the entrance.</p>', link('events/stories', 'Plan a family visit'), 'tint')}
<section class="wrap section stack"><h2>Before you come</h2>${steps([
    [
      'Choose your date',
      'Check the group size, time and meeting point. Include everyone in your party when you request places.'
    ],
    [
      'Look for confirmation',
      'We’ll let you know when your places are confirmed. Tell us if you can’t make it so somebody else can join.'
    ],
    ['Say hello', 'Mention the name you booked with at the desk. All of the materials are here for you.']
  ])}</section>
<div class="sky">${faq('Joining a session', eventFaq)}</div>${band('Have an idea for a group?', 'We’d like to hear what you’d run and who it’s for.', 'contact?topic=Community%20partnerships', 'Tell us about it')}`,
  'Book a free weekly reading group, family story hour or print workshop and see where the library bike is heading.'
);
function detail(p) {
  const choice = `<input type="hidden" name="event" value="${p.id}">${requestDate}
 <label class="field">Places, including you<select class="form-select" name="places" required>${[1, 2, 3, 4]
   .filter((n) => n <= p.capacity)
   .map((n) => `<option>${n}</option>`)
   .join('')}</select></label>`;
  const dates = `<section class="tint"><div class="wrap section stack"><small>In the diary</small><h2>Next dates</h2><p>Times are local to Leeds. Save a reminder for your chosen date. ${p.capacity ? 'Request your place separately below.' : 'Just come along to the square.'}</p><div class="dates" data-dates="${p.id}"></div></div></section>`;
  const join = p.capacity
    ? form(
        'event',
        'Request a place',
        choice,
        'Any access or seating requests? (optional)',
        `${p.tag} · ${p.capacity} places per session. ${p.id === 'stories' ? 'Include children in your total.' : ''} We’ll confirm your booking separately.`
      )
    : `<div class="panel sky stack"><small>Drop in / Free</small><h2>Find the bike.</h2><p>Fruit stall from ${hour(p.start)}, south gate from 11 am. Look for the wooden box of books. In heavy rain come to the reading room instead.</p>${link('projects', 'Find Orchard Yard')}${link('contact?topic=Suggest%20a%20book', 'Ask for a book', 'textlink')}</div>`;
  return page(
    p.tag,
    `<section class="wrap event-lead"><div class="split">${link('events', 'All events', 'textlink', 'back')}<small>${p.audience} / Free</small></div>
 <div class="duo feature"><div class="stack"><small>${slot(p)} · ${p.where}</small><h1>${p.tag}</h1><p class="copy">${p.sum}</p>
 <b>Hosted by ${p.host} · ${p.capacity ? library.address : p.where}</b><a href="${p.capacity ? '#apply' : '#plan'}" class="action">${p.capacity ? 'Request a place' : 'See the stops'} ${icon('down')}</a></div>${scene(p.id, true)}</div></section>
 ${dates}<section class="wrap section duo journey" id="plan"><div class="stack"><small>With ${p.host}</small><h2>What to expect</h2><p>${p.welcome}</p>
 <dl class="timeline">${p.plan.map(([t, n]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl>
 <h3>Before you set out</h3><p>${p.bring}</p>${link('news/' + p.id, 'Read the group’s latest story', 'textlink')}</div>${join}</section>
 <div class="sky">${recommendation(p.book)}</div>${faq('Joining in', eventFaq)}
 ${band('Help at the next session.', p.role, programLink(p), 'Volunteer with ' + p.host)}`,
    p.sum
  );
}
export const activities = {
  projects,
  events: calendar,
  ...Object.fromEntries(programme.map((p) => ['events/' + p.id, detail(p)]))
};
