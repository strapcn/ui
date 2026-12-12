import { link, icon, photo, page } from '../shared/site.mjs';
import { services } from './studio.mjs';
import { shot, quote, intro, ask, answers, tags, checklist } from './parts.mjs';

export const projects = [
  {
    key: 'court',
    light: 'Shade',
    cost: '£6,000–£8,000',
    season: 'spring',
    detail: 'fern',
    caption: 'A low layer of woodruff softens the edge where the ferns meet the brick.',
    trade:
      'Most of the spend went on lifting concrete by hand, preparing the base and laying pale stone. The old walls stayed. The bench was made in two sections so it would fit through the kitchen door.',
    care: 'For the first spring we checked the soil beneath the canopy after rain. The wall casts a long shadow and the area beside it often stays dry. Once the woodruff knitted together we trimmed it away from the seat.',
    scope: 'Paving, bench and planting',
    id: 'courtyard',
    title: 'A courtyard in the shade',
    place: 'Clifton',
    size: '24 m²',
    duration: '9 days',
    date: '18 May 2026',
    service: 'Landscaping',
    before: 'Small brick courtyard with a cracked concrete floor and an old bench',
    after: 'Ferns around timber seating and pale paving in a brick courtyard',
    intro:
      'The walls made this little room behind a terrace wonderfully private. They also kept it in deep shade until lunchtime. Our brief was a quiet place to have coffee under the trees.',
    issue:
      'Standing at the kitchen window, we could see every paving joint at once. It made the garden feel shorter. We lifted the concrete in sections and kept the brickwork, right down to the moss in the joints.',
    idea: 'We staggered pale stone slabs to catch the afternoon light. The gaps lead the eye from the kitchen to a deep timber bench. Planting comes right up to the seat, leaving room for two mugs on the end.',
    plants: [
      ['Hart’s tongue fern', 'Glossy leaves all winter'],
      ['Japanese forest grass', 'Soft edges along the path'],
      ['Sweet woodruff', 'White flowers in May']
    ],
    note: 'We left the bottom course of brick visible. That thin line still tells you where the wall meets the ground.'
  },
  {
    key: 'lawn',
    light: 'Sun',
    cost: '£3,000–£4,500',
    season: 'summer',
    detail: 'summer',
    caption: 'Strong pink flowers break through the pale tips of the grasses in late summer.',
    trade:
      'Keeping the lawn and the shed freed up money for deeper beds. We divided some old cranesbills and bought the grasses in small pots. The two pockets at the path bends received the larger plants.',
    care: 'The family mows the centre line, then takes a slower second pass around the bends. We returned at the end of summer to mark gaps for spring bulbs and check the width of the path.',
    scope: 'Border layout and planting',
    id: 'long-garden',
    title: 'A new path through the flowers',
    place: 'Redland',
    size: '86 m²',
    duration: '3 days',
    date: '9 July 2026',
    service: 'Planting',
    before: 'A plain lawn and bare borders in a long fenced garden',
    after: 'A curving lawn between purple and pink flowers leading to a timber shed',
    intro:
      'From the back door the family could see straight to the shed. They wanted the children to have a reason to stop along the way.',
    issue:
      'The fastest route cut straight across the grass. By October it was a stripe of mud. We followed the family for an afternoon and marked where they actually walked.',
    idea: 'The new grass path bends around two pockets of flowers. A low opening in the first bed lets you step through to a reading seat. At the second bend the plants are tall enough to hide the end of the garden.',
    plants: [
      ['Woodland sage', 'Violet spires in June'],
      ['Feather grass', 'Movement in the breeze'],
      ['Cranesbill', 'Ground cover by the gate']
    ],
    note: 'At the first bend we tried three different curves with a garden hose. A few inches made all the difference to the view from the house.'
  },
  {
    key: 'terrace',
    id: 'sunny-steps',
    title: 'A table on the slope',
    place: 'Southville',
    size: '42 m²',
    duration: '18 days',
    date: '6 August 2026',
    service: 'Landscaping',
    scope: 'Terracing, steps and gravel',
    cost: '£12,000–£16,000',
    season: 'winter',
    light: 'Sun',
    detail: 'plans',
    before: 'A steep grassy bank above old concrete paving between timber fences',
    after: 'A green breakfast table below planted limestone terraces and three wide steps',
    intro:
      'The owners had a set of folding chairs but nowhere flat enough to open them. A steep bank rose from a patch of concrete to the back fence. The best morning light fell right beside the kitchen.',
    issue:
      'We carried the table outside and drew a circle round it, then drew another with both chairs pulled out. The second circle ran well into the bank. Putting the steps down the middle would have taken the last corner of sun.',
    idea: 'Two low changes in level made room for a gravel breakfast spot. We pushed the broad steps to the right, repeated the honey tones of the local stone and let the planting drift over the edges.',
    trade:
      'Moving earth through a narrow passage and building the two levels accounted for most of the budget. Keeping the timber screens saved a second delivery and left room for larger pots of sage.',
    care: 'In the first summer we checked the pockets closest to the stone after warm days. The family keeps a small hand broom by the back door and draws stray gravel back from the steps.',
    plants: [
      ['Woodland sage', 'Long purple flower spikes'],
      ['Thyme', 'A scented edge above the gravel'],
      ['Geum', 'Apricot flowers above the stone']
    ],
    note: 'A chair needs a little more garden than you think. We drew the plan around the moment someone stands up.',
    caption: 'Testing the footprint on paper before marking the dining area at full size.'
  },
  {
    key: 'orchard',
    id: 'orchard',
    title: 'The path under the apple tree',
    place: 'Long Ashton',
    size: '210 m²',
    duration: '2 weeks',
    date: '27 May 2026',
    service: 'Garden design',
    scope: 'Measured plan and meadow layout',
    cost: '£1,200–£1,600',
    season: 'autumn',
    light: 'Mixed light',
    detail: 'winter',
    before: 'Short, uniformly cut lawn beneath an old apple tree',
    after: 'A winding mown path, wildflowers and a bench under the old apple tree',
    intro:
      'A lovely old apple tree stood in the middle of a long afternoon’s mowing. The family wanted to spend more time underneath it and less time walking a mower in straight lines.',
    issue:
      'There were two destinations, a side gate and a favourite patch of shade. A direct line joined neither comfortably. A narrow strip by the wall stayed cool even in July, while the open centre dried quickly.',
    idea: 'We marked two curving routes and tested them for a month. The family mowed only the paths, a strip along the wall and the space around a new bench. In autumn we marked pockets for meadow plugs in the longer grass.',
    trade:
      'This was a design commission. The fee covered the survey, a scale plan, a mowing pattern and a planting schedule. The family sourced the bench and plants separately and took on the work in stages.',
    care: 'We walked the paths again in May. At the fork we widened the inner curve by one mower width, just enough to let two people walk together. We marked the main meadow cut in the family’s garden calendar.',
    plants: [
      ['Oxeye daisy', 'Bright white flowers in the longer grass'],
      ['Meadow buttercup', 'Small flashes of yellow'],
      ['Red fescue', 'Fine texture under the trees']
    ],
    note: 'We moved the bench twice. The winning spot was the only one with a view all the way through the gate.',
    caption: 'Some stems can stay standing through winter, so the view from the bench changes with the frost.'
  }
];
export const garden = (id) => projects.find((p) => p.id === id);
export function comparison(p, eager = false) {
  return `<figure class="compare">${photo(p.key, p.after, eager)}${photo(p.key + '-old', p.before, eager)}
 <span>Before</span><span>After</span><div aria-hidden="true">↔</div>
 <input type="range" min="0" max="100" value="38" aria-label="Compare before and after planting"></figure>
 <div class="slider-actions"><button data-view="100" type="button">Before</button><button data-view="38" type="button">Compare</button><button data-view="0" type="button">After</button></div>`;
}
export function prints(p, priority = false) {
  return `<div class="prints">${photo(p.key, p.after, priority)}<figure>${photo(p.key + '-old', p.before)}<figcaption>Before</figcaption></figure></div>`;
}
export const featured = (p, tag = 'Garden stories', compare = false) =>
  `<section class="wrap section duo feature highlight"><div>${compare ? comparison(p) : prints(p)}</div><div class="stack"><small>${tag} / ${p.place}</small><h2>${p.title}</h2><p>${p.intro}</p><div class="factline">${p.size} <span>·</span> ${p.light} <span>·</span> ${p.service}</div>${link('gardens/' + p.id, 'Tour this garden', 'action', 'up')}</div></section>`;

const gardens = page(
  'Garden stories',
  `${intro('Our project diary', 'Garden stories', 'Step inside four Bristol and North Somerset gardens. Compare the starting point with the finished space, see how the budget was spent and take home a planting list.')}
 <div class="wrap gallery" id="gardens"><div class="split">${tags([
   ['', 'All gardens'],
   ['Shade', 'Shade'],
   ['Sun', 'Sun'],
   ['Mixed light', 'Mixed light']
 ])}<label class="field">Garden size<select class="form-select" id="garden-size"><option value="">Any size</option><option value="small">Under 30 m²</option><option value="medium">30–80 m²</option><option value="large">Over 80 m²</option></select></label></div>
 <output id="garden-count">4 gardens</output><div id="empty-gardens" hidden class="panel sage"><h3>No garden matches both choices.</h3><button class="textlink" type="button" id="reset-gardens">See every garden ${icon('next')}</button></div>
 ${projects.map((p, i) => `<a class="story" data-light="${p.light}" data-size="${parseInt(p.size) < 30 ? 'small' : parseInt(p.size) > 80 ? 'large' : 'medium'}" href="@/gardens/${p.id}">${prints(p, i === 0)}<div class="stack"><small>${p.place} · ${p.size} &nbsp; / &nbsp; ${p.light}</small><h2>${p.title}</h2><p>${p.intro}</p><b>${p.scope} · ${p.cost}</b><span class="textlink">Tour this garden ${icon('up')}</span></div></a>`).join('')}</div>
 <div class="sage">${answers(undefined, 'Planning something similar?')}</div>${ask}`,
  'Visit four local garden transformations with before and after photographs, project costs and planting lists.'
);
export const gardenPages = { gardens };
for (const [i, p] of projects.entries()) {
  const service = services.find((s) => s.title === p.service);
  gardenPages['gardens/' + p.id] = page(
    p.title,
    `<article class="wrap diary"><div class="split">${link('gardens', 'Garden stories', 'textlink', 'back')}<small>${p.date} · Team Fern</small></div>
 <h1>${p.title}</h1><p class="hint">${p.place} &nbsp; / &nbsp; ${p.size} &nbsp; / &nbsp; ${p.light}</p>
 ${comparison(p, true)}<p class="hint">Drag the handle or use the arrow keys to compare both views.</p>
 <dl class="facts">${[
   ['Brief', p.scope],
   ['Project time', p.duration],
   ['Project budget', p.cost]
 ]
   .map(([name, item]) => `<div><dt>${name}</dt><dd>${item}</dd></div>`)
   .join('')}</dl>
 <div class="feature-text"><div class="prose"><p class="copy">${p.intro}</p><h2>What we found</h2><p>${p.issue}</p><h2>The new layout</h2><p>${p.idea}</p><blockquote>“${p.note}”</blockquote><h2>Where the money went</h2><p>${p.trade}</p><figure>${shot(p.detail)}<figcaption>${p.caption}</figcaption></figure><h2>After the first season</h2><p>${p.care}</p><p>${link('journal/' + p.season, 'Read our ' + p.season + ' notes', 'textlink')}</p></div>
 <aside class="sage stack"><small>${p.place} / Plant palette</small><h3>Planting list</h3>${p.plants.map(([name, why]) => `<div><strong>${name}</strong><p>${why}</p></div>`).join('')}
 <button class="textlink" type="button" data-plants>${icon('down')} Save plant list</button>${quote(p.service, 'Ask about ' + p.service.toLowerCase(), 'textlink', p.id)}${link('services/' + service.id, 'Service details', 'more', '')}</aside></div></article>
 <div class="sage">${featured(projects[(i + 1) % projects.length], 'Next garden')}</div>${ask}`,
    p.intro
  );
}
