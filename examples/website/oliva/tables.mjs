import { link, page, icon } from '../shared/site.mjs';
import { venue, policies, cash } from './restaurant.mjs';
import { img, latest, mail, heading, questions, closingTable, timeTable, text } from './sections.mjs';

const room = venue.rooms.Private;
const size = room.min + '–' + room.max;
const options = (items) =>
  items
    .map(
      (item) =>
        `<option value="${text(item.name)}">${text(item.short || item.name)}${item.price ? ' · ' + cash(item.price) : ''}</option>`
    )
    .join('');
const choices = `<label class="field">Sharing menu<select name="feast" class="form-select">${options(venue.feasts)}</select></label>
 <label class="field">Drinks<select name="drinks" class="form-select">${options(venue.drinks)}</select></label>`;
const estimate = `<div class="estimate" aria-live="polite"><span id="calculation"></span><strong id="total"></strong></div>`;
const form = `<form id="reservation" method="dialog" class="stack">
 <div class="split"><h2>Your table</h2><span class="fine">Local time in ${venue.location}</span></div>
 <div class="pair"><label class="field">Room<select name="room" class="form-select">${Object.entries(venue.rooms)
   .map(([key, r]) => `<option value="${key}">${r.name} · ${r.min}–${r.max}</option>`)
   .join('')}</select></label>
 <label class="field">Guests<input name="guests" type="number" required step="1" value="2" min="1" max="${venue.rooms.Main.max}" class="form-control"></label></div>
 <fieldset class="stack" id="party" hidden disabled><legend class="sr">Garden room menu</legend>${choices}${estimate}<p class="fine" id="requirements"></p></fieldset>
 <div class="pair"><label class="field">Date<input type="date" name="date" required class="form-control" aria-describedby="date-note"></label>
 <label class="field">Arrival time<select class="form-select" name="time" required><option value="">Select a date first</option></select></label></div>
 <p id="date-note" class="fine" role="status"></p>
 <h2>Contact details</h2>
 <div class="pair"><label class="field">Full name<input name="name" required autocomplete="name" maxlength="90" pattern=".*\\S.*" class="form-control"></label>
 <label class="field">Email<input name="email" type="email" autocomplete="email" required maxlength="180" class="form-control"></label></div>
 <label class="field">Phone (optional)<input type="tel" name="phone" maxlength="36" autocomplete="tel" class="form-control"></label>
 <label class="field">Occasion, seating or dietary requests (optional)<textarea name="note" rows="4" maxlength="800" class="form-control" placeholder="Tell us about your visit"></textarea></label>
 <p class="fine">We’ll use these details to arrange your visit. Please mention any allergies and check ingredients with your server. ${link('visit#privacy', 'How we use your information', '', '')}</p>
 <button class="action" type="submit">Review request ${icon('next')}</button><p id="problem" role="alert"></p>
 <dialog id="review" aria-labelledby="review-title"><button type="button" class="tool" data-close aria-label="Close review">${icon('close')}</button>
 <h2 id="review-title">Review your request</h2><p id="review-terms"></p>
 <textarea readonly rows="10" aria-label="Request details" class="form-control"></textarea>
 <div class="cluster"><button hidden class="action" type="button" id="submit-booking">Send request</button><a class="action" data-mail>Open email app ${icon('up')}</a></div>
 <div class="cluster"><button type="button" id="copy-request" class="textlink">Copy</button><button type="button" id="download-request" class="textlink">Save a copy</button><button type="button" id="edit" class="textlink">Edit details</button></div>
 <p id="submit-status" role="status"></p></dialog>
 <noscript>Please email ${mail} with the date, time and number of guests.</noscript>
 </form>`;
const receipt = `<section id="receipt" class="stack" hidden tabindex="-1"><small>Your visit</small>
 <h2 id="receipt-title">Checking your request…</h2><p id="receipt-description" role="status"></p>
 <div id="receipt-info" hidden class="stack">
 <dl id="receipt-details" class="hours"></dl><p>Keep this private link to check your table or cancel. Anyone with it can manage this request.</p>
 <div class="cluster"><button id="copy-link" type="button" class="action">Copy private link</button><button type="button" id="save-link" class="textlink">Download receipt ${icon('down')}</button></div>
 <div class="cluster"><button type="button" class="textlink" id="refresh">Check status</button><button type="button" class="textlink" id="cancel">Cancel request</button></div>
 </div>${link('reserve', 'Make another request', 'textlink')}
 <dialog id="cancel-dialog" aria-labelledby="cancel-title"><div class="stack"><h2 id="cancel-title">Cancel this visit?</h2><p>This releases the table if it has been confirmed. You’ll need a new request to book again.</p>
 <div class="cluster"><button class="action" data-close>Keep my visit</button><button id="confirm-cancel" class="textlink">Yes, cancel</button></div></div></dialog></section>`;
export const tables = {
  dining: page(
    'Private dining',
    `<section class="wrap section duo spread intro private">${img('garden', true)}<div class="stack"><small>Private dining · ${size} guests</small>
 <h1>The garden <em>room.</em></h1><p class="copy">A long table looking onto the courtyard. Open shutters and a family lunch, or candles and a supper that lasts until closing.</p>
 <p>Gather for a birthday, a small wedding or a team lunch. The room is yours for the service, with one menu for the whole party and a host to look after you.</p>
 <div class="cluster">${link('dining#planner', 'Plan your gathering', 'action', 'down')}${link('dining#feasts', 'See the menus', 'textlink')}</div></div></section>
 <div class="paper" id="feasts"><section class="wrap section">
 ${heading('For sharing', 'A menu for everyone', 'Choose one menu for the table. Room hire is included. Let us know about individual dietary needs when you enquire.')}
 <div class="trio feasts">${venue.feasts
   .map(
     (
       f,
       i
     ) => `<article class="stack"><small>${f.service || 'Lunch & dinner'} · ${cash(f.price)} per guest</small><h3>${f.name}</h3><p>${f.story}</p>
 <ol>${f.courses.map((c) => `<li>${c}</li>`).join('')}</ol><a class="textlink" data-feast="${i}" href="#planner">Choose this menu ${icon('next')}</a></article>`
   )
   .join('')}</div>
 </section></div>
 <section class="wrap section duo spread" id="planner"><div class="stack">${heading('Private dining estimate', 'What will it cost?', 'Start with your guest count and choose a sharing menu. Add welcome drinks now or choose from the bar when you arrive.')}
 <p>We include the room and the food you select. Anything else ordered on the day is extra. We’ll agree the final menu and cost with you before confirming.</p>${link('drinks', 'Explore the drinks list', 'textlink')}</div>
 <div class="quote stack"><label class="field">Guests<select class="form-select" name="guests">${Array.from({ length: room.max - room.min + 1 }, (_, i) => `<option>${room.min + i}</option>`).join('')}</select></label>${choices}${estimate}
 <p id="requirements" class="fine"></p><a class="action" id="enquire" href="@/reserve?room=Private">Enquire about the room ${icon('next')}</a></div></section>
 <div class="olive"><section class="wrap spread section duo">${img('room')}<div class="stack">${heading('Hosting with us', 'Before everyone arrives')}
 <ol class="hosting"><li>Send your date and a first guest count at least ${room.lead} days ahead. We’ll check the room and reply by email.</li><li>Talk through dietary needs, the table layout, flowers or a cake. We’ll agree a menu and any extras in writing.</li><li>Check your final numbers with us before the day. Arrive a little early if you’d like to set out place cards.</li></ol></div></section></div>
 ${questions('Planning a gathering', [['When can we use the room?', 'Choose ' + venue.services.map((s) => s.name.toLowerCase() + ' from ' + s.open + ' to ' + s.end).join(' or ') + '. The garden lunch and celebration supper are limited to their named service.'], policies[1], policies[4], policies[3]])}${closingTable()}`,
    'Plan an exclusive lunch or dinner in the garden room. Compare three sharing menus, estimate food and drinks, and send a group enquiry.'
  ),
  reserve: page(
    'Reservations',
    `<section class="wrap section booking"><div class="stack booking-intro"><small>Reservations · ${venue.location}</small><h1>Join us at <em>the table.</em></h1>
 <p class="copy">Choose a day, a room and an arrival time. We’ll check your request and confirm your table separately.</p>
 <div class="stack visit-notes"><p>${latest}</p>${timeTable()}<p>${venue.address}<br>${mail}</p>
 <p>Booking up to ${venue.window} days ahead. For ${size} guests, allow at least ${room.lead} days and choose a menu for your party.</p>
 ${link('dining', 'Plan private dining', 'textlink')}</div></div>
 <div>${form}${receipt}</div></section>
 <div class="paper" id="policies">${questions('Booking questions', policies.slice(0, 4))}</div>
 <section class="wrap duo spread section">${img('entrance')}<div class="stack">${heading('Before you leave home', 'Look for the olive tree.', 'Our door is just under the green awning. Check the week’s opening times, plan your journey or let us know how we can help with access.')}${link('visit', 'Find us', 'textlink')}</div></section>`,
    'Request a table for lunch or dinner, plan a garden room celebration and review timing, dietary requests and booking policies.'
  )
};
