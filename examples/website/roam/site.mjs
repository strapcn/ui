import { website, mark, icon, link, photo, page } from '../shared/site.mjs';
import { products, store, fit, colors } from './catalogue.mjs';
import {
  landscape,
  filters,
  groups,
  shelf,
  card,
  title,
  service,
  save,
  kits,
  helpSection,
  workshop,
  details,
  common,
  close,
  spotlight
} from './sections.mjs';
import { journalPages, latest, notes } from './journal.mjs';
import { supportPages } from './support.mjs';
import { orderPages } from './orders.mjs';
export const logo = mark('<path fill="currentColor" d="M0 39 17 7l6 11-11 21zm17 0L34 7l14 32H36l-3-10-5 10z"/>');
const home = page(
  'Roam',
  `<section class="campaign"><div class="pitch"><small>Field collection / 01</small><h1>Out for the day.</h1><p>Light layers and trail packs, designed in the Scottish Highlands.</p>${link('shop', 'Shop the collection', 'action', 'up')}</div>${landscape('trail', true)}</section>
${service}${shelf(['ridge', 'drift', 'glen', 'burn'], 'Trail essentials.', 'shop', 'Shop all gear')}
<div class="paths">${[
    ['moorland', 'Packs', 'Built to carry.'],
    ['mist', 'Apparel', 'Layer up.']
  ]
    .map(
      ([image, group, label]) =>
        `<a href="@/shop?category=${group}">${landscape(image)}<div><small>Shop ${group}</small><h2>${label} ${icon('up')}</h2></div></a>`
    )
    .join('')}</div>
${kits}${latest}${workshop}${helpSection}`,
  'Shop trail packs, outdoor clothing and everyday equipment from Inverness. Compare weights, find your size and read field tests.'
);
const options = (items) => items.map((v) => `<option>${v}</option>`).join('');
const shopTools = `<div class="stack" id="browse"><div class="between">${filters([['', 'All gear'], ...groups.map((g) => [g, g])])}<button class="under" id="reset">Clear filters</button></div>
<div class="search-grid">
<label class="field">Find gear<input type="search" class="form-control" placeholder="Search by name, use or material" id="search"></label>
<label class="field">Budget<select id="budget" class="form-select"><option value="">Any price</option>${[40, 75, 100].map((v) => `<option value="${v}">Up to £${v}</option>`).join('')}</select></label>
<label class="field">Clothing size<select id="sizing" class="form-select"><option value="">All sizes</option>${options(fit.map((r) => r[0]))}</select></label>
<label class="field">Sort by<select id="sort" class="form-select"><option value="">Featured</option><option value="low">Lowest price</option><option value="high">Highest price</option><option value="light">Lightest first</option></select></label></div>
<div class="between"><span role="status" id="matches"></span><label class="choice-row"><input type="checkbox" id="available">In stock only</label></div></div>`;
function catalogue(saved) {
  return `<div class="wrap collection">${saved ? '' : shopTools}
<div class="shelf" id="shelf">${products.map((p, i) => card(p, true, i < 4)).join('')}</div>
<div hidden class="stack panel" id="no-results">${saved ? `<h2>Start a shortlist.</h2><p>Tap the heart on a product or save a complete kit to see it here.</p>${link('shop', 'Find gear')}` : '<h2>No gear matches those filters.</h2><p>Try another size, price or keyword.</p><button class="action" id="show-all">Show all gear</button>'}</div>
<div hidden id="tray" class="between"><span role="status" id="compare-count"></span><div class="cluster"><button id="remove-all" class="under">Clear</button><button id="compare" class="action" disabled>Compare gear ${icon('next')}</button></div></div>
<dialog aria-labelledby="comparison-title" id="comparison">${close('comparison')}<h2 id="comparison-title">Side by side.</h2><div class="table-wrap" tabindex="0" role="region" aria-label="Product comparison"><table></table></div></dialog></div>`;
}
const shop = page(
  'Shop all gear',
  `${title('Shop / Field collection', 'All gear.')}${catalogue(false)}${kits}${helpSection}`,
  'Shop packs, clothing and accessories. Filter by fit, price and availability or compare gear side by side.'
);
const saved = page(
  'Saved gear',
  `${title('Your shortlist', 'Saved gear.', 'Compare up to three items. Choose a colour and size on the product page before adding to your bag.')}${catalogue(true)}${kits}${service}`
);
function detail(p) {
  const story = notes.find((n) => n.id === p.story);
  const apparel = p.sizes.length > 1;
  const image = photo(p.id, p.name + ' in ' + p.colors[0], true);
  return page(
    p.name,
    `<section class="wrap product-page">
 <div class="cluster crumbs">${link('shop', 'Shop all', 'textlink', 'back')} / ${link('shop?category=' + p.group, p.group, 'textlink', '')} / ${p.name}</div>
 <div class="buy"><div class="gallery"><button class="enlarge" type="button" aria-label="Enlarge product photo">${image}<span>Zoom ${icon('up')}</span></button><dialog id="zoom" aria-label="Enlarged product photo">${close('photo')}${image}</dialog></div>
 <div class="stack selection"><small>${p.group} / ${p.weight} g</small><div class="between"><h1>${p.name}</h1>${save(p)}</div><h3>£${p.price}</h3><p class="copy">${p.intro}</p>
 <form class="stack" method="dialog" data-product="${p.id}">
 <div class="pair"><label class="field"><span class="tones"><i class="swatch" style="--tone:${colors[p.colors[0]]}"></i>Colour</span><select class="form-select" name="colour">${options(p.colors)}</select></label>
 <label class="field">${apparel ? 'Size' : p.sizes[0] === 'One size' ? 'Fit' : 'Capacity'}<select class="form-select" name="size">${options(p.sizes)}</select></label></div>
 <div class="between"><span id="stock" role="status"></span>${apparel ? link('size-guide', 'Size guide', 'under', '') : '<a class="under" href="#fit">Measurements</a>'}</div>
 <div class="purchase"><label class="field">Quantity<select name="quantity" class="form-select">${options([1])}</select></label><button type="submit" class="action">Add to bag ${icon('bag')}</button></div>
 <div id="added" role="status" hidden><div class="between"><b></b>${link('bag', 'Review bag', 'textlink')}</div></div>
 </form><div class="delivery-line">${icon('tick')} Free standard UK delivery · ${store.returnDays}-day returns</div></div></div>
 </section>
 <section class="wrap section ruled duo"><div class="stack"><small>The details / ${p.purpose}</small><h2>Inside the design.</h2>${p.features.map(([h, t]) => `<div class="point"><h3>${h}</h3><p>${t}</p></div>`).join('')}</div>
 <div class="panel stack" id="fit"><h3>Specs & fit</h3><dl>${[
   ['Material', p.material],
   ['Weight', p.weight + ' g'],
   ['Fit & dimensions', p.fit],
   ['Sizes', p.sizes.join(' / ')]
 ]
   .map(([a, b]) => `<div class="between"><dt>${a}</dt><dd>${b}</dd></div>`)
   .join('')}</dl><p>${p.sizeNote}</p>${link('size-guide', 'How to measure', 'textlink')}</div></section>
 ${spotlight(story.photo, story.tag + ' / ' + story.place, story.title, story.intro, 'journal/' + story.id, 'Read the story')}
 <section class="wrap section duo"><div class="stack"><small>After the walk</small><h2>Care & upkeep.</h2><p>${p.care}</p>${link('care', 'Workshop advice', 'textlink')}</div><div>${details(common)}</div></section>
 <div class="tinted">${shelf(p.partners, 'Goes well with.')}</div>`,
    p.intro
  );
}
const pages = {
  '': home,
  shop,
  ...Object.fromEntries(products.map((p) => ['shop/' + p.id, detail(p)])),
  saved,
  ...orderPages,
  ...journalPages,
  ...supportPages
};
const catalog = JSON.stringify({
  store,
  fit,
  colors,
  products: products.map(({ id, name, group, weight, price, colors, sizes, stock, material, fit, purpose }) => ({
    id,
    name,
    group,
    weight,
    price,
    colors,
    sizes,
    stock,
    material,
    fit,
    purpose
  }))
}).replaceAll('<', '\\u003c');
const footer = `<nav aria-label="Customer support">${[
  ['size-guide', 'Size guide'],
  ['care', 'Care & repairs'],
  ['help#delivery', 'Delivery & returns'],
  ['orders', 'Order status'],
  ['help#contact', 'Contact us']
]
  .map(([url, label]) => link(url, label, '', ''))
  .join('')}</nav>
 <nav aria-label="Personal">${link('saved', 'Saved gear', '', '')}${link('help#privacy', 'Privacy', '', '')}${link('shop?category=Accessories', 'Accessories', '', '')}</nav>
 <script type="application/json" id="catalog">${catalog}</script><script src="@root/basket.js"></script>`;
export default {
  ...website({
    slug: 'roam',
    name: store.name,
    logo,
    description: home.description,
    tagline: 'Outdoor equipment · ' + store.base,
    nav: {
      shop: 'Shop all',
      'shop?category=Packs': 'Packs',
      'shop?category=Apparel': 'Apparel',
      journal: 'Field tests',
      about: 'About',
      help: 'Help'
    },
    cta: ['bag', 'Bag', 'action', 'bag'],
    tools: `<a class="tool" href="@/saved" aria-label="Saved gear">${icon('heart')}</a><output id="items" aria-label="Items in bag">0</output>`,
    blogIndex: 'journal',
    phonePage: 'shop/',
    pages,
    footer,
    extraFiles: ['basket.js']
  }),
  archiveModules: [
    'site.mjs',
    'catalogue.mjs',
    'sections.mjs',
    'journal.mjs',
    'support.mjs',
    'orders.mjs',
    'build.mjs',
    'server.mjs'
  ]
};
