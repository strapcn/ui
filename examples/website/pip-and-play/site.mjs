import { centre, classes, days, posts } from './content.mjs';
import { mark, icon, sunshine, flower, stars, swoop, trail } from './art.mjs';

export const bundle = 'strapcn.lite.min';
export const fonts = ['inter', 'fredoka'];
export const favicon = mark;
const pages = {
  '': 'Home',
  space: 'Our space',
  classes: 'Classes',
  timetable: 'Timetable',
  parties: 'Parties',
  blog: 'Play ideas',
  visit: 'Book a visit'
};
const postPath = (post) => 'blog/' + post.slug;
export const routes = [...Object.keys(pages), ...posts.map(postPath)];
const escape = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const play = {
  id: 'play',
  name: 'Open play',
  days: [2, 3, 4, 5, 6, 0],
  time: '9 am, 11 am or 3 pm',
  price: centre.playPrice
};
const party = { id: 'party', name: 'Birthday party', days: [0], time: '2 pm', price: centre.partyPrice };
const sessions = [play, ...classes.map((item) => ({ ...item, price: centre.classPrice })), party];
const when = (item) => item.days.map((i) => days[i]).join(' or ');

export function renderSite(route, { base, title = (name) => name } = {}) {
  const root = base || '../'.repeat(route.split('/').filter(Boolean).length) || './';
  const post = posts.find((item) => postPath(item) === route);
  const name = post?.title ?? pages[route];
  const description =
    post?.summary ??
    (route === 'blog'
      ? 'Find a play idea for home by age. Try painting, building, storytelling and pretend play with the Pip & Play team.'
      : name +
        ' at Pip & Play, a neighbourhood play centre in Bristol for ages 1–6. Explore open play, weekly classes and birthday parties.');
  const url = (slug = '') => root + (slug ? slug + '/' : '') + (base ? '' : 'index.html');
  const link = (slug, label, style = 'primary', arrow = 'arrow') =>
    `<a href="${url(slug)}" class="btn-${style === 'primary' ? 'solid' : 'outline'} theme-primary pill ${style}">${label} ${icon(arrow)}</a>`;
  const book = link('visit', 'Book a visit', 'primary', 'up');
  const request = (item, label = 'Enquire') =>
    `<a class="text-link" aria-label="${label} for ${escape(item.name)}" href="${url('visit')}?session=${item.id}">${label} ${icon('arrow')}</a>`;
  const photo = (id, alt, priority = false) =>
    `<img src="${root}images/${id}.webp" alt="${alt}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  const logo = `<a class="brand" href="${url()}"><span aria-hidden="true">${mark}</span>Pip &amp; Play</a>`;
  const nav = Object.keys(pages)
    .filter((key) => key !== 'visit')
    .map(
      (key) =>
        `<a href="${url(key)}" ${route === key ? 'aria-current="page"' : post && key === 'blog' ? 'aria-current="location"' : ''}>${pages[key]}</a>`
    )
    .join('');
  const ageFilters = `<div class="filters" role="group" aria-label="Child’s age">${[0, 1, 2, 3, 4, 5, 6].map((age) => `<button class="btn-outline" type="button" data-age="${age}" aria-pressed="${!age}">${age ? `Age ${age}` : 'All ages'}</button>`).join('')}</div>
    <span role="status" class="visually-hidden" id="matches"></span>`;
  const intro = (label, headline, desc) =>
    `<div class="intro wrap"><span class="kicker">${label}</span><h1>${headline}</h1><p>${desc}</p></div>`;
  const gallery = (items, full = false) =>
    `<div class="gallery ${full ? 'catalogue' : ''}">${items
      .map(
        (item) => `
 <article id="${item.id}" data-ages="${item.ages.join('-')}">
 <div class="picture">${photo(item.id, item.alt)}<span>Ages ${item.ages.join('–')}</span></div>
 <div>${full ? `<h2>${escape(item.name)}</h2>` : `<h3>${escape(item.name)}</h3>`}
 ${full ? `<p class="slot">${icon('calendar')} ${when(item)} · ${item.time}</p>` : ''}
 <p>${item.description}</p>
 ${full ? `<details><summary>What to bring</summary><p>${item.bring}</p></details>${request(item, 'Request a place')}` : `<a class="text-link" aria-label="See class for ${escape(item.name)}" href="${url('classes')}#${item.id}">See class ${icon('arrow')}</a>`}</div>
 </article>`
      )
      .join('')}</div>`;
  const questions = (entries) =>
    `<section class="wrap faq section"><div><span class="kicker">Good to know</span><h2>Little questions</h2></div><div>${entries.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`;
  const faq = questions([
    [
      'Do I stay with my child?',
      'Yes. Every session is for children and their grown-ups to enjoy together. One adult per child is included in the price.'
    ],
    [
      'What should we bring?',
      'Bring socks for everyone, a water bottle and a spare outfit for messy play. There are cubbies by the entrance for shoes and bags.'
    ],
    [
      'Can we visit with a pushchair?',
      'There is step-free access from Clover Lane and a space for pushchairs just inside the door. We also have an accessible toilet and a baby changing area.'
    ],
    [
      'Can I change my visit?',
      `Email <a href="mailto:${centre.email}">${centre.email}</a> with your preferred session. We’ll check availability and reply with options.`
    ]
  ]);
  function home() {
    return `<section class="hero wrap">
   <div class="lead">
     <span class="kicker">${icon('pin')} Bristol, UK</span>
     <h1>Play a little. <br><span>Grow a lot.${swoop}</span></h1>
     <p>A neighbourhood play centre for ages 1–6. Come for a climb, a splash or a story with your little one.</p>
     <div class="actions">${book}${link('classes', 'Explore classes', 'secondary')}</div>
   </div>
   <div class="portrait">
    ${photo('hero', 'Two smiling children peeking through a wooden play tunnel into a colourful ball pit', true)}
    ${sunshine}${flower}${trail}
   </div>
   </section>
   <section class="sky scallop section"><div class="wrap">
    <div class="row-heading"><div><span class="kicker">Weekly classes</span><h2>Find their favourite${stars}</h2></div>${link('timetable', 'See timetable', 'secondary')}</div>
    ${gallery(classes)}
   </div></section>
   <section class="wrap feature section">
     <div class="photo">${photo('space', 'A sunlit play room with wooden climbing frames and a blue slide')}${flower}</div>
     <div><span class="kicker">Open play</span><h2>Room to roam</h2>
     <p>Follow their lead from the slide to the story nook. A 90-minute play session costs £${centre.playPrice} per child and includes one grown-up.</p>
     <p class="slot">${icon('clock')} ${centre.hours}</p>
     ${link('space', 'Look around')}</div>
   </section>
   <section class="butter scallop"><div class="wrap feature section reverse">
     <div class="photo">${photo('party', 'A birthday celebration with a paper crown, cake and friends')}${stars}</div>
     <div><span class="kicker">Birthday parties</span><h2>Make a wish!</h2><p>Take over the play room for a Sunday afternoon. We set the table, host the games and sweep up the crumbs.</p>${link('parties', 'Plan a party')}</div>
   </div></section>
   ${faq}`;
  }
  function space() {
    return `<section class="wrap feature section">
   <div class="photo">${photo('space', 'The slide, ball pit and play house in a bright open room', true)}${sunshine}</div>
   <div><span class="kicker">Our space</span><h1>Built for little explorers</h1>
   <p>Climb the wooden steps, slide into the ball pit or settle into a quiet corner with a book. Our Bristol play room is made for children aged 1–6 and their grown-ups.</p>${book}</div></section>
   <section class="sky scallop"><div class="wrap feature section reverse">
   <div class="photo">${photo('visit', 'A mother and daughter arriving at the play centre')}${flower}</div>
   <div><span class="kicker">First visit</span><h2>Come on in</h2><p>Leave your shoes in a cubby, keep your socks on and say hello at the welcome desk. Our team will show you around.</p>
   <ul class="facts"><li>${icon('pin')} ${centre.address}</li><li>${icon('clock')} ${centre.hours}</li><li>${icon('heart')} £${centre.playPrice} for 90 minutes of open play</li></ul>
   ${link('timetable', 'See session times', 'secondary')}</div></div></section>${faq}`;
  }
  function programmes() {
    return `${intro('Weekly classes', 'Learn through play', '45 minutes with an educator, up to eight children and their grown-ups. £' + centre.classPrice + ' per child, including all materials.')}
   <section class="wrap listing" aria-label="Classes">
    ${ageFilters}
    ${gallery(classes, true)}
   </section>`;
  }
  const playTime = (idea, activity) =>
    `<span class="slot">Ages ${activity.ages.join('–')} <span aria-hidden="true">·</span> ${icon('clock')} ${idea.minutes} min</span>`;
  function blog() {
    return `<header class="wrap idea-heading">
      <div><span class="kicker">The family blog</span><h1>Play at <span>home${swoop}</span></h1></div>
      ${ageFilters}
    </header>
    <section class="wrap ideas listing" aria-label="Play ideas">
      ${posts
        .map((idea, i) => {
          const activity = classes.find((item) => item.id === idea.classId);
          return `<a href="${url(postPath(idea))}" data-ages="${activity.ages.join('-')}" aria-labelledby="${idea.slug}">
          <div class="photo">${photo(activity.id, activity.alt, !i)}${!i ? flower : ''}</div>
          <div>${playTime(idea, activity)}
          <h2 id="${idea.slug}">${escape(idea.title)} ${icon('arrow')}</h2>
          <p>${escape(idea.summary)}</p></div>
        </a>`;
        })
        .join('')}
    </section>`;
  }
  function playIdea(idea) {
    const activity = classes.find((item) => item.id === idea.classId);
    const next = posts[(posts.indexOf(idea) + 1) % posts.length];
    const date = new Date(idea.date).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
    return `<article class="play-idea">
      <header class="wrap feature reverse">
        <div class="photo">${photo(activity.id, activity.alt, true)}${sunshine}</div>
        <div><a class="text-link back" href="${url('blog')}">${icon('arrow')} All play ideas</a>
        ${playTime(idea, activity)}
        <h1>${escape(idea.title)}</h1><p>${escape(idea.opening)}</p>
        <small>By the Pip &amp; Play team · <time datetime="${idea.date}">${date}</time></small></div>
      </header>
      <div class="sky scallop section"><div class="wrap activity">
        <aside><h2>What you’ll need</h2>
        ${idea.supplies.map((item) => `<label><input type="checkbox"><span>${escape(item)}</span></label>`).join('')}
        </aside>
        <section><h2>Let’s play</h2>
        <ol>${idea.steps.map(([heading, detail]) => `<li><h3>${escape(heading)}</h3><p>${escape(detail)}</p></li>`).join('')}</ol>
        <h3>One more go?</h3><p>${escape(idea.twist)}</p>
        </section>
      </div></div>
      <div class="wrap idea-links">
        <a class="text-link" href="${url('classes')}#${activity.id}">Explore ${escape(activity.name)} ${icon('arrow')}</a>
        <a href="${url(postPath(next))}"><span class="kicker">Next idea</span>${escape(next.title)} ${icon('arrow')}</a>
      </div>
    </article>`;
  }
  function timetable() {
    return `${intro('Timetable', 'A week of play', 'Choose a day to see our regular sessions. We’re closed on Mondays. All times are local to Bristol.')}
   <section class="wrap listing week" aria-label="Weekly timetable">
   <div class="filters" role="group" aria-label="Day of the week">${play.days.map((day, i) => `<button class="btn-outline" type="button" data-day="${day}" aria-pressed="${!i}">${days[day]}</button>`).join('')}</div>
   ${play.days
     .map(
       (day, i) =>
         `<div data-schedule="${day}" ${i ? 'hidden' : ''}><h2>${days[day]}</h2>${sessions
           .filter((item) => item.days.includes(day))
           .map(
             (item) => `<div class="session">
   <div><h3>${escape(item.name)}</h3><span>${item.ages ? `Ages ${item.ages.join('–')} · 45 minutes` : item === play ? 'Ages 1–6 · 90 minutes' : 'Up to 12 children · 2 hours'}</span></div>
   <span class="slot">${icon('clock')} ${item.time}</span><b>£${item.price}</b>
   <a class="text-link" aria-label="Enquire about ${escape(item.name)} on ${days[day]}" href="${url('visit')}?session=${item.id}&amp;day=${day}">Enquire ${icon('arrow')}</a></div>`
           )
           .join('')}</div>`
     )
     .join('')}
   <p>One grown-up per child is included. Please wait for confirmation by email before visiting.</p></section>`;
  }
  function parties() {
    return `<section class="wrap feature section reverse"><div class="photo">${photo('party', 'Friends celebrating a birthday around a table with cake and bunting', true)}${stars}${flower}</div>
   <div><span class="kicker">Birthday parties</span><h1>Their big day</h1><p>Two hours of private play, a party host and a table ready for cake. Bring up to 12 children and their grown-ups for £${centre.partyPrice}.</p>
   <p class="slot">${icon('calendar')} Sundays, 2–4 pm</p>${request(party, 'Ask about a date')}</div>
   </section>
   <section class="butter scallop section"><div class="wrap"><h2>How it goes</h2>
   <div class="steps">${[
     ['2 pm', 'Time to play', 'Welcome your guests and have the whole play room to yourselves.'],
     ['3 pm', 'Games together', 'Your host leads a round of favourite songs and a treasure hunt.'],
     ['3.30 pm', 'Cake & candles', 'Gather at the birthday table for snacks, wishes and a slice of cake.']
   ]
     .map(([time, name, desc]) => `<div><b>${time}</b><h3>${escape(name)}</h3><p>${desc}</p></div>`)
     .join('')}</div></div></section>
   ${questions([
     ['Is food included?', 'Please bring your cake, snacks and drinks. We provide plates, cups and napkins.'],
     ['Can we decorate?', 'Yes. Arrive 15 minutes early to put up your own bunting and table decorations.'],
     [
       'Can parents stay?',
       'Yes. Please have one adult stay with each child. The host runs the activities while grown-ups supervise.'
     ]
   ])}`;
  }
  function visit() {
    return `<section class="wrap visit section"><div><span class="kicker">Plan your visit</span><h1>Let’s play!</h1>
   <p>Choose a session and prepare an email to our team. We’ll reply to confirm availability.</p>
   <ul class="facts"><li>${icon('pin')} ${centre.address}</li><li>${icon('clock')} ${centre.hours}</li><li>${icon('heart')} <a href="mailto:${centre.email}">${centre.email}</a></li></ul>
   <div class="photo">${photo('visit', 'A child walking into the play room with her mother', true)}${flower}</div></div>
   <form method="dialog" id="enquiry" data-email="${centre.email}">
   <label>Session<select name="session" class="form-select">
   ${sessions.map((item) => `<option value="${item.id}" data-days="${item.days.join(',')}" data-price="${item.price}" data-times="${item.time}">${escape(item.name)}${item.ages ? ` · Ages ${item.ages.join('–')}` : ''}</option>`).join('')}
   </select></label>
   <label>Preferred date<input type="date" class="form-control" required name="date" aria-describedby="availability"></label>
   <small id="availability" role="status"></small>
   <div class="pair"><label>Time<select name="time" class="form-select"></select></label><label>Children<select name="children" class="form-select"></select></label></div>
   <label>Your name<input class="form-control" name="adult" autocomplete="name" required maxlength="70" pattern=".*\\S.*"></label>
   <label>Email address<input class="form-control" type="email" name="email" autocomplete="email" required maxlength="120"></label>
   <div class="total">Estimated total <output name="total"></output></div>
   <button type="submit" class="btn-solid theme-primary pill primary">Prepare email ${icon('arrow')}</button>
   <small>This demo creates a draft. It doesn’t send a message, take payment or reserve a place.</small></form>
   <dialog id="draft" aria-labelledby="draft-heading"><button type="button" data-close aria-label="Close draft">${icon('close')}</button><h2 id="draft-heading">Your enquiry</h2>
   <p>Copy the text or open your email app. Nothing has been sent.</p>
   <textarea class="form-control" readonly rows="9" aria-label="Email draft"></textarea>
   <a class="btn-solid theme-primary pill primary" data-mail>Open email app ${icon('up')}</a></dialog>
   </section>${faq}`;
  }
  const content = { '': home, space, classes: programmes, timetable, parties, blog, visit };
  return `<!doctype html>
 <html lang="en-GB" data-bs-theme="light">
 <head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <meta name="description" content="${escape(description)}">
 <title>${escape(title((route ? name + ' | ' : '') + 'Pip & Play'))}</title>
 <link rel="icon" href="${root}assets/mark.svg">
 ${base ? `<link rel="preload" href="${root}assets/fredoka.woff2" as="font" type="font/woff2" crossorigin>` : ''}
 <link rel="stylesheet" href="${root}assets/${bundle}.css"><link rel="stylesheet" href="${root}website.css">
 <script defer src="${root}assets/${bundle}.js"></script><script defer src="${root}website.js"></script>
 </head>
 <body class="strapcn"><a class="skip" href="#main">Skip to content</a>
 <header class="wrap mast">${logo}<nav aria-label="Main">${nav}</nav>
 <div class="tools">
 <button type="button" class="btn-ghost btn-icon" id="mode" aria-label="Dark mode" aria-pressed="false">${icon('moon')}${icon('sun')}</button>
 ${book}<button type="button" class="btn-ghost btn-icon" id="menu" aria-label="Open menu" aria-controls="navigation" aria-expanded="false">${icon('menu')}</button></div>
 </header>
 <dialog id="navigation" aria-label="Site menu"><button type="button" aria-label="Close menu" data-close>${icon('close')}</button>${logo}<nav aria-label="Mobile">${nav}${book}</nav></dialog>
 <main id="main">${post ? playIdea(post) : content[route]()}</main>
 <footer class="scallop"><div class="wrap"><div class="signoff">${logo}<nav aria-label="Footer">${nav}</nav>${book}</div>
 <div class="info"><span>${centre.address}</span><a href="mailto:${centre.email}">${centre.email}</a>${base ? '<a href="/guide/website/pip-and-play/" target="_top">Website template by strapcn ↗</a>' : ''}</div></div></footer>
 </body></html>`;
}
