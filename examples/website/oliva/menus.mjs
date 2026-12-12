import { icon, link, page } from '../shared/site.mjs';
import { food, lunch, drinks, pairings } from './menu.mjs';
import { cash, venue, policies } from './restaurant.mjs';
import { filters, heading, finder, results, reserve, img, closingTable, questions, text } from './sections.mjs';

const print = `<button class="textlink" type="button" id="print">Print selection ${icon('down')}</button>`;
const dishes = food
  .map(
    ([title, items], index) => `<section id="course-${index}" class="course"><h2>${text(title)}</h2>
${items
  .map(
    ([
      name,
      ingredients,
      price,
      diet = '',
      when = '',
      recipe = ''
    ]) => `<div class="dish" data-item="${text(name)}" data-diet="${diet}" data-service="${when}" data-price="${price}">
 <div class="dish-title"><h3>${text(name)}</h3><span></span><b>${cash(price)}</b></div>
 <p>${text(ingredients)}</p>
 <div class="dish-notes">${diet ? `<span>${diet}</span>` : ''}${when ? `<span>${when} only</span>` : ''}${recipe ? link('recipes/' + recipe, 'Recipe', 'textlink', 'next') : ''}</div>
 <button type="button" class="tool save" aria-pressed="false" aria-label="Save ${text(name)}">${icon('heart')}</button></div>`
  )
  .join('')}</section>`
  )
  .join('');
export const menus = {
  menu: page(
    'Menu',
    `<header class="wrap page-top stack"><small>Lunch & dinner · ${venue.location}</small><h1>Seasonal <em>menu</em></h1>
 <p class="copy">A few things to share, fresh pasta and something sweet. Choose a service to see what’s cooking, or save a dish for later.</p>
 <div class="cluster">${link('menu#lunch', 'Two courses for ' + cash(lunch.price), 'textlink', 'down')}${link('drinks', 'Wine & drinks', 'textlink')}</div></header>
 <div class="wrap menu-layout" id="menu-list"><aside><div class="stack contents"><small>At the table</small>
 <nav aria-label="Menu courses">${food.map(([label], i) => `<a href="#course-${i}" data-jump="course-${i}">${text(label)}</a>`).join('')}</nav>
 <div class="saved-list"><button type="button" class="textlink" aria-pressed="false" id="saved">${icon('heart')} Saved dishes (<span id="saved-count">0</span>)</button><p class="fine" id="saving-note">Choose the heart next to a dish to keep it here.</p>
 <div class="stack" id="my-menu" hidden><b id="subtotal"></b><p class="fine">One of each at menu prices. For planning only.</p><button type="button" class="textlink" id="save-menu">Save list ${icon('down')}</button><button type="button" class="textlink" id="forget">Clear saved dishes</button></div></div>
 ${print}${reserve}</div></aside>
 <div class="list"><div class="split controls">${filters('service', 'Service', ['All day', 'Lunch', 'Dinner'])}${finder('Search the menu', 'Find a dish or ingredient')}</div>
 ${filters('diet', 'Dietary preferences', ['All dishes', 'Vegetarian', 'Vegan'])}${results}
 <p class="fine">Preferences describe the dish as listed. Tell us about allergies before ordering. The kitchen uses shared preparation areas.</p>
 ${dishes}</div></div>
 <div class="paper" id="lunch"><section class="wrap section duo spread">${img('citrus')}<div class="stack">
 ${heading('The lunch table · ' + cash(lunch.price) + ' per person', 'Two courses at noon.', 'Choose one starter and one main from the lunch selection. Drinks and dessert are separate.')}
 <div class="lunch-line"><small>To start</small><p>${lunch.first.join(' or ')}</p></div>
 <div class="lunch-line"><small>To follow</small><p>${lunch.second.join(', or ')}</p></div>
 ${link('reserve?service=Lunch', 'Reserve for lunch', 'action', '')}</div></section></div>
 ${questions('About the menu', [policies[1], ['Do you serve the full menu at lunch?', 'Look for the lunch and dinner labels. Dishes without a service label are available at both sittings, while ingredients last.'], ['Can we order the sharing menu?', 'For groups of eight or more, choose one of the three set menus in the garden room. We’ll agree any changes before your visit.']])}
 ${closingTable()}`,
    'Browse a seasonal Italian lunch and dinner menu with prices, dietary preferences, saved dishes, recipes and the fixed-price lunch.'
  ),
  drinks: page(
    'Wine and drinks',
    `<section class="wrap section spread duo intro"><div class="stack"><small>From the bar</small><h1>By the <em>glass.</em></h1><p class="copy">A spritz before lunch, an Italian red to share with the ragù, or a pot of mint tea at the end. Ask us what we’ve opened today.</p><div class="cluster">${link('drinks#list', 'Browse drinks', 'action', 'down')}${link('menu', 'Food menu', 'textlink')}</div></div>${img('supper', true)}</section>
 <section class="paper"><div class="wrap section"><div class="split">${heading('From the pass', 'What to drink with it')}${link('menu', 'See the dishes', 'textlink')}</div>
 <div class="trio pairings">${pairings.map(([dish, drink, note, other]) => `<article class="stack"><small>${text(dish)}</small><h3>${drink}</h3><p>${note}</p><p>Or try <em>${other}</em></p></article>`).join('')}</div></div></section>
 <section class="wrap drinks section" id="list"><div class="split"><h2>Wine & drinks list</h2>${print}</div>
 ${filters('drinks', 'Drinks', ['All', ...drinks.map(([name]) => name)])}
 ${drinks.map(([title, items]) => `<section class="course" data-type="${text(title)}"><h3>${text(title)}</h3>${items.map(([name, desc, size, first, second]) => `<div class="glass"><div><h4>${text(name)}</h4><p>${text(desc)}</p></div><div><b>${cash(first)}${second ? ' / ' + cash(second) : ''}</b><p>${size}</p></div></div>`).join('')}</section>`).join('')}
 <p class="fine">Prices are in pounds. The wine list changes as bottles sell out. Ask the team for today’s vintages and ingredient details.</p></section>
 ${closingTable('Stay for <em>supper.</em>')}`,
    'Pair your food with an Italian wine, an alcohol-free house drink or coffee. See pours, bottle prices and suggestions for dinner.'
  )
};
