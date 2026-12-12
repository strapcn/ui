import { icon, link, photo } from '../shared/site.mjs';
import { courses, seats, dateLabel, timeLabel, meetings, groupId, schoolEmail } from './catalogue.mjs';

export const files = { type: 'poster', layout: 'grid', colour: 'covers' };
export const download = (c) =>
  `<a class="textlink" download href="@root/files/${files[c.slug]}.svg">${c.resource} SVG ${icon('down')}</a>`;
export const back = (url, label) => link(url, label, 'textlink', 'back');
export const join = (course, start) =>
  'join?course=' + encodeURIComponent(course.name) + (start ? '&amp;group=' + groupId(course, start) : '');
export const title = (kicker, heading, url, label) =>
  `<div class="split section-title"><div><small>${kicker}</small><h2>${heading}</h2></div>${url ? link(url, label, 'textlink') : ''}</div>`;
export const teaser = (kicker, heading, text) =>
  `<header class="opening wrap stack"><small>${kicker}</small><h1>${heading}</h1><p class="copy">${text}</p></header>`;
export const poster = `<div class="poster" aria-hidden="true"><b>Aa</b><b></b><b>✳</b><b></b><b></b><b>R</b></div>`;
export const free = (c, style = 'textlink') => link('lesson/' + c.slug, 'Try a free lesson', style, 'play');
const support = schoolEmail ? `<a href="mailto:${schoolEmail}">Contact the school</a>` : '';
export const cards = (items, full = false) =>
  `<div class="course-grid">${items
    .map(
      (c) => `
<a class="course-card" data-level="${c.level}" href="@/courses/${c.slug}">
 <div class="card-art">${photo(c.slug, c.alt, full)}<small class="swatch ${c.slug}">${c.topic}</small></div>
 <div class="caption">
 <small>${c.level} · ${c.weeks.length} weeks</small>
 <h3>${c.name} ${icon('up')}</h3><p>${full ? c.brief : c.project + ' with ' + c.tutor + '.'}</p>
 <div class="price"><span data-next="${c.starts.join(',')}">From ${dateLabel(c.starts[0])}</span><strong>£${c.fee}</strong></div>
 </div></a>`
    )
    .join('')}</div>`;

export const timetable = (items = courses) => `<section class="wrap section timetable" id="dates">
 ${title('Live online / UK time', 'Upcoming classes')}
 <p class="copy">Each group meets at the same time every week. Choose a start date to see every meeting in your time zone.</p>
 <div class="schedule">
 ${items
   .flatMap((c) => c.starts.map((start) => ({ c, start })))
   .sort((a, b) => a.start.localeCompare(b.start))
   .map(
     ({ c, start }) => `<a class="session" href="@/${join(c, start)}" data-start="${start}" data-level="${c.level}">
  <time datetime="${start}"><b>${dateLabel(start)}</b><span>${timeLabel(start)}</span></time>
  <div><h3>${c.name}</h3><span>${c.tutor} · ${c.level}</span></div>
  <div><b>${c.weeks.length} weeks</b><span>Until ${dateLabel(meetings(c, start).at(-1))}</span></div>
  <strong>£${c.fee}</strong><span class="textlink">Choose ${icon('up')}</span>
 </a>`
   )
   .join('')}
 </div>
 <p hidden class="no-dates">There are no open groups for this selection. ${link('lesson', 'Take a free lesson', 'textlink')}</p>
 ${items.length > 1 ? '<button class="textlink" type="button" data-more hidden>Show later dates</button>' : ''}
</section>`;

export const teachers = (
  extended = false
) => `<section class="wrap section" id="tutors">${title('Your teaching team', 'Meet the tutors', extended ? 'courses' : 'school', extended ? 'Choose a class' : 'About the school')}
 <div class="people">${courses
   .map(
     (c) => `<article id="${c.portrait}">
 ${photo(c.portrait, c.tutor)}<h3>${c.tutor}</h3><small>${c.role}</small>
 ${extended ? `<p>${c.bio}</p>` : ''}${link('courses/' + c.slug, c.name, 'textlink', 'up')}
 </article>`
   )
   .join('')}</div></section>`;
export const method = `<section class="ink-band"><div class="wrap section duo feature">
 <figure class="print-photo">${photo('table', 'Laying out colourful screen prints and paper proofs on a worktable')}<figcaption>Studio practice / Colour studies</figcaption></figure>
 <div><small>Inside a class</small><h2>From first draft to final print.</h2>
 <ol class="numbered"><li><h3>Meet your group</h3><p>Join up to ${seats - 1} other makers online. Your tutor shares a brief, works through a technique and shows you the first rough attempts.</p></li>
 <li><h3>Make two versions</h3><p>Try the brief at your own desk. Change one thing between drafts so you can see exactly what worked.</p></li>
 <li><h3>Bring it back for critique</h3><p>Compare your proofs in class and get specific written feedback on your final piece.</p></li>
 </ol></div></div></section>`;
export const questions = [
  [
    'Do I need design experience?',
    'Type in practice and Working in colour start from the basics. The editorial grid assumes you’ve already placed text and pictures on a page. You can try the free lessons before choosing.'
  ],
  [
    'What equipment will I need?',
    'Bring a device with a browser and sound for the live class, plus paper, a marker and the materials listed in your course. A printer is optional. The editable files open in SVG editors such as Inkscape.'
  ],
  [
    'How much time should I set aside?',
    'Each week includes one live hour and about 90 minutes of independent work. Leave a little more time in the final week if you want to print and bind your project.'
  ],
  [
    'What if I miss a session?',
    'Every class has a written brief and a self-paced exercise. Use those to catch up, then bring your draft to the next group critique. Live discussions are not recorded.'
  ],
  [
    'What does the fee cover?',
    'The listed price covers every meeting in the group, downloadable working files and written feedback on the final project. You supply your own paper, tools and printing.'
  ],
  [
    'How do I secure a place?',
    'Choose a group and review the dates before submitting a request. The school checks availability and contacts you by email with the next steps. There is no charge when you request a place.'
  ],
  [
    'Can I change my group?',
    'Before confirming your place, reply to the school with your preferred start date. Transfers depend on space in the other group. Ask about changes and cancellation terms before accepting your place.'
  ],
  [
    'Can I participate without speaking on camera?',
    'Yes. You can share work as photographs or a PDF and contribute questions in the chat. Add a note about your preferred way of participating when you request a place.'
  ]
];
export const faq = (
  ids = [0, 1, 2, 3, 4, 5]
) => `<section class="wrap section faq" id="questions"><div><small>Practical details</small><h2>Questions?</h2>${ids.length < questions.length ? link('school#questions', 'All questions', 'textlink') : ''}</div>
 <div>${ids.map((id) => `<details><summary>${questions[id][0]}</summary><p>${questions[id][1]}</p></details>`).join('')}</div></section>`;
export const closing = (heading = 'What will you make?', dest = 'courses', label = 'Find a class') =>
  `<section class="yellow closing"><div class="wrap split"><h2>${heading}</h2>${link(dest, label)}</div></section>`;
export const footer = `<div class="directory">
 <div><small>Classes</small>${courses.map((c) => link('courses/' + c.slug, c.name, '', '')).join('')}</div>
 <div><small>Free lessons</small>${courses.map((c) => link('lesson/' + c.slug, c.lesson, '', '')).join('')}</div>
 <div><small>Plan your course</small>${link('courses#dates', 'Class calendar', '', '')}${link('school#tutors', 'Meet the tutors', '', '')}${link('school#questions', 'Common questions', '', '')}${support}</div>
 <div><small>At your desk</small>${link('resources', 'Project files', '', '')}${link('workbook', 'Print an exercise', '', '')}${link('school#data', 'Your information', '', '')}</div>
</div>`;
