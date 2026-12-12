import { website, mark, page, link, icon, photo } from '../shared/site.mjs';
import { library } from './library.mjs';
import {
  data,
  scene,
  feature,
  schedule,
  steps,
  heading,
  faq,
  visiting,
  band,
  progress,
  telephone,
  mail
} from './sections.mjs';
import { bookPages, shelf } from './books.mjs';
import { activities } from './activities.mjs';
import { newsPages, latest } from './news.mjs';
import { supportPages } from './support.mjs';

const book = mark('<path fill="currentColor" d="M2 5q12 0 20 7v32q-8-7-20-7zM46 5Q34 5 26 12v32q8-7 20-7z"/>');
const home = page(
  'Home',
  `<section class="sky"><div class="wrap gathering"><div class="stack"><h1>A library for <em>everyone.</em></h1>
 <p class="copy">We’re neighbours sharing books, stories and a little time in our community reading room in Leeds.</p>
 <div class="cluster">${link('volunteer', 'Volunteer with us', 'action', 'heart')}${link('projects', 'Plan a visit', 'textlink', 'up')}</div></div>
 <figure>${photo('room', 'Two volunteers laughing as they sort donated books in the library', true)}<span>Free to<br>join!</span></figure></div></section>

<section class="wrap essentials">
 <a href="@/projects"><small>${icon('pin')} ${library.address}</small><h3 data-open>Tuesday to Saturday</h3><span>Hours and directions ${icon('up')}</span></a>
 <a href="@/join"><small>Free membership</small><h3>Get a library card</h3><span>Borrow for three weeks ${icon('up')}</span></a>
 <a href="@/books"><small>The lending library</small><h3>Find a book</h3><span>Search the shelves ${icon('up')}</span></a>
</section>
<div class="tint">${shelf()}</div>
${schedule}
${feature('yard', 'Visiting for the first time?', 'Come round to ours.', '<p>Follow the passage beside the bakery and look for the green doors. Inside, you’ll find chairs by the window, low shelves for children and a table for making things.</p><p>Come in whether you’ve got five minutes or a whole afternoon. Just ask if you’d like a hand finding your way around.</p>', link('projects', 'Plan a visit') + link('about', 'Our story', 'textlink'), 'sky')}
<section class="wrap section ways">${heading('Lend a hand', 'volunteer', 'All volunteer roles')}<div class="trio">
 ${[
   ['team', 'volunteer', 'Give a little time', 'Choose a first shift alongside a regular volunteer.'],
   ['box', 'donate', 'Pass on a book', 'See what the library needs and arrange a drop-off.'],
   [
     'print',
     'contact?topic=Community%20partnerships',
     'Start something new',
     'Bring a workshop idea to our next open meeting.'
   ]
 ]
   .map(([image, url, h, body]) => `<a href="@/${url}">${scene(image)}<h3>${h} ${icon('up')}</h3><p>${body}</p></a>`)
   .join('')}
 </div></section>
<section class="fundraiser"><div class="wrap section duo feature"><div class="stack"><small>Reading room fund</small><h2>Keep the doors open</h2>${link('pledge', 'Make a pledge', 'action', 'heart')}</div>${progress}</div></section>
${latest}<div class="sky">${faq('Before you visit', visiting)}</div>
${band('Your first card is free.', 'Join online or say hello at the desk next time you’re in.', 'join', 'Join Common Room')}`,
  'Visit the volunteer-run reading room in Leeds, find books to borrow, join a free event and support your neighbourhood library.'
);
const about = page(
  'About Common Room',
  `<section class="wrap section duo feature"><div class="stack"><small>Our story / Leeds</small><h1>A room we share.</h1><p class="copy">The library began with a borrowed trolley on Market Square. People came back for books and stayed for the conversation.</p><p>When the old shop at Orchard Yard became available, neighbours brought shelves, a kettle and a Saturday rota. The trolley gave way to the book bike, and we kept the market round.</p>${link('projects', 'Come and visit')}</div>${scene('team', true)}</section>
<section class="tint"><div class="wrap section stack"><small>Behind the desk</small><h2>Who looks after the room?</h2>${steps(
    [
      [
        'The weekly hosts',
        'Lena and Noor welcome readers of all ages. Sam looks after repairs, Jo runs the print table and Mina organises the market round.'
      ],
      [
        'The desk team',
        'A pair of volunteers opens the doors each morning. We help you find books, record your returns and check requests for the week.'
      ],
      [
        'The neighbourhood group',
        'Bea brings the accounts and new ideas to an open meeting on the first Thursday of the month at 4 pm, after the repair desk.'
      ]
    ]
  )}</div></section>
${feature('exchange', 'An open meeting', 'Have a say in the shelves.', '<p>Come to the back table, listen to the accounts and suggest a title, a session or a change to the space. We record decisions in a notebook kept at the desk.</p><p>If you can’t make the meeting, send us a note beforehand. We can read your idea out without sharing your name.</p>', link('contact', 'Send an idea') + link('pledge#budget', 'See the budget', 'textlink'))}
<div class="sky"><section class="wrap section duo journey"><div class="stack"><small>Sharing the room</small><h2>Everyone gets a turn.</h2><p>We take care of borrowed books, share tables and make room for different ways of reading. Please ask before taking photographs, keep calls outside and leave space around the entrance.</p></div><div class="stack"><h3>When something needs attention</h3><p>Speak to the volunteer at the front desk or contact the coordinator. Let us know if you’d prefer a private conversation. We will agree a way to follow up with you.</p>${link('contact', 'Contact the team', 'textlink')}</div></section></div>
${latest}${band('Join the rota.', 'Choose a role and spend a first shift with a host.', 'volunteer', 'Get involved')}`
);
const pages = { '': home, ...activities, ...bookPages, ...supportPages, about, ...newsPages };
const footer = `<nav aria-label="Library desk">${[
  ['join', 'Join the library'],
  ['shelf', 'My reading list'],
  ['request', 'Manage a request'],
  ['donate', 'Give books'],
  ['about', 'About us'],
  ['contact', 'Contact'],
  ['contact#privacy', 'Privacy']
]
  .map(([path, t]) => link(path, t, '', ''))
  .join('')}</nav>
 <div class="stack office"><b>${library.address}</b><p data-open>Tuesday to Saturday</p>${telephone}${mail}</div>
 <script id="common-info" type="application/json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>
 <script src="@root/requests.js"></script>`;
export default {
  ...website({
    slug: 'common',
    name: library.name,
    logo: book,
    description: home.description,
    tagline: 'A neighbourhood library run by volunteers.',
    nav: { projects: 'Visit us', books: 'Books', events: 'What’s on', volunteer: 'Volunteer', news: 'News' },
    cta: ['pledge', 'Support us', 'action', 'heart'],
    pages,
    blogIndex: 'news',
    phonePage: 'news/',
    extraFiles: ['requests.js'],
    footer
  }),
  archiveModules: [
    'site.mjs',
    'library.mjs',
    'sections.mjs',
    'activities.mjs',
    'books.mjs',
    'collection.mjs',
    'news.mjs',
    'support.mjs',
    'build.mjs',
    'server.mjs'
  ]
};
