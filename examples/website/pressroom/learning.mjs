import { page, link, icon, photo } from '../shared/site.mjs';
import { courses, dateLabel } from './catalogue.mjs';
import { workbook } from './workbook.mjs';
import { back, closing, title, teaser, free, files, download } from './sections.mjs';

// The lesson and its printable sheet use the same visual experiment.
function sample(c, interactive = false) {
  const artwork = {
    type: '<b>Jazz</b><b>14 May / Doors 8 pm</b>',
    layout: '<b></b><b></b>',
    colour: '<b></b><b></b>'
  };
  const descriptions = {
    type: 'Concert name and a smaller line with the date',
    layout: 'Two columns of red lines separated by a variable gutter',
    colour: 'Identical orange circles on two different backgrounds'
  };
  return `<div class="sample ${c.slug}" role="img" aria-label="${descriptions[c.slug]}" ${interactive ? 'id="sample"' : ''}>${artwork[c.slug]}</div>`;
}
const symbols = { type: 'Aa', layout: '▥', colour: '●', 'line-breaks': '¶', 'page-turns': '◫', value: '◐' };
export const sheetCards = (items) =>
  `<div class="sheets">${items
    .map(
      (s) => `<a class="sheet ${s.topic} swatch" data-topic="${s.topic}" href="@/workbook/${s.slug}">
 <small>Sheet ${s.number} / ${s.course.topic}</small><div aria-hidden="true" class="stamp">${symbols[s.slug]}</div><h3>${s.title}</h3>
 <p>${s.intro}</p><div class="by"><span>${s.course.tutor} · ${s.minutes} min</span>${icon('up')}</div>
 </a>`
    )
    .join('')}</div>`;

const tryNext = (
  c
) => `<section class="wrap section">${title('Further practice', 'At your desk', 'resources', 'All project files')}
 <div class="duo">${workbook
   .filter((s) => s.topic === c.slug)
   .map(
     (s) =>
       `<a class="practice" href="@/workbook/${s.slug}"><small>Sheet ${s.number} / ${s.minutes} minutes</small><h3>${s.title} ${icon('up')}</h3><p>${s.intro}</p></a>`
   )
   .join('')}</div></section>`;

export const learning = {
  lesson: page(
    'Free design lessons',
    `${teaser('Open studio / No sign-up', 'Take a free lesson.', 'Change one thing on screen, see what happens and check your understanding. Each lesson takes about five minutes and leads to two paper exercises.')}
 <section class="wrap section lessons">${courses.map((c) => `<article class="duo feature">${sample(c)}<div class="stack"><small>${c.topic} / ${c.tutor}</small><h2>${c.lesson}</h2><p>${c.tip}</p>${link('lesson/' + c.slug, 'Start lesson', 'action', 'play')}</div></article>`).join('')}</section>
 ${closing('Prefer to work on paper?', 'workbook', 'Open the workbook')}`,
    'Practise typography, layout and colour in your browser. Each free lesson includes an interactive exercise and a knowledge check.'
  ),
  workbook: page(
    'The workbook',
    `${teaser('Studio journal / Print editions', 'The workbook', 'Six short design exercises for your desk. Pick a subject, gather the materials and print a sheet to take with you.')}
 <section class="wrap section library" aria-label="Find a worksheet"><div class="split">
 <div class="filters" role="group" aria-label="Filter by subject"><button type="button" data-subject="" aria-pressed="true">All sheets</button>${courses.map((c) => `<button type="button" data-subject="${c.slug}" aria-pressed="false">${c.topic}</button>`).join('')}</div>
 <label class="field"><span class="screen-reader">Search the workbook</span><input id="find" type="search" class="form-control" placeholder="Search exercises or tutors"></label></div>
 <p role="status" id="matches"></p><button type="button" class="textlink" id="clear-search" hidden>Clear search &amp; filters ${icon('next')}</button>
 ${sheetCards([...workbook].reverse())}</section>
 <section class="ruled"><div class="wrap duo section feature"><div class="stack"><small>Build a practice</small><h2>One change at a time.</h2><p class="copy">Keep your first attempt. Put the second beside it and write down the one change you made. At the end of the week, compare the pairs and see which ideas are worth repeating.</p>${link('lesson', 'Practise on screen', 'textlink')}</div>${photo('table', 'Screen prints and folded paper exercises')}</div></section>`,
    'Print a design exercise in typography, layout or colour. Search by subject and tutor and try a new technique in 10 to 25 minutes.'
  ),
  resources: page(
    'Project files',
    `${teaser('Open studio / Downloads', 'Project files.', 'Three editable starting points for your own designs. Download an SVG, open it in a vector editor and save a working copy before you change the artwork.')}
 <div class="wrap section toolkit">${courses
   .map(
     (
       c
     ) => `<section class="duo feature"><div class="file-preview ${c.slug} swatch"><img src="@root/files/${files[c.slug]}.svg" alt="${c.resource} artwork"></div>
 <div class="stack"><small>${c.topic} / Editable SVG</small><h2>${c.resource}</h2>
 <p>${{ type: 'Replace the event details in the A3 poster, then change the spacing between the three lines. Print at half size to check the hierarchy.', layout: 'Place your image on the left of this A5 spread. Align the caption on the next page and hide the guide layer before printing.', colour: 'Each cover is a group. Recolour the three shapes in one group and duplicate the result for your next title.' }[c.slug]}</p>
 <div class="cluster">${download(c)}${free(c)}</div></div></section>`
   )
   .join('')}</div>
 <section class="wrap faq"><div><small>File help</small><h2>Working with SVG</h2></div><div>
 <details open><summary>Can I edit these without paid software?</summary><p>Open an SVG in a free editor such as Inkscape. Ungroup the objects to change a shape, or use the text tool on a headline. If you open the file in a browser, you’ll see a preview.</p></details>
 <details><summary>Can I use these offline?</summary><p>Yes. Save the three files and any workbook sheets before disconnecting. A printed copy works just as well for a cut-paper study.</p></details>
 <details><summary>Why does the type look different?</summary><p>The files use a common sans serif family. Your editor may substitute another. Check the text width and line breaks before exporting a PDF.</p></details>
 </div></section>${closing('Now try a brief.', 'workbook', 'Choose an exercise')}`,
    'Download an editable gig poster, six-column page grid and three matching book covers in SVG format.'
  )
};

for (const [index, c] of courses.entries()) {
  const next = courses[(index + 1) % courses.length];
  learning['lesson/' + c.slug] = page(
    c.lesson,
    `<article class="wrap lesson"><div class="split trail">${back('lesson', 'All free lessons')}<small>${c.topic} · 5 minutes</small></div>
 <div class="lesson-intro"><h1>${c.lesson}</h1><p class="copy">${c.tip}</p><p class="signature">${photo(c.portrait, '')} With ${c.tutor}</p></div>
 <div class="duo bench">
 <div class="controls">${sample(c, true)}
 <label class="adjust" for="adjust">${c.term} <output for="adjust">${c.start}${c.unit}</output></label>
 <input type="range" id="adjust" min="${c.min}" max="${c.max}" value="${c.start}" data-prop="${c.style}" data-unit="${c.unit}">
 <div class="split"><button type="button" class="textlink" id="restore">Reset ${icon('back')}</button>${download(c)}</div>
 </div><section><small>Follow along</small><h2>Try it yourself</h2><ol class="numbered">${c.experiment.map((step) => `<li><p>${step}</p></li>`).join('')}</ol></section>
 </div>
 <section class="duo knowledge"><div><small>Check your understanding</small><h2>What changed?</h2></div>
 <div><fieldset class="quiz"><legend>${c.question}</legend>${c.choices.map((option, i) => `<label><input type="radio" name="answer" value="${i === c.correct ? 'yes' : 'no'}"> ${option}</label>`).join('')}</fieldset>
 <p id="result" role="status"></p><p id="reason" hidden>${c.feedback}</p></div></section>
 <div class="split trail">${link('courses/' + c.slug, 'Explore ' + c.name, 'textlink')}${link('lesson/' + next.slug, 'Next lesson · ' + next.topic, 'textlink')}</div></article>
 ${tryNext(c)}${closing('Take it further.', 'courses/' + c.slug, c.name)}`,
    c.tip
  );
}

for (const [i, s] of workbook.entries()) {
  const c = s.course;
  const related = workbook.find((item) => item.topic === s.topic && item !== s);
  const figure =
    i < 3
      ? sample(c)
      : `<div class="diagram swatch ${s.topic}" aria-hidden="true">${
          {
            type: '<b>Music for the<br>last train home</b><b>Music<br>for the last<br>train home</b>',
            layout: '<b>02</b><b>03</b><b>04</b><b>05</b>',
            colour: '<b></b><b></b><b></b>'
          }[c.slug]
        }</div>`;
  learning['workbook/' + s.slug] = page(
    s.title,
    `<article class="wrap exercise" data-sheet="${s.slug}">
 <div class="split trail">${back('workbook', 'The workbook')}<button class="action alt" id="print">Print sheet ${icon('down')}</button></div>
 <header class="swatch ${s.topic}"><small>Sheet ${s.number} / ${c.topic} / ${s.minutes} minutes</small><h1>${s.title}</h1><p>By ${c.tutor} · <time datetime="${s.date}">${dateLabel(s.date)}</time></p></header>
 <div class="paper">
 <aside><figure>${figure}<figcaption>${s.example}</figcaption></figure><h2>What you’ll need</h2><p>${s.tools}.</p>${download(c)}</aside>
 <div><p class="copy">${s.intro}</p>${s.steps.map(([heading, text], j) => `<section><h2>${j + 1}. ${heading}</h2><p>${text}</p></section>`).join('')}
 <section class="checks"><h2>Look again</h2>${s.check.map((text) => `<label><input type="checkbox"> ${text}</label>`).join('')}<p role="status"></p></section>
 <section><h2>Another way in</h2><p>${s.extra}</p></section></div></div>
 <div class="split trail"><div class="signature">${photo(c.portrait, '')}${link('school#' + c.portrait, 'Meet ' + c.tutor, 'textlink')}</div>${free(c)}</div>
 </article><section class="wrap section continuation">${title('Keep making', 'Next on your desk')}<div class="duo">
 ${link('workbook/' + related.slug, related.title, 'practice', 'up')}${link('courses/' + c.slug, c.name + ' · course', 'practice', 'up')}</div></section>`,
    s.intro
  );
}
