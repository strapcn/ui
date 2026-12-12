import { link, icon, page } from '../shared/site.mjs';
import { courses, groupId, meetings, dateLabel, timeLabel, uk, schoolEmail } from './catalogue.mjs';
import { faq } from './sections.mjs';

const groups = courses.flatMap((c) =>
  c.starts.map((start) => {
    const dates = meetings(c, start);
    return {
      id: groupId(c, start),
      name: c.name,
      course: c.slug,
      fee: c.fee,
      tutor: c.tutor,
      dates: dates.map((d) => d.toISOString()),
      topics: c.weeks.map((w) => w[0]),
      option: uk(start, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      label: dateLabel(start) + ' – ' + dateLabel(dates.at(-1)) + ' · ' + timeLabel(start)
    };
  })
);
const data = `<script type="application/json" id="groups">${JSON.stringify(groups).replaceAll('<', '\\u003c')}</script>`;
const submit = (title, id) => `<button type="submit" class="action" id="${id}">${title} ${icon('next')}</button>`;
const fields = `<div class="pair">
 <label class="field">Full name<input class="form-control" name="name" required autocomplete="name" maxlength="90" pattern=".*\\S.*"></label>
 <label class="field">Email address<input class="form-control" name="email" type="email" required maxlength="180" autocomplete="email"></label></div>
 <label class="field">What would you like to make? (optional)<textarea class="form-control" name="note" rows="3" maxlength="600" placeholder="A project you have in mind or a question for your tutor"></textarea></label>`;
export const enrolment = {
  join: page(
    'Join a class',
    `<div class="wrap registration" data-api="@root/enrolments">
 ${data}
 <div class="split trail">${link('courses', 'Compare courses', 'textlink', 'back')}<small>Live online / Weekly meetings</small></div>
 <noscript>Turn on JavaScript to choose a group and prepare your application. The full timetable is on the courses page.</noscript>
 <div class="duo">
 <div><h1>Join a class.</h1>
 <p class="copy" id="intro">Choose your group. Review all the meeting dates and the fee before you request a place.</p>
 <form id="application" class="stack" method="dialog">
 <fieldset class="stack"><legend>01 / Course &amp; time</legend>
 <label class="field">Course<select name="course" class="form-select" required>${courses.map((c) => `<option>${c.name}</option>`).join('')}</select></label>
 <label class="field">Start date · UK time<select name="group" class="form-select" required></select></label>
 <p id="group-state" role="status"></p></fieldset>
 <fieldset class="stack" id="student"><legend>02 / Your details</legend>${fields}
 <p class="fine">We’ll use this information to manage your class request. ${link('school#data', 'How we handle your information', '', '')}</p>
 ${submit('Review request', 'review-request')}</fieldset>
 </form>
 <section class="stack" id="review" hidden><h2 tabindex="-1">Check your request</h2><dl class="receipt-list" id="details"></dl>
 <p id="delivery"></p><div class="cluster"><button id="confirm" type="button" class="action">Submit request</button>
 <button type="button" class="textlink" id="edit">Edit details ${icon('back')}</button></div></section>
 <div id="confirmation" class="stack" hidden><h2 tabindex="-1"></h2><p></p><a class="action" id="receipt" href="@/request">Manage request ${icon('next')}</a>
 <button type="button" class="textlink" id="save-link" hidden>Download private receipt ${icon('down')}</button>
 ${schoolEmail ? `<a class="action" hidden id="send-file" href="mailto:${schoolEmail}?subject=Class%20request">Email the school ${icon('up')}</a>` : ''}
 ${link('resources', 'Get your project files', 'textlink', 'down')}</div>
 <p role="alert" id="issue" hidden></p></div>
 <aside id="summary" aria-live="polite" class="stack">
 <small>Your course</small><h2 id="course-title"></h2><p id="course-meta"></p>
 <div><h3>Class calendar</h3><p class="fine" id="zone"></p></div><ol id="meetings"></ol>
 <button type="button" id="calendar" class="textlink">Download calendar (.ics) ${icon('down')}</button>
 <div class="total"><strong>Total fee</strong><b id="fee"></b></div>
 <p class="fine">Includes all meetings, the working files and written feedback. No payment is taken here. Your place is subject to confirmation by the school.</p></aside>
 </div></div>
 <div class="ruled">${faq([2, 4, 5, 6, 7])}</div>`,
    'Choose a group, check your local meeting times, download the class calendar and review your request for a place.'
  ),
  request: page(
    'Manage your class request',
    `<div class="narrow section stack" id="manage" data-api="@root/enrolments">${data}
 <small>Enrolment / Private receipt</small><h1>Your request.</h1>
 <p id="lookup" role="status">Use the private link you received after submitting a class request to see or change your details.</p>
 <section class="stack" id="record" hidden><dl id="details" class="receipt-list"></dl>
 <p>Keep this address private. Anyone with the link can view, update or withdraw this request.</p>
 <div class="cluster"><button type="button" class="action" id="revise">Edit contact details</button><button type="button" id="cancel" class="textlink">Withdraw request</button></div></section>
 <form class="stack" id="update" method="dialog" hidden>${fields}<div class="cluster">${submit('Save changes', 'save')}<button type="button" class="textlink" id="keep">Cancel</button></div></form>
 <dialog id="withdraw" aria-label="Withdraw request"><div class="stack"><h2>Withdraw?</h2><p>This removes your details and releases your request. You can apply again later.</p>
 <div class="cluster"><button type="button" class="action" id="remove">Yes, withdraw</button><button type="button" data-close class="textlink">Keep request</button></div></div></dialog>
 <p role="alert" id="issue" hidden></p>${link('courses', 'View classes', 'textlink')}</div>`,
    'Use your private receipt to check a class request, edit your contact details or withdraw.'
  )
};
