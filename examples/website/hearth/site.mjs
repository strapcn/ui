import { website, link, page, photo, icon, mark } from '../shared/site.mjs';
import { office, agents, homes, publicData, homeById, money } from './properties.mjs';
import {
  shelf,
  steps,
  areaCards,
  team,
  buyerSteps,
  questions,
  sellerQuestions,
  buyerQuestions,
  banner,
  checklist,
  contact,
  facts
} from './sections.mjs';
import { listingPages, search } from './listings.mjs';
import { localPages, journalFeature } from './journal.mjs';
import { requestPages } from './requests.mjs';

const featured = homeById('inlet');
const spotlight = `<section class="spotlight wrap">${photo('inlet-living', 'A sitting room with a stone hearth overlooking the inlet')}<div class="stack"><small>Step inside / Alder Point</small><h2>${featured.address}</h2><p>${featured.detail}</p><b>${money(featured.price)} · ${facts(featured)}</b>${link('homes/' + featured.key, 'Tour the home', 'action', 'up')}</div></section>`;
const forSellers = `<section class="navy"><div class="wrap duo feature section"><div class="stack"><small>For homeowners</small><h2>Thinking of selling?</h2><p>Show us what’s changed since you moved in. We’ll walk the rooms with you and put together a suggested asking range and a plan for bringing your home to market.</p><div class="cluster">${link('valuation', 'Request a home visit')}${link('sell', 'How we sell', 'textlink')}</div></div>${photo('lilac-kitchen', 'Sunlit kitchen opening to the garden at 4 Lilac Street')}</div></section>`;
const home = page(
  'Hearth',
  `<section class="bay wrap">${photo('bay', 'Windows glowing in a waterfront home under the trees', true)}
 <div class="stack"><p>${icon('pin')} ${office.town}</p><h1>Find your place <br>by the water.</h1></div>${search}</section>
${shelf(homes.slice(0, 3), 'Just listed')}
<div class="mist">${areaCards}</div>
${spotlight}
${buyerSteps}
${forSellers}
${team}
${journalFeature}
${questions()}${banner()}`,
  'Explore homes for sale, compare neighbourhoods, book private viewings and plan your sale with independent agents in Alder Bay, Washington.'
);

const buy = page(
  'Buying with Hearth',
  `<section class="wrap section duo feature lead"><div class="stack"><small>Buying in Alder Bay</small><h1>What feels like home?</h1><p class="copy">A room for a desk. A short walk to the water. A garden big enough for a table. Start with the details that make an ordinary day work.</p><div class="cluster">${link('homes', 'Search homes')}${link('saved', 'Open shortlist', 'textlink', 'heart')}</div></div>${photo('maple-living', 'Light falling into a sitting room on Maple Row', true)}</section>
 <div class="mist">${buyerSteps.replace(link('buy', 'Buying with Hearth', 'textlink'), link('neighbourhoods', 'Area guides', 'textlink'))}</div>
 <section class="wrap section duo feature"><div class="stack"><small>Before a tour</small><h2>Bring the right questions.</h2><p>Measure a favourite table or bookcase before you set off. At the house, follow your usual route from the front door to the kitchen and check where the everyday things would go.</p><p>For a video visit, tell us which details you want to see close up. We can start at the parking space, pause at each threshold and take measurements as we go.</p>${link('viewing', 'Arrange a tour', 'textlink')}</div>
 <aside class="panel mist stack"><h3>Your viewing checklist</h3>${checklist('viewing', ['Try the entrance and any stairs', 'Check storage, parking and outside access', 'Measure the rooms for your furniture', 'Listen with the windows open and closed', 'Write down questions for the owner'])}</aside></section>
 <div class="mist"><section class="wrap section duo feature">${photo('pine-deck', 'A covered deck at the edge of the trees')}<div class="stack"><small>After the viewing</small><h2>Take a second look.</h2><p>Send us the details you’d like clarified while the visit is fresh. We’ll take the questions back to the owner and help organise a return visit if you want one.</p><p>Our local walks give you a route to try on the way home. Compare the trip from the house with the time you’d normally have in the morning.</p>${link('walks', 'Find a local walk', 'textlink')}</div></section></div>
 ${questions(buyerQuestions)}${banner()}`,
  'A practical guide to shortlisting, comparing and viewing homes in Alder Bay, with a downloadable checklist.'
);
const sell = page(
  'Selling with Hearth',
  `<section class="wrap section duo feature lead"><div class="stack"><small>For sellers / Alder Bay</small><h1>Make a plan for your move.</h1><p class="copy">Start with a visit to your home. We’ll talk about timing, the updates you’ve made and how to show the rooms at their best.</p>${link('valuation', 'Request a valuation', 'action', 'up')}<p>Complimentary first visit · No obligation to list</p></div>${photo('lilac-garden', 'A detached studio among fruit trees behind the cottage', true)}</section>
 <div class="mist"><section class="wrap section stack"><small>From first visit to listing</small><h2>How we bring a home to market</h2>${steps(
   [
     [
       'Walk the property',
       'Tell us how the rooms work, which improvements you’ve made and when you’d like to move. We note what’s included in the sale.'
     ],
     [
       'Review a written plan',
       'We share the comparable homes we used, a suggested asking range, proposed fees and a timeline. You decide whether and when to go ahead.'
     ],
     [
       'Prepare and launch',
       'We arrange photography, check the details with you and agree how to handle enquiries, viewings and feedback.'
     ]
   ]
 )}</section></div>
 <section class="wrap section duo feature">${photo('mill-living', 'Tall windows and the window seat inside an Old Quay apartment')}<div class="stack"><small>In the listing</small><h2>The details buyers ask about.</h2><p>A view through the window can matter as much as a view of the building. Alongside exterior photographs, we show the rooms in use and describe the route from the door to the street.</p><p>Each listing includes room notes, practical details, an introduction to the agent and a walk through the neighbourhood.</p>${link('homes/mill', 'See a complete listing', 'textlink')}</div></section>
 <section class="wrap duo ruled section feature"><div class="stack panel mist"><h3>For our first conversation</h3>${checklist('selling', ['Make a list of recent updates', 'Note rooms or belongings to keep private', 'Choose suitable days for photography', 'List items you plan to take with you', 'Discuss access and notice for viewings'])}</div><div class="stack"><small>While your home is listed</small><h2>You choose when we visit.</h2><p>We agree viewing windows with you and confirm every visit. You’ll hear from us after tours, with comments, outstanding questions and a plan for the following week.</p><p>Send us any change in access needs before a visit. We can pause new appointments and contact anyone already on the diary.</p>${link('valuation', 'Ask about your home')}</div></section>
 <div class="mist">${questions(sellerQuestions, 'Before you list')}</div>${banner('Ready to talk about a sale?', 'valuation', 'Arrange a valuation')}`,
  'Meet Hearth’s selling team, see how a listing is prepared and request a complimentary first visit.'
);
const about = page(
  'Our team',
  `<section class="wrap section duo feature lead"><div class="stack"><small>Independent agents / Alder Bay</small><h1>Meet Hearth.</h1><p class="copy">Our work starts on foot. Before we write a listing, we walk from the front door to the nearest everyday stop and back again.</p><p>We work across Cedar Wood, Old Quay and Alder Point. Our small team shares a diary, so the person arranging a tour can speak directly with the person who knows the home.</p>${link('contact', 'Get in touch')}</div>${photo('team', 'The three members of Hearth reviewing a plan together', true)}</section>
 <section class="mist"><div class="wrap section"><div class="split"><h2>Who you’ll meet</h2>${link('contact', 'Contact the office', 'textlink')}</div><div class="trio people">${Object.values(
   agents
 )
   .map((a) => `<div class="stack"><small>${a.role}</small><h3>${a.name}</h3><p>${a.text}</p></div>`)
   .join('')}</div></div></section>
 <section class="wrap section duo feature">${photo('wood', 'A path between the cedars in Alder Bay')}<div class="stack"><small>Our approach</small><h2>Room notes and route notes.</h2><p>When an owner shows us a room, we ask what they use it for and what has changed over time. When a buyer asks how far it is to the pier, we show them the route, including the steps on the way back.</p><p>Those notes become the details on our property pages and the starting points for our walks.</p>${link('walks', 'Read the local journal', 'textlink')}</div></section>
 <div class="mist"><div class="wrap section duo feature">${contact}<div class="stack"><h3>Meet us at the property</h3><p>All visits are by appointment. If you’re exploring from a distance, we can arrange a video walkthrough or a call about the neighbourhood first.</p><div class="cluster">${link('viewing', 'Book a viewing')}${link('valuation', 'Discuss a sale', 'textlink')}</div></div></div></div>`
);
const pages = { '': home, ...listingPages, ...localPages, buy, sell, about, ...requestPages };
const footer = `<nav aria-label="Office">${[
  ['neighbourhoods', 'Neighbourhoods'],
  ['about', 'Our team'],
  ['contact', 'Contact'],
  ['valuation', 'Request a valuation'],
  ['request', 'Manage a request'],
  ['contact#privacy', 'Privacy']
]
  .map(([url, name]) => link(url, name, '', ''))
  .join('')}</nav>
 <div class="foot-contact"><b>Our office</b><p>${office.hours}</p><a href="tel:${office.phone.replaceAll(' ', '')}">${office.phone}</a><a href="mailto:${office.email}">${office.email}</a></div>
 <script type="application/json" id="hearth-info">${JSON.stringify(publicData).replaceAll('<', '\\u003c')}</script><script src="@root/appointments.js"></script>`;
export default {
  ...website({
    slug: 'hearth',
    name: office.name,
    description: home.description,
    tagline: 'Independent estate agents in Alder Bay.',
    logo: mark(
      '<path d="M4 39V20L24 4l20 16v19h-13V25H17v14z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>'
    ),

    nav: { homes: 'Homes for sale', buy: 'Buy', sell: 'Sell', walks: 'Neighbourhood walks', saved: 'Saved homes' },
    cta: ['viewing', 'Book a viewing', 'action', 'up'],
    blogIndex: 'walks',
    phonePage: 'homes/',
    pages,
    footer,
    extraFiles: ['appointments.js']
  }),
  archiveModules: [
    'site.mjs',
    'properties.mjs',
    'sections.mjs',
    'listings.mjs',
    'journal.mjs',
    'requests.mjs',
    'build.mjs',
    'server.mjs'
  ]
};
