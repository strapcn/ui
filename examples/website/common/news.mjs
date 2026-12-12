import { page, link, icon } from '../shared/site.mjs';
import { byId, cash, slot } from './library.mjs';
import { programLink, scene, band, feature, heading } from './sections.mjs';

const projects = [
  {
    id: 'bike',
    day: '14',
    month: 'Oct',
    title: 'A second stop on the Saturday round',
    lead: 'The first time we parked beside the fruit stall, everyone asked when we’d be back. This month, we added the benches by the south gate to our route.',
    question: 'How do you choose what goes in the box?',
    answer:
      'We keep a pocket notebook on the handlebars. Recipes and mysteries fill most of it, but someone asked for a book on moths. We found one on a back shelf. It was the first book out on Saturday.',
    next: 'We’ll spend the first hour by the fruit stall and the second at the south gate. Bring a book to return, or write a request in the notebook.',
    costs: [
      ['Rain cover', 38],
      ['Replacement lights', 22],
      ['Book bags', 30]
    ]
  },
  {
    id: 'mending',
    day: '22',
    month: 'Sep',
    title: 'Fifty more books back on the shelf',
    lead: 'A box of well-loved cookbooks arrived in June, pages loose and spines held on with tape. The last one went back into circulation on Thursday.',
    question: 'What did you find between the pages?',
    answer:
      'A shopping list, some pressed parsley and a postcard with a recipe for jam. We put the postcard in a little paper sleeve inside the front cover.',
    next: 'Next month we’ll make sleeves for the books that travel on the bike. Our first session is open to anyone curious about folding and stitching.',
    costs: [
      ['Linen thread', 12],
      ['Repair paper', 28],
      ['Book cloth', 15]
    ]
  },
  {
    id: 'club',
    day: '08',
    month: 'Aug',
    title: 'A reading circle for late starters',
    lead: 'The evening circle started with three neighbours and a kettle. Last week we borrowed chairs from the café next door and held our first open reading.',
    question: 'Do people need to finish a book first?',
    answer:
      'I came to my first session with a page torn from a newspaper. Now we always start with a few minutes of quiet reading so everyone has something to share.',
    next: 'We’re setting aside the first table by the window for newcomers. A volunteer will be there from six with a selection of short stories.',
    costs: [
      ['Large-print stories', 52],
      ['Tea and biscuits', 18],
      ['Reading lamps', 40]
    ]
  }
];

const dispatches = {
  bike: {
    sub: 'Two stops, one book box',
    field:
      'We drew the route on the back of a till receipt. The plan was to start beside the greengrocer, then cross the square as the coffee queue began to grow. The distance was only a few hundred steps. The books we packed for the two stops turned out to be quite different.',
    change:
      'At the stall, people want something they can tuck into a shopping bag. By the benches, a few readers sit down and open a book straight away. Mina now packs a tray of short stories on top and puts the heavier local histories in the bottom of the box.',
    lesson:
      'The best suggestion came from a reader who returns books for two neighbours. We now keep a handful of cloth bags on the bike so the books can travel home together, even on a wet day.',
    extra: 'yard',
    caption: 'The bike starts and finishes its Saturday round at Orchard Yard.'
  },
  mending: {
    sub: 'A tally in pencil',
    field:
      'Sam keeps a pencil on a piece of string at the back table. Every time a book passes its last check, someone adds a short line to the inside of a cupboard door. The fiftieth line went up just before the kettle boiled.',
    change:
      'The project started with one question about the cookery shelf. So many of the books lay open at the same page that we could tell which recipes people used most. We started writing the page numbers down before any work began.',
    lesson:
      'Our first batch of paper sleeves was too tight for the larger books. A few millimetres of extra room meant the next batch could be slipped off and reused. The first sleeves now hold the postcards and notes we find.',
    extra: 'box',
    caption: 'We sort the return boxes by the work each book needs.'
  },
  club: {
    sub: 'The first ten minutes',
    field:
      'Lena used to start each Tuesday with a question about the book of the month. One evening two people came to the door, saw the stack of matching hardbacks and turned round. She caught up with them in the yard.',
    change:
      'The next week there were no matching covers. A pile of magazines, a few large-print stories and a slim book of poems went in the middle of the table. People chose a page. A few read the same page twice.',
    lesson:
      'At the end of the evening, one reader asked to borrow the poem she had been listening to. Another brought in a book of bus tickets the following week. The conversation lasted until the lights outside came on.',
    extra: 'window',
    caption: 'A seat near the window is left free for someone arriving on their own.'
  }
};
const reports = [
  {
    id: 'exchange',
    tag: 'Library life',
    host: 'Bea',
    day: '04',
    month: 'Dec',
    title: 'The books we passed on',
    lead: 'A box of duplicate books, a borrowed trolley and a Saturday in the yard. Bea tells us what happened when we put the spare copies outside.',
    sub: 'Finding another bookshelf',
    field:
      'It began with four identical copies of a pocket bird guide. There was room for one on the shelf and a good case for another on the bike. The other two sat by the door for a fortnight, until a reader asked if she could take one to the community garden.',
    change:
      'We sorted the rest of the duplicates into books for the garden shed, the café next door and the little swap table in the yard. The neighbours at the café chose the largest books because they could leave them open on the wide windowsill.',
    question: 'What did people bring back?',
    answer:
      'Someone brought a bag of maps with the bus routes drawn in biro. Another reader left a stack of comics tied with a shoelace. Those were gone before I’d made the tea.',
    lesson:
      'The swap table works best with room to spread out. Next time we’ll bring fewer boxes and leave an empty one for people to help us sort the returns.',
    extra: 'box',
    caption: 'Duplicate copies are checked and sorted before they leave the library.',
    next: 'Tell us what you have before bringing a box. We’ll check shelf space, arrange a time and explain which books can be passed on to our neighbours.',
    costs: [
      ['Weatherproof labels', 8],
      ['Display crates', 24],
      ['Canvas straps', 6]
    ]
  },
  {
    id: 'print',
    day: '17',
    month: 'Nov',
    title: 'A street in eight small pages',
    lead: 'The first job at Friday’s print table was to draw a front door from memory. By the end of the afternoon we had a whole row of them.',
    sub: 'The house with the round window',
    field:
      'Jo put a pile of folded paper next to a tray of coloured stamps. The group had been asked to draw the houses on the walk to the library. Three people chose the same house. Only one remembered the round window.',
    change:
      'We lined up the drawings on the table. The windows were different sizes, the roofs leaned in opposite directions and every single person had included the same black cat on the step.',
    question: 'Which print would you keep?',
    answer:
      'The one with a bright yellow patch where the front door should be. Someone printed it upside down and turned the mistake into a rectangle of light.',
    lesson:
      'We found a place on the local shelf for a little file of these street portraits. Each one is small enough to take out on a walk and compare with the building that inspired it.',
    extra: 'yard',
    caption: 'The double doors at the corner made it onto three different covers.',
    next: 'Bring an everyday detail from your street on Friday. We’re collecting patterns from gates, drainpipes and tiled paths for the next issue.',
    costs: [
      ['Printing ink', 24],
      ['Rollers', 18],
      ['Recycled paper', 12]
    ]
  },
  projects[0],
  projects[1],
  projects[2],
  {
    id: 'stories',
    day: '21',
    month: 'Jul',
    title: 'The story under the pictures',
    lead: 'A small yellow umbrella kept appearing on the edges of a picture book. On Wednesday morning we decided to follow it all the way through.',
    sub: 'Reading from the corners',
    field:
      'The main character was a bird hunting for breakfast. But just behind it, tucked into a corner on almost every page, there was an umbrella. By the third page the children had spotted it. The adults were still watching the bird.',
    change:
      'Noor closed the book, turned it over and opened it at the back. We read the whole story in reverse, this time watching the woman with the umbrella as she made her way around the market.',
    question: 'How did the second reading sound?',
    answer:
      'The first time round it was all wings and bus engines. The second time we had a room full of raindrops. One little reader tapped the rhythm on the floor and everyone else joined in.',
    lesson:
      'Now we leave a few minutes after the last page to spread the book out on the floor. People who prefer to watch from the edge often come over once the room is quiet.',
    extra: 'window',
    caption: 'We bring the low chairs over to the window for the quiet part of the hour.',
    next: 'Wednesday’s group will choose a new picture book together. Bring along an adult and a question about something hiding in the illustrations.',
    costs: [
      ['Picture books', 45],
      ['Floor cushions', 36],
      ['Washable covers', 19]
    ]
  }
].map((r) => ({ ...byId(r.id), ...dispatches[r.id], ...r }));
const path = (r) => 'news/' + r.id;
const stamp = (r) =>
  `<time datetime="2026-${String(['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(r.month) + 7).padStart(2, '0')}-${r.day}"><b>${r.day}</b>${r.month}</time>`;
export const latest = `<section class="wrap section latest">${heading('From the room', 'news', 'All updates')}<div class="trio">${reports
  .slice(0, 3)
  .map(
    (r) =>
      `<a href="@/${path(r)}">${scene(r.id)}<small>${r.day} ${r.month} · ${r.tag}</small><h3>${r.title}</h3><p>${r.lead}</p></a>`
  )
  .join('')}</div></section>`;
const news = page(
  'Community news',
  `<section class="wrap section news"><small>The noticeboard / 2026</small><h1>Community news</h1>
<p class="copy">Notes from the people who open the doors, mend the books and keep the kettle on. Each report includes the costs and a way to join in.</p>
<div class="filters" data-filter-list="letters"><button data-filter="" aria-pressed="true">All updates</button>${reports.map((r) => `<button data-filter="${r.id}" aria-pressed="false">${r.tag}</button>`).join('')}</div>
<div id="letters">${reports.map((r, i) => `<a class="letter" href="@/${path(r)}" data-tags="${r.id}">${stamp(r)}${scene(r.id, i < 2)}<div><small>${r.tag} / ${r.host}</small><h2>${r.title}</h2><p>${r.lead}</p></div>${icon('up')}</a>`).join('')}</div></section>
${feature('team', 'A note for the noticeboard', 'Have a story to share?', '<p>Tell us about a book that travelled, something you made at the back table or a change you’d like to see in the reading room. We’ll get in touch before publishing anything.</p>', link('contact', 'Write to the editors'), 'tint')}
${band('Come along this week.', 'Meet the people behind the reports and try a session.', 'events', 'See what’s on')}`,
  'Read community library reports, interviews and itemised project spending in Leeds.'
);
function article(r, i) {
  const next = reports[(i + 1) % reports.length],
    group = byId(r.id);
  return page(
    r.title,
    `<article class="wrap post"><div class="split">${link('news', 'Community news', 'textlink', 'back')}<small>${r.tag} / ${r.day} ${r.month} 2026</small></div>
 <div class="duo headline"><div class="stack"><h1>${r.title}</h1><p class="copy">${r.lead}</p><b>In conversation with ${r.host}, volunteer</b></div>${scene(r.id, true)}</div>
 <div class="report"><div class="prose"><h2>${r.sub}</h2><p>${r.field}</p><p>${r.change}</p><h2>${r.question}</h2><blockquote>“${r.answer}”</blockquote>
 <figure>${scene(r.extra)}<figcaption>${r.caption}</figcaption></figure><p>${r.lesson}</p>
 <h2>What’s next</h2><p>${r.next}</p>${group ? link(programLink(r), r.shift, 'action', 'heart') : link('donate', 'Offer books', 'action', 'heart')}</div>
 <aside class="stack"><small>Project accounts / ${r.month} 2026</small><h2>Where the money went</h2><dl>${r.costs.map(([item, n]) => `<div><dt>${item}</dt><dd>${cash(n)}</dd></div>`).join('')}<div><dt>Total</dt><dd>${cash(r.costs.reduce((n, [, v]) => n + v, 0))}</dd></div></dl>${link('pledge', 'Support our work', 'textlink')}<hr><h3>${r.tag}</h3><p>${group ? slot(group) + ' · ' + r.where : 'See how we sort donations and share spare copies.'}</p>${link(group ? 'events/' + r.id : 'donate', group ? 'Visit this group' : 'Our guidelines', 'textlink')}</aside></div></article>
 ${feature(next.id, 'Read next / ' + next.tag, next.title, '<p>' + next.lead + '</p>', link(path(next), 'Read the report', 'textlink'), 'sky')}`,
    r.lead
  );
}
export const newsPages = { news, ...Object.fromEntries(reports.map((r, i) => [path(r), article(r, i)])) };
