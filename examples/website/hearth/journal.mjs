import { link, icon, page, photo } from '../shared/site.mjs';
import { areas, homes, money } from './properties.mjs';
import { header, heading, shelf, steps, banner } from './sections.mjs';
const walks = {
  wood: {
    area: 'wood',
    tag: 'Under the evergreens',
    time: '35 min',
    distance: '1.6 mi',
    date: '21 June 2026',
    terrain: 'Pavement and woodland trail',
    by: 'June Ito',
    image: 'wood',
    alt: areas.wood.image,
    description:
      'A leafy loop from the bakery to the old water tower, with a stop among the pear trees on the way back.',
    intro:
      'You can walk the length of Lilac Street without seeing much of the hill behind it. The roofs are low, the maples are broad and, in summer, one hydrangea seems to run straight into the next. The paths between the houses tell a different story.',
    timing:
      'Start on Lilac Street in the morning. The bakery faces east and the tower catches a little light through the branches. The trail is unpaved and the last stretch has steps.',
    stops: [
      [
        'Start on Lilac Street',
        'Pick up a cardamom bun at the corner bakery. From the bench outside, look along the porches. A row of steps brings most of the living rooms just above the level of the pavement.',
        'Follow the low white fence towards Pine Loop. Halfway along, the clipped gardens open out and you can see the line where the older cottages give way to the trees.'
      ],
      [
        'Take the cedar trail',
        'At the end of Pine Loop, turn onto the woodland path. The road drops away behind you almost at once. Even in June, a few damp patches linger where the roots cross the trail.',
        'Stay on the main path to the water tower. From the steps beside it you can pick out three different roof lines below. The first belongs to the cottages, then come the sheds and the old orchard store.'
      ],
      [
        'Return through the orchard',
        'Turn south at the timber rail and follow the garden boundary downhill. A narrow gate opens onto the public lane beside the orchard. On Sundays there’s a book swap under the pear tree.',
        'Continue down Pear Lane to the bakery. If you’re comparing homes on the upper loop, try walking back up by road. The extra bend gives you a better idea of the journey home with shopping.'
      ]
    ],
    coords: [
      [20, 73],
      [40, 25],
      [78, 52]
    ],
    takeaway:
      'A house on the map may look close to the bakery. Check whether that distance assumes a cut through the orchard or the trail.'
  },
  quay: {
    area: 'quay',
    tag: 'A morning on the water',
    time: '25 min',
    distance: '1.1 mi',
    date: '5 May 2026',
    terrain: 'Boardwalk with a stepped return',
    by: 'Theo Brooks',
    image: 'quay',
    alt: areas.quay.image,
    description:
      'Follow the waterfront from the former paper mill to the end of the public pier. Go early for the fishing boats.',
    intro:
      'At eight in the morning the sound that carries furthest along Mill Lane is the clatter of a trolley on the boards. Ten minutes later the café turns its chairs towards the sun. These few blocks change character several times before lunch.',
    timing:
      'Meet at the brick arch on Mill Lane. The boardwalk is level along the water. The market return uses stone steps. Retrace the boardwalk if you prefer to avoid them.',
    stops: [
      [
        'Meet at the mill',
        'Begin beneath the brick archway on Mill Lane. The old paper store is now a ceramics studio. Tall windows reflect the boats coming in, so the first glimpse of the harbour is actually behind you.',
        'Walk round the corner into the courtyard. Compare the sound here with the loading area at the front of the mill. The two sides of one building can feel like separate streets.'
      ],
      [
        'Follow the blue rail',
        'Head towards the dock and take the boardwalk past a line of low sheds. Halfway along, the water opens up at the floating platform where the rowing club meets.',
        'Look back at the first floor of the mill. Those tall windows and deep brick reveals are what give the apartments their broad window seats. Beyond them, the houses step up Cove Rise.'
      ],
      [
        'Look back from the pier',
        'The last bench faces west towards the little white houses above the bay. Wait a minute and you can often trace the ferry by the line of light behind it.',
        'Take the stone steps back through the covered market for lunch, or follow the blue rail back to the mill. From the upper landing you get a good sense of the climb home from the water.'
      ]
    ],
    coords: [
      [18, 20],
      [50, 48],
      [80, 68]
    ],
    takeaway:
      'Try one route through the courtyard and another along the dock. The distance is similar but the street noise and exposure to the wind are quite different.'
  },
  point: {
    area: 'point',
    tag: 'The long way to the lookout',
    time: '45 min',
    distance: '2.2 mi',
    date: '14 September 2026',
    terrain: 'Gravel path and gentle rises',
    by: 'June Ito',
    image: 'point',
    alt: areas.point.image,
    description:
      'A walk from the small green on Maple Row to an open bench above the ferry crossing, returning through a stand of shore pines.',
    intro:
      'The first time I walked to the lookout I missed the entrance. The wide road curves towards the centre of town while the path carries straight on between two low hedges. It takes only a minute to leave the roofs behind.',
    timing:
      'Start at Maple Green in the late afternoon and leave time to come back in daylight. The path is exposed beyond the hedge and the surface changes from paving to loose gravel.',
    stops: [
      [
        'Begin at Maple Green',
        'Start on the kiosk side of the lawn. Look across to the painted porches and the little side lanes running between the houses. Most of the parking sits behind those lanes.',
        'Walk towards the maples at the far corner. At the bend in the road take the narrower public path alongside the hedge. The ground rises for a short stretch.'
      ],
      [
        'Follow the pines',
        'A row of shore pines marks the end of the sheltered section. Through the trunks you can see the ferry moving parallel to the path. Continue on the gravel as it curves inland.',
        'There are two benches here. The first looks towards town and catches the afternoon sun. At the second the trees fall away and the full width of the inlet comes into view.'
      ],
      [
        'Pause above the crossing',
        'From the lookout you can see where the ferry turns and the headland narrows. Follow the path back to the inland junction and turn along the public lane behind the pines.',
        'Stay on the lane until the porches come back into view. Finish at the green. On the return, notice where the breeze drops and the sounds from the road take over.'
      ]
    ],
    coords: [
      [16, 73],
      [38, 44],
      [67, 19]
    ],
    takeaway:
      'See how the breeze changes between the bluff and Maple Row. Check outdoor seating in both places around the time you’d use it.'
  },
  market: {
    area: 'quay',
    tag: 'Behind the market doors',
    time: '20 min',
    distance: '0.8 mi',
    date: '8 November 2026',
    terrain: 'Paved streets and one staircase',
    by: 'Elena Reed',
    image: 'mill',
    alt: 'Tall arched windows and street-level studios in the old mill',
    description:
      'A short, sheltered circuit through the mill courtyards and covered stalls, with an uphill detour for a view of the roofs.',
    intro:
      'The most useful route through Old Quay on a rainy day starts a block back from the water. The awnings almost meet along the first stretch of Mill Lane. A series of archways then links the workshops to the market.',
    timing:
      'Start at the northern end of Mill Lane before lunch. The covered passage follows market opening hours. The outside pavement runs parallel to it.',
    stops: [
      [
        'Find the old loading doors',
        'From the corner, follow the square panes of the old factory windows. Some of the loading doors have become studio entrances. The broadest opening leads into a small paved court.',
        'Look up at the iron beam over the arch. It runs the depth of the building and marks the line where paper rolls once came in from the wharf.'
      ],
      [
        'Cross the covered market',
        'Follow the public passage to the bright end of the court. The first stall has flowers, then come baskets of produce and a counter with a handful of stools.',
        'Walk the length of the hall and turn at the clock. The entrance on this side is a little higher than the one you came through. Look back for a framed view of the water.'
      ],
      [
        'Return by the upper lane',
        'Take the short staircase to the lane behind the market. There is just enough space at the landing to see across the metal roofs and down to the pier.',
        'Follow the upper lane back towards the mill and take the sloping pavement down to the start. It is a useful second route when the passage is closed.'
      ]
    ],
    coords: [
      [17, 32],
      [43, 18],
      [69, 39]
    ],
    takeaway:
      'Try the route again after the market closes. Decide whether you prefer a front door by the activity or a room facing the courtyard.'
  }
};
function map(w) {
  const isWood = w.area === 'wood';
  const polyline = w.coords.map(([x, y]) => [x * 6, y * 4].join(',')).join(' ');
  return `<div class="plan ${isWood ? 'wood' : 'quay'}"><svg aria-hidden="true" viewBox="0 0 600 400">
 <path fill="#b3d1ae" d="M0 0h${isWood ? 360 : w.area === 'point' ? 255 : 130}v145H0zM373 130h150v92H373zM140 272h192v128H140z"/>
 <path stroke="#fffdfa" stroke-width="12" fill="none" d="M-5 45h230l90 60h300M0 175h235l60 60h330M-5 280h217l68 66h350M70 0v460M180 -20v440M365 -20v430M480 0v430M570 0v460"/>
 <path fill="#94c4d9" d="${isWood ? 'M620-60Q520 80 574 160T532 440H630Z' : w.area === 'point' ? 'M430 -25L488 100Q530 300 115 400H610V-25Z' : 'M-20 195Q170 380 335 310T620 272V440H-20Z'}"/>
 <polyline points="${polyline}" fill="none" stroke="#145493" stroke-width="6" stroke-dasharray="10 7"/></svg>
 ${w.coords.map(([x, y], i) => `<a href="#stop-${i}" style="left:${x}%;top:${y}%" aria-label="Stop ${i + 1}, ${w.stops[i][0]}">${i + 1}</a>`).join('')}</div>`;
}

const areaHomes = (id) => homes.filter((h) => h.area === id);
function areaImage(id, priority = false) {
  return photo(id, areas[id].image, priority);
}
function walkCard(id, w) {
  return `<article class="walk-card" data-walk="${w.area}"><div>${map(w).replaceAll('#stop-', '@/walks/' + id + '#stop-')}</div><div class="stack"><small>${areas[w.area].name} / ${w.time} · ${w.distance}</small><h2>${link('walks/' + id, w.tag, 'walk-title', 'up')}</h2><p>${w.description}</p><span>${w.terrain}</span></div></article>`;
}
export const journalFeature = `<div class="mist"><div class="wrap section duo feature">${map(walks.quay).replaceAll('#stop-', '@/walks/quay#stop-')}<div class="stack"><small>Neighbourhood walks / Old Quay</small><h2>${walks.quay.tag}</h2><p>${walks.quay.description}</p><p>${icon('clock')} 25 min · 1.1 mi · Three stops</p><div class="cluster">${link('walks/quay', 'Follow the route')}${link('walks', 'All walks', 'textlink')}</div></div></div></div>`;
const journal = page(
  'Neighbourhood walks',
  `${header('The Alder Bay journal', 'Neighbourhood walks', 'Four self-guided walks by the Hearth team. Choose a route or jump straight to a numbered stop on a sketch map. Times are for walking, with stops to add as you please.')}
 <div class="wrap walk-index"><div class="split"><div class="filters" id="walk-filters">${[['', 'All routes'], ...Object.entries(areas).map(([k, a]) => [k, a.name])].map(([id, name]) => `<button type="button" data-area="${id}" aria-pressed="${!id}">${name}</button>`).join('')}</div><output id="walk-count">4 walks</output></div><div class="duo walks">${Object.entries(
   walks
 )
   .map(([id, w]) => walkCard(id, w))
   .join('')}</div></div>
 <div class="mist"><section class="wrap duo section feature">${areaImage('point')}<div class="stack"><small>Planning a move</small><h2>See a street twice.</h2><p>Walk it once when you have time to stop, and again at the hour you would usually come home. Take notes about entrances, shade, sound and the route to your everyday stops.</p>${link('neighbourhoods', 'Compare neighbourhoods', 'textlink')}</div></section></div>`,
  'Explore walking routes around three Alder Bay neighbourhoods with illustrated maps, local notes and nearby homes.'
);
const neighbourhoods = page(
  'Neighbourhoods',
  `${header('Local guides / Alder Bay', 'Which part of the bay?', 'From the paths under the cedars to the old waterfront, compare the homes, streets and everyday stops in three corners of town.')}
<div class="wrap districts">${Object.entries(areas)
    .map(([id, a], i) => {
      const listings = areaHomes(id),
        prices = listings.map((h) => h.price);
      return `<section class="duo feature">${areaImage(id, i === 0)}<div class="stack"><small>0${i + 1} / ${a.label}</small><h2>${a.name}</h2><p class="copy">${a.intro}</p><p>${a.homes}</p><b>${listings.length} current listings · ${money(Math.min(...prices))}–${money(Math.max(...prices))}</b><div class="cluster">${link('neighbourhoods/' + id, 'Explore ' + a.name)}${link('homes?area=' + id, 'See homes', 'textlink')}</div></div></section>`;
    })
    .join('')}</div>${journalFeature}${banner()}`
);
export const localPages = { walks: journal, neighbourhoods };
for (const [id, a] of Object.entries(areas)) {
  const route = walks[id];
  localPages['neighbourhoods/' + id] = page(
    a.name,
    `<div class="wrap area-title stack">${link('neighbourhoods', 'Neighbourhoods', 'textlink', 'back')}<h1>${a.name}</h1><p class="copy">${a.intro}</p></div><div class="wrap wide-photo">${areaImage(id, true)}</div>
 <section class="wrap section duo area-text"><div class="stack"><small>Getting oriented</small><h2>Life around ${a.name}</h2><p>${a.story}</p><p>${a.homes}</p></div><div class="stack panel mist"><h3>Everyday stops</h3>${a.places.map(([place, street, desc]) => `<div class="place"><b>${place}</b><small>${street}</small><p>${desc}</p></div>`).join('')}</div></section>
 <div class="mist"><section class="wrap section">${heading('A day in the neighbourhood')}${steps(a.visits)}</section></div>
 ${shelf(areaHomes(id), 'Homes in ' + a.name, 'homes?area=' + id, 'Filter these homes')}
 <div class="mist"><div class="wrap duo feature section">${map(route).replaceAll('#stop-', '@/walks/' + id + '#stop-')}<div class="stack"><small>Local walk / ${route.time}</small><h2>${route.tag}</h2><p>${a.note}</p>${link('walks/' + id, 'Read the walk')}</div></div></div>${banner()}`,
    a.intro
  );
}
for (const [id, w] of Object.entries(walks)) {
  const a = areas[w.area];
  const entries = Object.keys(walks),
    next = entries[(entries.indexOf(id) + 1) % entries.length];
  localPages['walks/' + id] = page(
    w.tag,
    `<article class="wrap outing" data-route="${id}"><div class="split">${link('walks', 'Neighbourhood walks', 'textlink', 'back')}<small>${w.date} · ${w.by}</small></div>
 <header class="stack"><small>${a.name} · ${w.time} · ${w.distance}</small><h1>${w.tag}</h1><p class="copy">${w.intro}</p></header><div class="wide-photo">${photo(w.image, w.alt, true)}</div>
 <div class="duo directions"><figure>${map(w)}<figcaption>Choose a numbered stop to read the notes. Distances on this sketch are approximate.</figcaption><div class="cluster"><button class="action" type="button" id="route-download">${icon('down')} Save walk</button>${link('neighbourhoods/' + w.area, 'Area guide', 'textlink')}</div></figure>
 <div class="route-copy"><small>${w.terrain}</small><p class="copy">${w.timing}</p>${w.stops.map(([title, text, more], i) => `<section id="stop-${i}" tabindex="-1"><h2><b>${i + 1}</b> ${title}</h2><p>${text}</p><p>${more}</p></section>`).join('')}<aside class="mist panel"><h3>On a second visit</h3><p>${w.takeaway}</p></aside></div></div></article>
 <div class="mist">${shelf(areaHomes(w.area), 'Homes on this walk', 'homes?area=' + w.area, 'View this area')}</div><section class="wrap section duo feature">${photo(walks[next].image, walks[next].alt)}<div class="stack"><small>Next walk / ${walks[next].time}</small><h2>${walks[next].tag}</h2><p>${walks[next].description}</p>${link('walks/' + next, 'Read next', 'textlink')}</div></section>`,
    w.description
  );
}
