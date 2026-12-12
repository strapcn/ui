import { page, link, photo, icon } from '../shared/site.mjs';
import { homes, money, agents, areas, listingFacts } from './properties.mjs';
import { facts, heart, close, card, header, questions, banner, buyerSteps, shelf } from './sections.mjs';

const options = (values) => values.map((v) => `<option>${v}</option>`).join('');
export const search = `<form class="search" action="@/homes" method="get">
<label>Neighbourhood<select name="area"><option value="">All Alder Bay</option>${Object.entries(areas)
  .map(([id, a]) => `<option value="${id}">${a.name}</option>`)
  .join('')}</select></label>
<label>Max price<select name="max"><option value="">Any price</option>${[400000, 550000, 600000, 800000, 900000, 1000000].map((v) => `<option value="${v}">${money(v)}</option>`).join('')}</select></label>
<label>Bedrooms<select name="beds"><option value="">Any size</option>${[1, 2, 3, 4].map((n) => `<option value="${n}">${n}+ beds</option>`).join('')}</select></label><button class="action" type="submit">Find homes ${icon('next')}</button></form>`;
const searchTools = `<div class="advanced">
<label class="field">Street or keyword<input type="search" name="term" placeholder="Try a garden or a street" maxlength="70" class="form-control"></label>
<label class="field">Home type<select name="type" class="form-select"><option value="">All types</option>${options([...new Set(homes.map((h) => h.type))])}</select></label>
<label class="field">Bathrooms<select name="baths" class="form-select"><option value="">Any number</option>${[1, 2, 3].map((n) => `<option value="${n}">${n}+ baths</option>`).join('')}</select></label>
<label class="field">Sort by<select name="sort" class="form-select"><option value="">Featured</option><option value="low">Price, low first</option><option value="high">Price, high first</option><option value="large">Largest first</option></select></label></div>
<fieldset class="amenities"><legend>Must have</legend>${[...new Set(homes.flatMap((h) => h.features))].map((label) => `<label><input type="checkbox" name="feature" value="${label}">${label}</label>`).join('')}</fieldset>`;
const browse = page(
  'Homes for sale',
  `${header('Alder Bay / Listings', 'Homes for sale', 'Search by neighbourhood, space or a feature you need. Save homes with the heart to compare them together.')}
<section class="wrap browse">${search.replace('</form>', '<details class="more-search"><summary>More filters and sorting</summary>' + searchTools + '</details></form>')}
<div class="split view-tools"><div class="cluster"><b role="status" id="count">${homes.length} homes</b><button class="under" id="reset" type="button">Reset filters</button></div>
<div class="cluster">${link('saved', 'Saved homes', 'textlink', 'heart')}<div class="filters"><button type="button" data-layout="grid" aria-pressed="true">Grid</button><button type="button" data-layout="list" aria-pressed="false">List</button></div></div></div>
<div class="trio listings" id="listings">${homes.map((h, i) => card(h, i < 3)).join('')}</div>
<div class="panel mist stack" id="no-homes" hidden><h2>No homes match that search.</h2><p>Try fewer must-haves or include another neighbourhood. You can also tell us what you’re looking for.</p><div class="cluster"><button class="action" id="show-all">Show all homes</button>${link('contact', 'Ask an agent', 'textlink')}</div></div></section>
<div class="mist">${buyerSteps}</div>${questions()}${banner()}`,
  'Find houses, cottages, apartments and townhouses in Alder Bay. Filter by space, outdoor areas, parking and more.'
);
const empty = `<div class="mist panel duo feature" id="empty"><div class="stack"><small>Your shortlist</small><h2>Which homes feel right?</h2><p>Select a heart on a listing to keep it here. Save two or more to compare costs, rooms, access and outside space.</p>${link('homes', 'Find homes')}</div>${photo('pine-living', 'Living room looking out into the cedars')}</div>`;
const saved = page(
  'Saved homes',
  `<section class="wrap section shortlist"><div class="split"><h1>Saved homes</h1>${link('homes', 'Browse homes', 'textlink')}</div>
<p id="saved-total" role="status"></p>${empty}
<div id="saved" class="listings trio">${homes.map((h) => card(h)).join('')}</div>
<div id="tools-saved" class="cluster" hidden><button class="action" id="export">${icon('down')} Download shortlist</button><button class="textlink" id="print">Print shortlist</button><button class="under" id="remove-all">Clear saved homes</button></div>
<div id="compare" hidden><h2>Compare your homes</h2><p>Scroll across to see every home. Select an address for the full listing.</p>
<div class="table-scroll" tabindex="0" role="region" aria-label="Saved home comparison"><table></table></div></div>
<div id="restore" class="cluster" hidden><span role="status"></span><button class="under">Undo</button><button id="dismiss" class="tool" aria-label="Dismiss">${icon('close')}</button></div>
</section>
<section class="mist"><div class="wrap duo section feature"><div class="stack"><small>Next steps</small><h2>Turn a list into a visit.</h2><p>Pick one home to see first. Mention the other addresses in your notes and we’ll check whether a second visit is possible on the same day.</p>${link('viewing', 'Plan a viewing')}</div><div class="stack"><h3>Take a second look</h3><p>Compare the entrance, parking and storage as well as the living space. A walk around the block can reveal which routes you’ll use every day.</p>${link('walks', 'Explore neighbourhood walks', 'textlink')}</div></div></section>${questions()}`,
  'Keep a shortlist of properties, compare them side by side and save the details to take on tour.'
);

function gallery(h) {
  const photos = [
    [h.key, 'Exterior', h.alt],
    ...h.gallery.map(([key, caption, alt]) => [h.key + '-' + key, caption, alt])
  ];
  return `<div class="gallery"><div class="frames">${photos.map(([key, title, alt], i) => `<button type="button" data-image="${i}" aria-label="Enlarge ${title.toLowerCase()}">${photo(key, alt, true)}<span>${title} ${icon('up')}</span></button>`).join('')}</div>
 <dialog id="lightbox" aria-label="Property photographs">${close('photos')}<div class="photo-stage">${photos.map(([key, label, alt], i) => `<figure ${i ? 'hidden' : ''}>${photo(key, alt)}<figcaption>${label} · ${alt}</figcaption></figure>`).join('')}</div>
 <div class="cluster"><button class="tool" aria-label="Previous photograph" id="previous">${icon('back')}</button><output id="frame-number"></output><button class="tool" aria-label="Next photograph" id="next">${icon('next')}</button></div></dialog></div>`;
}
export const tour = (h) => 'viewing?property=' + encodeURIComponent(h.address);
function property(h) {
  const a = areas[h.area],
    agent = agents[h.agent];
  const similar = homes
    .filter((p) => p !== h)
    .sort(
      (x, y) =>
        Number(y.area === h.area) - Number(x.area === h.area) ||
        Math.abs(x.price - h.price) - Math.abs(y.price - h.price)
    )
    .slice(0, 3);
  return page(
    h.address,
    `<section class="wrap property" data-home="${h.key}">
 <div class="split crumbs">${link('homes', 'All homes', 'textlink', 'back')}<div class="cluster"><button class="textlink" id="sheet">${icon('down')} Property details</button>${heart(h)}</div></div>
 ${gallery(h)}
 <div class="property-title split"><div class="stack"><small>For sale / ${a.name} / ${h.type}</small><h1>${h.address}</h1>${facts(h)}</div><div class="stack"><h2>${money(h.price)}</h2>${link(tour(h), 'Request a viewing')}</div></div>
 <div class="details-grid"><div class="stack"><h2>Inside the home</h2><p class="copy">${h.detail}</p><div class="tokens">${h.features.map((t) => `<span>${t}</span>`).join('')}</div>
 <dl class="specs">${listingFacts(h)
   .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
   .join('')}</dl>
 <div class="room-notes stack">${h.notes.map(([name, note]) => `<section><h3>${name}</h3><p>${note}</p></section>`).join('')}</div></div>
 <aside class="panel mist stack"><small>At your viewing</small><h3>What to look for</h3><p>${h.focus}</p><hr><b>${agent.name}</b><p>${agent.role} · Hearth</p><p>In person or by live video. We confirm access and timing with the owner.</p>${link(tour(h), 'Choose a time')}${link('contact?home=' + h.key, 'Ask a question', 'textlink')}</aside></div></section>
 <div class="mist"><section class="wrap section duo feature">${photo(h.area, a.image)}<div class="stack"><small>${icon('pin')} Around the corner</small><h2>${a.name}</h2><p>${a.intro}</p><p>${a.note}</p><div class="cluster">${link('neighbourhoods/' + h.area, 'Area guide')}${link('walks/' + h.area, 'Take the walk', 'textlink')}</div></div></section></div>
 ${shelf(similar, 'More homes to explore')}<div class="mist">${questions()}</div>`,
    h.detail
  );
}
export const listingPages = {
  homes: browse,
  saved,
  ...Object.fromEntries(homes.map((h) => ['homes/' + h.key, property(h)]))
};
