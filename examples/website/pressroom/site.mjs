import { website, mark, page, link, icon, photo } from '../shared/site.mjs';
import { courses, seats } from './catalogue.mjs';
import { workbook } from './workbook.mjs';
import {
  back,
  cards,
  closing,
  download,
  faq,
  footer,
  free,
  join,
  method,
  poster,
  teachers,
  teaser,
  timetable,
  title
} from './sections.mjs';
import { learning, sheetCards } from './learning.mjs';
import { enrolment } from './enrolment.mjs';

const logo = mark('<path fill="currentColor" d="M3 4h16v16H3zm0 20h16v20H3zM23 4h10a12 12 0 0 1 0 24H23z"/>');
const facts = `<div class="facts"><div class="wrap">
 ${['Live online', 'Up to ' + seats + ' people', '3–4 weeks', 'Written feedback'].map((text, i) => `<span><b aria-hidden="true">${['✳', '◐', '▤', '✎'][i]}</b>${text}</span>`).join('')}
</div></div>`;
const pages = {
  '': page(
    'Pressroom',
    `<section class="yellow"><div class="wrap hero">
 <div class="stack"><small>Independent design school</small><h1>Learn by <br>making.</h1><p>Live online classes in type, layout and colour. Take a brief from blank page to finished print.</p>
 <div class="cluster">${link('courses', 'Find a class')}${link('lesson', 'Try a free lesson', 'textlink', 'play')}</div></div>${poster}</div></section>
 ${facts}
 <section class="wrap section">${title('Live courses', 'Pick your project.', 'courses', 'Compare classes')}${cards(courses)}</section>
 ${method}
 ${teachers()}
 <section class="pink-band"><div class="wrap section duo feature">
 <div class="stack"><small>Free lesson / 05 min</small><h2>Same ink, different colour?</h2>
 <p>Both dots are the same orange. Move the slider to change the paper on the left. Watch the edges of the two dots as the colours shift.</p>
 ${link('lesson/colour', 'Take the colour lesson')}${link('lesson', 'All free lessons', 'textlink')}</div>
 <div class="experiment"><div aria-hidden="true" class="sample colour" id="sample"><b></b><b></b></div>
 <label class="adjust" for="adjust">Paper hue <output for="adjust">18°</output></label><input id="adjust" type="range" min="0" max="360" value="18" data-prop="--hue" data-unit="deg"></div></div></section>
 <section class="wrap section">${title('Free printable exercises', 'From the workbook', 'workbook', 'All exercises')}${sheetCards(workbook.slice(3).reverse())}</section>
 <div class="ruled">${faq([0, 1, 2, 4, 5])}</div>
 ${closing('Ready for your first brief?', 'courses#dates', 'See class dates')}`,
    'An independent online design school for typography, editorial layout and colour. Join a small live course, take a free lesson or print a workbook sheet.'
  ),
  courses: page(
    'Design courses',
    `${teaser('Course catalogue', 'Choose your brief.', 'Start with what you want to make. Each course includes a weekly live session, a brief to work on at home and personal feedback on the final piece.')}
 <section class="wrap section options">
 <div class="split"><div class="filters" role="group" aria-label="Experience level">
 ${['All levels', 'Beginner', 'Intermediate'].map((label, i) => `<button data-experience="${i ? label : ''}" aria-pressed="${i === 0}">${label}</button>`).join('')}</div>
 ${link('courses#dates', 'See the calendar', 'textlink', 'down')}</div>
 <p role="status" id="course-count"></p>${cards(courses, true)}
 </section>
 <div class="ink-band"><section class="wrap section">
 ${title('Side by side', 'What will you take home?')}<div class="compare">${courses
   .map(
     (c) => `<article class="stack">
 <h3>${c.name}</h3><p>${c.outcome}</p><p>${c.weeks.length} live hours · £${c.fee} total</p>${free(c)}</article>`
   )
   .join('')}</div>
 </section></div>
 ${timetable()}<div class="ruled">${faq([0, 2, 4, 5, 6])}</div>
 ${closing('Still deciding?', 'lesson', 'Try a free lesson')}`,
    'Compare live design courses by experience, portfolio project, schedule, tutor and total fee.'
  ),
  school: page(
    'Our school',
    `<section class="wrap section duo feature school"><div class="stack"><small>Our school</small><h1>A studio at your desk.</h1><p class="copy">Pressroom is a small online school for people who like to learn by making things. We teach type, layout and colour through print projects you can finish at home.</p>
 <p>We start with everyday materials so you can spend your first hour making decisions about a page. There’s time to show unfinished work, ask a question and try again.</p>
 ${link('courses', 'Find your class')}</div>${photo('studio', 'Sunlit print studio with a worktable, screens and geometric posters', true)}</section>
 ${facts}${teachers(true)}${method}
 <section class="wrap section duo feature"><div><small>What feedback sounds like</small><h2>Specific. Useful. Kind.</h2></div>
 <div class="stack"><p class="copy">“I noticed the date before the band name. What happens if you bring the two lines closer together and cut the date to half its size?”</p>
 <p>We ask what you wanted a reader to see, describe what we noticed and suggest one change you can test. Your work stays within the group unless you choose to share it.</p>${link('workbook/type', 'Try the poster exercise', 'textlink')}</div></section>
 <div class="ruled">${faq([0, 1, 2, 3, 4, 5, 6, 7])}</div>
 <section class="wrap duo section ruled" id="data"><h2>Your information</h2><div class="stack">
 <p>When you submit a class request, the school uses your name, email, group choice and optional note to manage the request and contact you about the class. Please leave payment details and sensitive information out of your note.</p>
 <p>If you save a request as a file, the file stays on your device. Downloading a timetable or a worksheet doesn’t enrol you. Workbook ticks and your colour mode are kept in this browser when storage is available.</p>
 <p>To correct or withdraw a submitted request, use your private receipt link. Keep it somewhere safe.</p>
 </div></section>${closing()}`,
    'Meet the teachers, explore the studio process and find practical information about attendance, materials, feedback and enrolment.'
  ),
  ...learning,
  ...enrolment
};

for (const c of courses) {
  const first = c.tutor.split(' ')[0];
  pages['courses/' + c.slug] = page(
    c.name,
    `<div class="wrap">
 <div class="split trail">${back('courses', 'All courses')}<small>${c.topic} / ${c.level}</small></div>
 <section class="duo feature lead-project">
 <div class="stack"><h1>${c.name}</h1><p class="copy">${c.brief}</p>
 <a class="signature" href="#teacher">${photo(c.portrait, '')}Taught by ${c.tutor} ${icon('down')}</a>
 <div class="cluster">${link(join(c), 'Join for £' + c.fee)}${free(c)}</div></div>
 <figure>${photo(c.slug, c.alt, true)}<figcaption class="swatch ${c.slug}">Project / ${c.project}</figcaption></figure>
 </section>
 <div class="metrics">${[
   ['Format', 'Live online'],
   ['Time', c.weeks.length + ' weekly sessions'],
   ['Group', 'Up to ' + seats + ' people'],
   ['Full course', '£' + c.fee]
 ]
   .map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`)
   .join('')}</div>
 <section class="duo section feature outcomes"><div class="stack"><small>Your project</small><h2>${c.project}</h2><p class="copy">${c.outcome}</p>${download(c)}</div>
 <div class="stack"><h3>What you’ll learn</h3>${c.outcomes.map((item) => `<p>${icon('tick')} ${item}</p>`).join('')}</div></section>
 </div>
 <section class="swatch ${c.slug}"><div class="wrap section syllabus">
 <div class="stack"><small>${c.weeks.length} weeks / 1 hour live per week</small><h2>Week by week</h2><p>Allow about 90 minutes between meetings to take your draft a little further.</p>
 ${link('courses/' + c.slug + '#dates', 'Choose a start date', 'textlink', 'down')}</div>
 <div>${c.weeks.map(([topic, plan, work], i) => `<details ${i === 0 ? 'open' : ''}><summary><small>Week 0${i + 1}</small>${topic}</summary><p>${plan}</p><p><b>Bring back</b> &nbsp;${work}</p></details>`).join('')}</div>
 </div></section>
 <section class="wrap section duo feature prep"><div class="stack"><h2>Is it for me?</h2><p class="copy">${c.fit}</p>${link('workbook/' + c.slug, 'Try a workbook exercise', 'textlink')}</div>
 <div class="stack"><h3>What to bring</h3><ul>${c.supplies.map((s) => `<li>${s}</li>`).join('')}</ul>${link('resources', 'Get the project files', 'textlink')}</div></section>
 <section class="ink-band" id="teacher"><div class="wrap section feature duo">${photo(c.portrait, c.tutor)}<div class="stack"><small>Your tutor / ${c.role}</small><h2>Meet ${first}.</h2><p class="copy">${c.bio}</p>${link('lesson/' + c.slug, 'Learn with ' + first, 'textlink', 'play')}</div></div></section>
 ${timetable([c])}
 <div class="ruled">${faq([1, 3, 4, 5])}</div>${closing('Make it yours.', join(c), 'Join for £' + c.fee)}`,
    c.brief
  );
}
export default {
  ...website({
    slug: 'pressroom',
    name: 'Pressroom',
    logo,
    tagline: 'Live design classes, wherever you are.',
    description:
      'Make a poster, a zine or a book series with live design classes, interactive lessons and printable exercises.',
    nav: {
      courses: 'Courses',
      lesson: 'Free lessons',
      workbook: 'Workbook',
      resources: 'Project files',
      school: 'Our school'
    },
    cta: ['join', 'Join a class', 'action', 'up'],
    blogIndex: 'workbook',
    phonePage: 'workbook/',
    pages,
    footer,
    extraFiles: ['files/poster.svg', 'files/grid.svg', 'files/covers.svg']
  }),
  archiveModules: [
    'server.mjs',
    'build.mjs',
    'catalogue.mjs',
    'site.mjs',
    'sections.mjs',
    'enrolment.mjs',
    'learning.mjs',
    'workbook.mjs'
  ]
};
