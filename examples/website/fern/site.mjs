import { website, page, link, icon, photo } from '../shared/site.mjs';
import { studio, services, pounds, choices } from './studio.mjs';
import {
  leaf,
  shot,
  quote,
  intro,
  offers,
  answers,
  faq,
  people,
  process,
  ask,
  catchment,
  checker,
  questions,
  checklist,
  timeline
} from './parts.mjs';
import { projects, garden, gardenPages, featured } from './gardens.mjs';
import { journalPages, almanac, noteFor, noteCard } from './journal.mjs';
import { requestPages } from './requests.mjs';

const home = page(
  'Home',
  `<section class="wrap welcome"><div class="stack">
  <small>${icon('pin')} ${studio.base}</small>
  <h1>Gardens to <i>grow</i> into.</h1>
  <p class="copy">We design, plant and care for city gardens, from the first sketch to the first spring in bloom.</p>
  <div class="cluster">${link('services', 'Our services', 'action', 'next')}${link('gardens', 'See our gardens', 'textlink', 'up')}</div>
 </div><figure>${photo('lawn', garden('long-garden').after, true)}<figcaption>${leaf} Redland, Bristol</figcaption></figure></section>
 ${offers}
 ${featured(garden('courtyard'), 'Before & after', true)}
 <section class="planning">${shot('plans')}<div class="wrap"><div class="stack"><small>Starting a project</small><h2>Start with the view from your window.</h2><p>A photograph, a rough idea of size and one thing you want to change are enough to begin.</p>${link('quote', 'Start your garden brief', 'action', 'up')}</div></div></section>
 ${process}${almanac}${people}${catchment}${answers()}`,
  'Garden design, landscaping, planting and seasonal care for Bristol and North Somerset. See local projects, compare prices and arrange a visit.'
);
const finder = `<section class="wrap finder sage panel"><div class="stack"><small>Find a service</small><h2>What brings you here?</h2><label class="field">My priority<select id="priority" class="form-select">${services.map((s) => `<option value="${s.id}">${s.need}</option>`).join('')}</select></label></div><div aria-live="polite">${services.map((s, i) => `<div data-match="${s.id}" class="stack" ${i ? 'hidden' : ''}><small>A good starting point</small><h3>${s.title} · From ${pounds(s.from)}</h3><p>${s.intro}</p>${link('services/' + s.id, 'Explore ' + s.title.toLowerCase(), 'textlink')}</div>`).join('')}</div></section>`;
const serviceIndex = page(
  'Services and prices',
  `${intro('From plan to planting', 'Garden services', 'A plan to follow at your own pace, a team to build it or an extra pair of hands each season. Choose a priority to find a starting point.')}
 ${finder}<div class="wrap all-services">${services
   .map(
     (s, i) => `<section class="service" id="work-${i}">${shot(s.image, i === 0)}
 <div class="stack"><small>0${i + 1} / ${s.time}</small><h2>${s.title}</h2><p>${s.fit}</p><p><b>From ${pounds(s.from)}.</b> ${s.base}</p><div class="cluster">${link('services/' + s.id, 'View service', 'action')}${quote(s.title)}</div></div></section>`
   )
   .join('')}</div>
 <div class="sage">${process}</div>${answers([questions[0], questions[1], questions[4], questions[5]], 'Prices & timing')}${catchment}`,
  'Compare fees, timescales and the scope of garden design, landscaping, planting and ongoing care in Bristol.'
);
const servicePages = { services: serviceIndex };
for (const s of services) {
  const related = { design: 'landscaping', landscaping: 'planting', planting: 'care', care: 'planting' };
  const other = services.find((item) => item.id === related[s.id]);
  servicePages['services/' + s.id] = page(
    s.title,
    `<section class="wrap section duo feature service-hero"><div class="stack">${link('services', 'Services & prices', 'textlink', 'back')}<h1>${s.title}</h1><p class="copy">${s.intro}</p><div class="factline">From ${pounds(s.from)} <span>·</span> ${s.time}</div>${quote(s.title, 'Request a quote', 'action')}</div>${shot(s.image, true)}</section>
 <section class="sage"><div class="wrap section stack"><small>What we do</small><h2>How the work unfolds</h2>${timeline(s.steps)}</div></section>
 <section class="wrap section duo pricing"><div class="stack"><small>Scope & prices</small><h2>What ${pounds(s.from)} covers</h2><p class="copy">${s.base}</p><h3>What can change the price</h3><p>${s.extra}</p>${quote(s.title)}</div>
 <aside class="sage panel stack"><small>Before we visit</small><h3>Things to have ready</h3>${checklist(s.id, s.ready)}</aside></section>
 <div class="light-rule">${featured(garden(s.project), 'From our portfolio')}</div>
 <div class="sage"><section class="wrap section duo answers"><div class="stack"><small>Good to know</small><h2>About ${s.title.toLowerCase()}</h2>${link('services/' + other.id, 'Also explore ' + other.title.toLowerCase(), 'textlink')}</div><div>${faq([...s.faq, questions[0], questions[4]])}</div></section></div>
 <section class="wrap duo feature section"><div class="stack"><small>From our journal</small><h2>A little homework</h2><p>Take a walk around your garden before we talk. Our seasonal guide has an outdoor checklist you can keep.</p>${quote(s.title, 'Tell us about your garden', 'action')}</div>${noteCard(noteFor(s.season))}</section>`,
    s.intro
  );
}
const visit = page(
  'Our studio',
  `<section class="wrap duo section feature"><div class="stack"><small>Meet Fern / Bristol</small><h1>A local crew.</h1><p class="copy">We’re a designer and two gardeners who met on a community orchard project in Bristol. We still look after those trees each winter.</p><p>The people you meet on the first walk are the people you’ll see again when the plants arrive.</p>${link('quote', 'Arrange a visit')}</div>${shot('team', true)}</section>
 <section class="sage"><div class="wrap section"><div class="split"><h2>Who you’ll work with</h2>${link('contact', 'Contact the studio', 'textlink')}</div>
 <div class="trio bios">${[
   [
     'Ellen',
     'Garden designer',
     'Ellen visits first, measures the garden and draws the plans. She’s especially interested in all the journeys between the house and the gate.'
   ],
   [
     'Sam',
     'Landscape gardener',
     'Sam works out levels, access and materials. He’s the one who will carry a handful of stone samples into the shade so you can see the difference.'
   ],
   [
     'Bea',
     'Planting & care',
     'Bea chooses the plants, lays them out on site and writes the care notes. She returns for seasonal visits as the garden fills in.'
   ]
 ]
   .map(([name, role, text]) => `<div class="stack"><small>${role}</small><h3>${name}</h3><p>${text}</p></div>`)
   .join('')}</div></div></section>
 <section class="wrap duo section feature">${shot('plans')}<div class="stack"><small>At the drawing table</small><h2>What’s worth keeping?</h2><p>There’s usually more than you think. A well-worn step, a fruit tree, even the sunny strip by the washing line can give a new layout its starting point.</p><p>We draw around those things first. We test curves with a hose, try a chair in a few places and look for stone or timber we can reuse before ordering materials.</p>${link('gardens', 'Explore our gardens', 'textlink')}</div></section>
 <div class="light-rule">${process}</div>${catchment}${featured(garden('orchard'), 'A favourite project')}`,
  'Meet the Bristol team behind Fern, from the first drawing to landscaping and regular visits.'
);
const areas = page(
  'Where we work',
  `${intro('Where we work', studio.base, 'We travel from Bristol for design, landscaping, planting and care visits. Enter a postcode district to check our regular routes.')}
 <section class="wrap duo panel sage coverage">${checker}<div class="stack"><h3>Planning your visit</h3><p>${studio.hours}. We group visits by area, with smaller care jobs often sharing a day. We’ll agree a time directly with you before travelling.</p><p>Near a boundary? Send the district and a note about access. We’ll check the journey and let you know about any extra travel costs.</p></div></section>
 <section class="wrap section"><div class="split"><h2>Regular routes</h2>${link('contact', 'Ask about a location', 'textlink')}</div><div class="routes">${studio.districts.map(([label, where, codes]) => `<div class="stack"><h3>${label}</h3><p>${where}</p><div class="cluster">${codes.map((c) => link('quote?area=' + c, c, 'postcode', '')).join('')}</div></div>`).join('')}</div></section>
 <div class="sage">${featured(garden('sunny-steps'), 'South Bristol')}</div>${answers([questions[0], questions[4], questions[6]], 'Making a visit work')}${ask}`
);
const contact = page(
  'Contact & questions',
  `${intro('Talk to Fern', 'Contact the studio', 'For a new project, send a short garden brief. For a care question or a change to a visit, write directly to the studio.')}
 <section class="wrap contacts"><div class="stack panel sage"><small>Garden enquiries</small><h3>Planning some work?</h3><p>Tell us about the space, timing and budget. We aim to reply ${studio.reply}.</p>${link('quote', 'Request a quote')}</div><div class="stack panel"><small>Existing clients</small><h3><a class="more" href="mailto:${studio.email}">${studio.email}</a></h3><p>${studio.hours}. Include your reference if you have one. Please keep private visit links to yourself.</p>${link('request', 'Manage a request', 'textlink')}</div></section>
 <section class="wrap section duo"><div class="stack"><small>Studio notes</small><h2>Common questions</h2><p>We work at our clients’ gardens across ${studio.base}. Visits are by arrangement.</p>${link('areas', 'Find your area', 'textlink')}</div><div>${faq(questions)}</div></section>
 ${catchment}<section id="privacy" class="wrap section duo"><h2>Your details</h2><div class="stack"><p>We use your garden brief, contact details and postcode district to assess the work and arrange a visit. Your full address can wait until we agree to meet.</p><p>Drafts stay on your device until you send them. Direct requests go to the studio and can be managed with a private link. Anyone with that link can see the status or change a pending visit.</p><p>Only the studio needs your contact information. Please avoid including sensitive details. For a correction or removal request email <a href="mailto:${studio.email}">${studio.email}</a>.</p></div></section>`
);
const pages = { '': home, ...servicePages, ...gardenPages, ...journalPages, visit, areas, contact, ...requestPages };
const publicData = {
  studio,
  choices,
  projects: projects.map(({ id, title }) => ({ id, title })),
  fees: services.map(({ title, from, time }) => ({ title, from, time }))
};
const footer = `<nav aria-label="Studio">${link('areas', 'Where we work', '', '')}${link('request', 'Manage a request', '', '')}${link('contact#privacy', 'Privacy', '', '')}</nav><div class="foot-contact"><b>Studio hours</b><p>${studio.hours}</p><a href="mailto:${studio.email}">${studio.email}</a></div>
 <script type="application/json" id="fern-info">${JSON.stringify(publicData).replaceAll('<', '\\u003c')}</script><script src="@root/brief.js"></script>`;
export default {
  ...website({
    slug: 'fern',
    name: studio.name,
    description: home.description,
    tagline: 'Garden design and care in Bristol.',
    logo: leaf,
    nav: { services: 'Services', gardens: 'Garden stories', journal: 'Journal', visit: 'About us', contact: 'Contact' },
    cta: ['quote', 'Get a quote', 'action', 'up'],
    blogIndex: 'journal',
    phonePage: 'gardens/',
    pages,
    footer,
    extraFiles: ['brief.js']
  }),
  archiveModules: [
    'site.mjs',
    'studio.mjs',
    'parts.mjs',
    'gardens.mjs',
    'journal.mjs',
    'requests.mjs',
    'build.mjs',
    'server.mjs'
  ]
};
