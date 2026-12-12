import { website, page, link, icon } from '../shared/site.mjs';
import { venue, cash, policies, closing, locationNotes } from './restaurant.mjs';
import { dishes, lunch } from './menu.mjs';
import { recipes } from './recipes.mjs';
import {
  logo,
  footer,
  heading,
  bookingInfo,
  timeTable,
  mail,
  img,
  reserve,
  questions,
  closingTable,
  shelf,
  latest
} from './sections.mjs';
import { menus } from './menus.mjs';
import { cookbook } from './cookbook.mjs';
import { tables } from './tables.mjs';

const privateRoom = venue.rooms.Private;
const specials = ['Orange & fennel salad', 'Pappardelle al ragù', 'Chocolate torta'].map((title) =>
  dishes.find((d) => d[0] === title)
);
const address = `<div class="stack location"><small>${latest}</small><h2>${venue.address}</h2>${timeTable()}<div class="cluster">${reserve}${link('visit', 'Directions & access', 'textlink')}</div></div>`;
const home = page(
  venue.name,
  `<section class="supper">${img('supper', true)}<div class="wrap"><small>Trattoria · ${venue.location}</small><h1>At our <em>table.</em></h1><p>Fresh pasta rolled by hand, a few good bottles and room for one more.</p><div class="cluster">${reserve}${link('menu', 'See the menu', 'textlink')}</div></div></section>
 ${bookingInfo}
 <section class="wrap duo section spread highlights"><div class="stack">
 ${heading('A taste of Oliva', 'On the <em>menu</em>', 'Start with a plate to share, leave room for pasta and ask us which bottle we’ve just opened.')}
 <div class="picks">${specials.map(([name, notes, price]) => `<div><h3>${name}</h3><b>${cash(price)}</b><p>${notes}</p></div>`).join('')}</div>
 <div class="cluster">${link('menu', 'Explore the menu', 'action', '')}${link('drinks', 'Wine & drinks', 'textlink')}</div>
 </div><div class="still">${img('linguine')}${img('citrus')}</div></section>
 <section class="paper"><div class="wrap spread duo section">${img('pasta')}<div class="stack">
 ${heading('Behind the pass', 'A morning in <em>our kitchen</em>', 'Before the shutters open, the first sheets of dough are already resting. We cut the pappardelle wide to catch the ragù and fold the ravioli around ricotta and spinach.')}
 <p>Come for lunch and you’ll catch the bread just out of the oven. Later on, the tables fill with friends passing plates and taking their time.</p>${link('story', 'Meet the kitchen', 'textlink')}</div></div></section>
 <section class="wrap section moments"><div class="split">${heading('Around the table', 'Make an occasion of it')}${link('reserve', 'Find a time', 'textlink')}</div>
 <div class="duo">
 <a href="@/menu#lunch" class="stack">${img('room')}<small>Two courses · ${cash(lunch.price)} per guest</small><h3>Lunch by the window</h3><p>Pick a starter and a main, from the first olives at noon to the last sitting at ${venue.services[0].times.at(-1)}.</p><span class="textlink">See the lunch menu ${icon('next')}</span></a>
 <a href="@/dining" class="stack">${img('garden')}<small>Private dining · ${privateRoom.min}–${privateRoom.max} guests</small><h3>An evening in the garden room</h3><p>A long oak table, candles and a room all to yourselves. Choose a sharing menu and plan the cost together.</p><span class="textlink">Plan a gathering ${icon('next')}</span></a>
 </div></section>
 <section class="olive"><div class="wrap duo spread section">${address}${img('entrance')}</div></section>
 ${shelf([recipes[4], recipes[0], recipes[2]])}
 <div class="paper">${questions('Before your visit', policies.slice(0, 4))}</div>${closingTable('A place for <em>you.</em>')}`,
  'A neighbourhood trattoria in Bath. Discover handmade pasta, lunch, Italian wines, the private garden room and recipes from the kitchen.'
);
const story = page(
  'Our kitchen',
  `<section class="wrap duo section spread intro"><div class="stack"><small>Our story · ${venue.location}</small><h1>Flour, hands<br>and <em>time.</em></h1><p class="copy">There’s a stretch of quiet between the first delivery and the first order. It’s when the bread rises, the sauce reduces and the team gets to cook together.</p><p>We opened ${venue.name} around a simple pleasure. A bowl of pasta tastes better when there’s another fork reaching across the table. So we chose a room with space to share and a kitchen small enough to hear it.</p>${link('menu', 'What we’re cooking', 'textlink')}</div>${img('pasta', true)}</section>
 <section class="paper"><div class="wrap section">${heading('Before service', 'A day in the trattoria')}
 <div class="trio rhythm">${[
   [
     '08:00',
     'The morning bake',
     'The bakers fold yesterday’s resting dough, oil the trays and strip the rosemary. At the pass we cut into the first loaf to check its crumb.',
     'focaccia'
   ],
   [
     '11:00',
     'A seat for lunch',
     'The room team sets each place and tastes the dishes with the cooks. This is where we choose the wine by the glass and agree the day’s specials.',
     'room'
   ],
   [
     '17:30',
     'One last taste',
     'A handful of linguine goes into the pan. We taste a strand, add a spoon of pasta water and check the mushrooms for salt before the doors reopen.',
     'linguine'
   ]
 ]
   .map(
     ([at, label, story, image]) =>
       `<div class="stack">${img(image)}<small>${at}</small><h3>${label}</h3><p>${story}</p></div>`
   )
   .join('')}</div></div></section>
 <section class="wrap section spread duo"><div class="seasons">${img('tomatoes')}${img('figs')}</div><div class="stack">
 ${heading('On the market list', 'Let the season decide.', 'We buy the ingredients we can taste first. When the tomatoes run sweet we barely dress them. In the colder months a sharp blood orange earns the same place on the menu.')}
 <p>We keep a notebook of the combinations we want to come back to. The recipes here are scaled for a home stove and a table of two, with room to add a few friends.</p>${link('recipes', 'Open the recipe book', 'textlink')}</div></section>
 <div class="olive"><section class="wrap duo spread section"><div class="stack">${heading('The people at the table', 'Tell us who’s coming.', 'A birthday lunch for twelve needs a different pace from an early supper before a show. Tell us about your plans, access needs and the dishes you’re looking forward to.')}<div class="cluster">${reserve}${link('dining', 'Private dining', 'textlink')}</div></div>${img('garden')}</section></div>`,
  'Step into the Bath kitchen before opening. See how the team makes fresh pasta, bakes rosemary focaccia and puts together a seasonal menu.'
);
const visit = page(
  'Visit us',
  `<section class="wrap duo section spread intro"><div class="stack"><small>${latest}</small><h1>Find <em>us.</em></h1>
 <p class="copy" id="address">${venue.address}, England</p><div class="cluster"><button class="action" type="button" id="copy-address">Copy address</button><button class="textlink" id="directions" type="button">Open in Maps ${icon('up')}</button></div>
 ${timeTable()}<p>Last lunch sitting at ${venue.services[0].times.at(-1)} and dinner at ${venue.services[1].times.at(-1)}. All times are local to the restaurant.</p>
 <p>For table changes and special arrangements, email ${mail}.</p></div>${img('entrance', true)}</section>
 <div class="paper"><section class="wrap section duo spread" id="arrival"><div class="stack">${heading('Your journey', 'Getting here')}${locationNotes
   .slice(0, 2)
   .map(([name, info]) => `<h3>${name}</h3><p>${info}</p>`)
   .join('')}<button class="textlink" id="contact-card" type="button">Save contact ${icon('down')}</button></div>
 <div class="calendar stack">${heading('Service times', 'The next seven days')}<div id="week"></div><p class="fine">Choose a day to see arrival times. We confirm each table individually.</p>${reserve}</div></section></div>
 <section class="wrap section duo spread" id="access">${img('room')}<div class="stack">${heading('Inside the restaurant', 'Make yourself at home')}${locationNotes
   .slice(2)
   .map(([name, info]) => `<h3>${name}</h3><p>${info}</p>`)
   .join('')}${link('reserve', 'Add a seating request', 'textlink')}</div></section>
 ${questions('Visiting with us', policies.slice(0, 3))}
 <section class="paper" id="privacy"><div class="wrap section duo questions">${heading('Your information', 'What we keep')}<div class="stack"><p>Your saved menu and colour preference stay in your browser. A recipe list, contact card or request you download stays on your device.</p><p>Opening an email draft leaves you in control of sending it. When direct requests are available, sending one shares your contact details, table choices and notes with the restaurant. We use them to manage the visit and contact you about the booking.</p><p>Keep your private reservation link to yourself. Anyone with it can check the status and cancel. To change or remove your details, contact ${mail}.</p></div></div></section>`,
  'Find the entrance, check lunch and dinner times for the coming week and plan access, travel and seating before you visit.'
);
const pages = { '': home, ...menus, ...tables, story, visit, ...cookbook };
export default {
  ...website({
    slug: 'oliva',
    name: venue.name,
    description: home.description,
    logo,
    tagline: venue.address + ' · Closed ' + closing,
    nav: { menu: 'Menu', dining: 'Private dining', story: 'Our story', recipes: 'Recipes', visit: 'Visit' },
    cta: ['reserve', 'Reserve a table', 'action', ''],
    blogIndex: 'recipes',
    phonePage: 'recipes/',
    pages,
    footer,
    extraFiles: ['booking.js']
  }),
  archiveModules: [
    'site.mjs',
    'restaurant.mjs',
    'menu.mjs',
    'menus.mjs',
    'recipes.mjs',
    'sections.mjs',
    'cookbook.mjs',
    'tables.mjs',
    'build.mjs',
    'server.mjs'
  ]
};
