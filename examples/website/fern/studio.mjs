// Public studio details and quote choices. Keep correspondence and visit records outside this file.
export const studio = {
  name: 'Fern',
  email: 'studio@fern.example',
  base: 'Bristol & North Somerset',
  hours: 'Tuesday to Saturday, 9am–5pm',
  reply: 'within two working days',
  districts: [
    ['Central Bristol', 'Clifton, Redland, Cotham and the harbourside', ['BS1', 'BS2', 'BS6', 'BS8']],
    [
      'North & east Bristol',
      'Bishopston, Westbury, Easton and Fishponds',
      ['BS5', 'BS7', 'BS9', 'BS10', 'BS15', 'BS16']
    ],
    ['South Bristol', 'Bedminster, Southville, Knowle and the southern hills', ['BS3', 'BS4', 'BS13', 'BS14']],
    [
      'North Somerset',
      'Long Ashton, Nailsea, Portishead and Clevedon',
      ['BS20', 'BS21', 'BS40', 'BS41', 'BS48', 'BS49']
    ]
  ]
};
if (!/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(studio.email)) throw new Error('Set a public studio email in studio.mjs');
export const services = [
  {
    id: 'design',
    title: 'Garden design',
    from: 450,
    time: '2–3 weeks',
    image: 'plans',
    project: 'orchard',
    season: 'autumn',
    need: 'I need a plan',
    intro:
      'A measured plan for a garden you can plant yourself or hand to a contractor. We start with the view from your favourite chair.',
    fit: 'The garden feels disjointed, you’re moving into a new home or you want to make changes in stages.',
    base: 'A single, level garden up to 30 m² with a straightforward survey. The fee covers a site visit, one concept and one round of changes.',
    steps: [
      [
        'A walk together',
        'Show us the route to the bins, where the washing dries and the view from the kitchen. We measure the boundaries and note changes in level.'
      ],
      [
        'Two ways to use the space',
        'We draw two loose layouts at the table. You choose the best parts of each before we develop the concept to scale.'
      ],
      [
        'A plan you can keep',
        'We supply a scaled drawing, planting suggestions, a materials palette and a sequence for building in phases.'
      ]
    ],
    extra:
      'Sloping plots, detailed construction drawings and additional revisions are priced separately. Building work and plants have their own quote.',
    ready: [
      'A few pictures from inside and outside the house',
      'The items you want to keep, including existing trees',
      'A rough spending limit for the finished garden'
    ],
    faq: [
      [
        'Can I build it myself?',
        'Yes. We mark the main dimensions and label plants. We can also separate jobs to tackle at home from work for a contractor.'
      ],
      [
        'Will you work from an architect’s plan?',
        'Send the latest plan after we reply. We still visit to check the levels, light and existing planting before drawing.'
      ]
    ]
  },
  {
    id: 'landscaping',
    title: 'Landscaping',
    from: 3200,
    time: '2–6 weeks',
    image: 'terrace',
    project: 'courtyard',
    season: 'winter',
    need: 'I need paths, steps or beds',
    intro:
      'Paths that follow the route you take each day, seats in the last patch of sun and edges that give planting room to spill over.',
    fit: 'A slope, awkward steps, tired paving or a muddy shortcut gets in the way of using the space.',
    base: 'A small, accessible area of paving or a short path with a prepared base, simple edging, materials and labour. We measure first and itemise the final price.',
    steps: [
      [
        'Set out the route',
        'We mark the footprint at full size and walk it with you. We look at changes in level, drainage, deliveries and how spoil can leave.'
      ],
      [
        'Agree the surfaces',
        'Handle samples in daylight, then choose stone, clay or gravel. We identify sound materials already in the garden that could be lifted and reused.'
      ],
      [
        'Build and hand over',
        'The crew sets out the levels and lays the surfaces. At the final walk we go over joints, cleaning and the first things to look out for after rain.'
      ]
    ],
    extra:
      'Retaining structures, extensive excavation, difficult access, specialist drainage and planting are separate line items. We agree changes in writing.',
    ready: [
      'The width of your narrowest gate or passage',
      'Photos of any puddles after rain',
      'A list of materials you’d like us to reuse'
    ],
    faq: [
      [
        'Can you work through a terraced house?',
        'We check the route at the survey. We describe floor protection, hand carrying and waste removal in the estimate before you decide.'
      ],
      [
        'Can I use my own design?',
        'Yes. We’ll review the dimensions and proposed materials on site. If something needs further drawings or a specialist, we’ll flag it before pricing.'
      ]
    ]
  },
  {
    id: 'planting',
    title: 'Planting',
    from: 650,
    time: '1–3 days',
    image: 'planting',
    project: 'long-garden',
    season: 'spring',
    need: 'I want better planting',
    intro:
      'A fresh border for the conditions you have. We combine familiar favourites with plants selected for the light, soil and time you can spare.',
    fit: 'The paths and beds work, but there are gaps, too much bare ground in winter or flowers for only one month.',
    base: 'One small, prepared bed of around 5 m². We include a planting layout, a starter selection of perennials, local delivery, planting and first-year guidance.',
    steps: [
      [
        'Read the border',
        'We look at sun, shade, soil and the plants already doing well. We agree what to lift, keep or divide.'
      ],
      [
        'Choose the rhythm',
        'We draw up a list by height and season. We check nursery availability and agree any substitutions with you.'
      ],
      [
        'Plant and label',
        'We set the plants out in their pots for a final look, plant them and leave a labelled plan with a watering and care routine.'
      ]
    ],
    extra:
      'Large trees, mature specimens, removal of established shrubs and substantial soil preparation can increase the cost. We show these separately.',
    ready: [
      'The length and depth of the bed',
      'A morning and afternoon photo if possible',
      'Your favourite colours and plants you want to keep'
    ],
    faq: [
      [
        'Do I have to replace the whole border?',
        'No. Existing clumps often give the best starting point. We can divide favourites and repeat them further along the bed.'
      ],
      [
        'Can you look after the plants afterwards?',
        'Yes. We can price a return visit or a seasonal care plan. You also get the notes to look after the planting yourself.'
      ]
    ]
  },
  {
    id: 'care',
    title: 'Garden care',
    from: 95,
    time: 'Half a day',
    image: 'fern',
    project: 'orchard',
    season: 'summer',
    need: 'I want help keeping up',
    intro:
      'One-off sessions and regular visits to keep a garden in balance. We leave a short record so you know what changed and what can wait.',
    fit: 'You enjoy your garden but a border is getting away from you, a hedge needs attention or you want a little company for the seasonal jobs.',
    base: 'One gardener for up to three hours locally, with hand tools and a short handover. We prioritise the tasks that fit the visit.',
    steps: [
      [
        'Choose three priorities',
        'Walk the garden with us or send a list in advance. Tell us which seedlings to protect and which views are starting to disappear.'
      ],
      [
        'Work through the list',
        'A visit might cover selective pruning, lifting and dividing a crowded clump, tidying a path or refreshing containers.'
      ],
      [
        'Leave a record',
        'We explain what has been done, what to watch and when to return. Book another visit if you need one. No subscription is required.'
      ]
    ],
    extra:
      'New plants, compost, off-site waste removal and a second gardener are priced separately. Tree surgery and major clearance need a specialist.',
    ready: [
      'Three jobs in priority order',
      'How we can get in and reach a tap',
      'Whether you compost or have a garden waste bin'
    ],
    faq: [
      [
        'How often will you come?',
        'Some clients book a spring and autumn visit. A busy mixed border might benefit from shorter gaps. We agree a practical rhythm after the first session.'
      ],
      [
        'Do I need to be home?',
        'Meet us on the first visit. For later visits we can agree access in advance and send a short summary when we finish.'
      ]
    ]
  }
];
export const serviceById = (id) => services.find((s) => s.id === id);
export const pounds = (n) => '£' + n.toLocaleString('en-GB');
export const choices = {
  service: ['Help me choose', ...services.map((s) => s.title)],
  size: ['Unsure', 'Under 30 m²', '30–80 m²', 'Over 80 m²'],
  budget: ['Flexible', 'Under £1,000', '£1,000–£5,000', '£5,000–£15,000', 'Over £15,000'],
  access: ['Unsure', 'Side gate', 'Through the house', 'Shared passage', 'Steps or steep slope'],
  timing: ['Flexible', 'Within three months', 'In three to six months', 'Later this year or next'],
  preference: ['Email first', 'Morning visit', 'Afternoon visit', 'Saturday visit']
};
export const images = {
  plans: 'A hand-drawn garden plan beside stone samples and a fern frond',
  team: 'The three members of Fern discussing a plan at the potting table',
  planting: 'Hands settling a young flowering plant into the soil',
  fern: 'Hart’s tongue ferns and tiny white flowers against damp brick',
  summer: 'Pink coneflowers and soft grasses in late summer light',
  winter: 'Frost on teasel heads and grasses at first light',
  court: 'A sheltered bench and ferns in a pale stone courtyard',
  lawn: 'A green path through a deep flower border in Redland',
  orchard: 'A mown path beneath mature apple trees and a stone boundary wall',
  terrace: 'Two planted terraces with limestone steps above a garden table'
};
