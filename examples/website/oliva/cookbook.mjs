import { page, link, photo, icon } from '../shared/site.mjs';
import { recipes, duration, total } from './recipes.mjs';
import { text, card, filters, finder, results, closingTable, heading, img, shelf } from './sections.mjs';

export const cookbook = {
  recipes: page(
    'From the kitchen',
    `<div class="wrap recipe-book"><header class="page-top stack"><small>Kitchen notebook · Recipes</small><h1>From the <em>kitchen</em></h1><p class="copy">Six favourites from our table, written for yours. Change the portions, take the shopping list with you and cook along at home.</p></header>
 <div class="book-tools">${filters('season', 'Season', ['All', 'Spring', 'Summer', 'Autumn', 'Winter'])}${finder('Find a recipe', 'Search recipes or ingredients')}
 <label class="quick"><input id="quick" type="checkbox"> Ready in 30 minutes</label></div>
 ${results}<h2 class="sr">Recipes by season</h2><div class="trio" id="season">${recipes.map(card).join('')}</div></div>
 <div class="paper"><section class="wrap duo spread section intro">${img('pasta')}<div class="stack">${heading('Cook’s notes', 'A menu for <em>four.</em>', 'Start the focaccia after breakfast. Set the salad out just before your guests arrive and save the last few minutes to toss the linguine.')}
 <ol class="reading">${['focaccia', 'citrus', 'linguine'].map((id, i) => `<li><span>0${i + 1}</span>${link('recipes/' + id + '?serves=4', recipes.find((r) => r.id === id).title, 'textlink')}</li>`).join('')}</ol>
 <p>Each recipe opens with quantities for four. Save the ingredient lists to take to the market.</p></div></section></div>
 ${closingTable('Rather eat <em>out?</em>')}`,
    'Discover seasonal Italian recipes with shopping lists, portion controls and printable step-by-step instructions.'
  )
};
for (const r of recipes) {
  const index = recipes.indexOf(r);
  const other = [recipes.find((x) => x.id === r.partner), ...recipes.slice(index + 1), ...recipes.slice(0, index)]
    .filter((x, i, all) => all.indexOf(x) === i)
    .slice(0, 3);
  const times = [
    ['Prepare', r.prep],
    ['Rest', r.rest],
    ['Cook', r.cook],
    ['Total', total(r)]
  ].filter(([, v]) => v);
  cookbook['recipes/' + r.id] = page(
    r.title,
    `<article class="wrap recipe section">
 <header>${photo(r.id, r.alt, true)}<div class="stack">
 ${link('recipes', 'All recipes', 'textlink', 'back')}
 <small>${r.season} · ${text(r.kind)} · ${duration(total(r))}</small><h1>${r.title}</h1><p class="copy">${r.summary}</p>
 <div class="cluster"><a href="#recipe" class="action">Jump to recipe ${icon('down')}</a><button class="textlink" id="print">Print recipe</button></div></div></header>
 <div class="duo recipe-notes"><p>${r.intro}</p><dl>${times.map(([label, n]) => `<div><dt>${label}</dt><dd>${duration(n)}</dd></div>`).join('')}</dl></div>
 <section class="duo method" id="recipe"><div><div class="ingredients stack"><h2>Ingredients</h2>
 <div class="portions"><button id="less" aria-label="Fewer servings">−</button><output id="serves" aria-live="polite">Serves 2</output><button id="more" aria-label="More servings">+</button></div>
 <ul>${r.ingredients.map(([qty, name]) => `<li><label><input type="checkbox"><span><b data-base="${qty}">${qty}</b> ${text(name)}</span></label></li>`).join('')}</ul>
 <div class="cluster"><button class="textlink" id="shopping">Save shopping list ${icon('down')}</button><button class="textlink" id="reset-recipe">Reset checks</button></div>
 <div class="tools-list"><h3>What you’ll need</h3><p>${r.tools}</p></div></div></div>
 <div class="method-body"><div class="split"><h2>Method</h2><output class="fine" id="progress">0 of ${r.steps.length} steps</output></div>
 <ol>${r.steps.map(([name, step], i) => `<li><label><input type="checkbox"><span class="step-num">${i + 1}</span><span><strong>${name}</strong>${step}</span></label></li>`).join('')}</ol>
 <div class="kitchen-note"><h3>From the stove</h3><p>${r.tip}</p></div>
 <details open><summary>A variation to try</summary><p>${r.swap}</p></details>
 <div class="split extra">${link('recipes', 'Back to recipes', 'textlink', 'back')}${link('menu', 'See the menu', 'textlink')}</div></div></section>
 </article><div class="paper">${shelf(other, 'Cook next')}</div>${closingTable()}`,
    r.summary + ' A step-by-step recipe with adjustable portions, equipment, shopping list and kitchen notes.'
  );
}
