// Shared by the portfolio grid, featured carousel and individual project pages.
export const studio = {
  name: 'Forma',
  email: 'hello@forma.example',
  location: 'Portland, Oregon'
};

export const projects = [
  {
    id: 'pine',
    slug: 'fir-ridge',
    title: 'Fir Ridge House',
    location: 'Bend, Oregon',
    type: 'Homes',
    year: 2026,
    area: '2,450 sq ft',
    alt: 'Cedar roof and glass walls of a hillside home among tall pines at sunset',
    brief: 'A family wanted a place to gather above the tree line without losing the shade of the pines.',
    story: [
      'We marked every tree on the ridge before we drew the first wall. The gap between two old firs gave us the width of the living room. A turn in the slope set the level of the terrace.',
      'A single cedar roof extends past the glass. In summer its deep edge keeps the west sun off the table. In winter the light reaches the concrete hearth, where the family spends the last hour of the day.'
    ]
  },
  {
    id: 'tide',
    slug: 'tide-inn',
    title: 'Tide Inn',
    location: 'Manzanita, Oregon',
    type: 'Hospitality',
    year: 2026,
    area: '6,800 sq ft',
    alt: 'A small coastal inn with weathered timber gables overlooking the Pacific',
    brief: 'A quiet coastal inn where even a short stay has the privacy of a beach house.',
    story: [
      'The owners grew up spending summers on this stretch of coast. They remembered the walk through the dunes as clearly as the ocean. Our first drawing was a path through the grass.',
      'We broke the building into low timber volumes along that path. The rooms face the water and the entrances sit on the sheltered side. Salt air will gradually turn the cladding the same grey as the driftwood below.'
    ]
  },
  {
    id: 'court',
    slug: 'olive-court',
    title: 'Olive Court',
    location: 'Ojai, California',
    type: 'Homes',
    year: 2025,
    area: '1,960 sq ft',
    alt: 'An olive tree and sunlit terracotta walls in a sheltered courtyard',
    brief: 'A courtyard home for two cooks, an old olive tree and a table that seats twelve.',
    story: [
      'The most important room in this house is outdoors. We set the kitchen, dining room and guest room around an olive tree the owners had been tending for years.',
      'Earth walls take their color from the hillside. Their deep openings shade the windows and frame small views of the garden. On warm evenings the kitchen doors slide away and dinner moves outside.'
    ]
  },
  {
    id: 'moss',
    slug: 'moss-tea-room',
    title: 'Moss Tea Room',
    location: 'Portland, Oregon',
    type: 'Hospitality',
    year: 2025,
    area: '840 sq ft',
    alt: 'Soft light falling on the oak counter and green tile at a neighborhood tea room',
    brief: 'A narrow shopfront with space for a morning queue and a long afternoon read.',
    story: [
      'We spent two mornings behind the old counter following the path of a single cup of tea. Moving the sink a few feet gave the team space for a second brewing station and freed the window for a long bench.',
      'The new counter is faced with handmade green tile. A slight change in glaze from one piece to the next picks up the passing light under the street trees.'
    ]
  },
  {
    id: 'loft',
    slug: 'canvas-loft',
    title: 'Canvas Loft',
    location: 'Seattle, Washington',
    type: 'Homes',
    year: 2024,
    area: '1,780 sq ft',
    alt: 'A light-filled brick loft with an oak staircase and caramel sofa',
    brief: 'A former warehouse where a painter could work at full scale and still feel at home.',
    story: [
      'The north windows were the reason our client bought the loft. We kept the space in front of them clear, with enough room to turn a ten-foot canvas.',
      'An oak staircase gathers storage along the brick wall. The stair, the shelves and the kitchen share a single line, leaving the original columns and the height of the room easy to read.'
    ]
  },
  {
    id: 'grove',
    slug: 'grove-library',
    title: 'Grove Library',
    location: 'Eugene, Oregon',
    type: 'Community',
    year: 2024,
    area: '8,200 sq ft',
    alt: 'A low library with a sawtooth roof and warm timber recesses among trees',
    brief: 'A neighborhood reading room that makes a small public garden part of every visit.',
    story: [
      'Children asked for window seats. The librarians wanted a clear view across the floor. A series of deep bays along the garden gave us both.',
      'Three roof lights bring soft daylight to the stacks. At the entrance a covered bench gives neighbors a place to wait for the doors to open, even in the rain.'
    ]
  }
];

export const services = [
  {
    name: 'Architecture',
    text: 'We plan new homes, additions and small public buildings, from the first site walk through the last visit with your builder.',
    deliverables: [
      'Site and feasibility study',
      'Plans and physical models',
      'Permit and construction drawings',
      'Site visits during construction'
    ],
    project: 'pine'
  },
  {
    name: 'Interior design',
    text: 'We work out how you move through each room, then choose finishes, lighting and furniture that suit those routines.',
    deliverables: [
      'Space planning',
      'Materials and finish samples',
      'Lighting and furniture schedules',
      'Custom cabinetry details'
    ],
    project: 'moss'
  },
  {
    name: 'Renovation',
    text: 'We survey what is already there, decide what to keep and plan the work around your budget and the life of the building.',
    deliverables: [
      'Existing building survey',
      'Reuse and repair options',
      'Phased construction plan',
      'Coordination with local trades'
    ],
    project: 'loft'
  }
];

export const journal = [
  {
    slug: 'walk-the-site',
    title: 'What to bring to a first site walk',
    category: 'Field notes',
    date: 'October 14, 2026',
    image: 'studio',
    alt: 'An architectural model on a large worktable in the studio',
    intro: 'A plan tells us where the boundary is. A walk tells us where you will want to sit.',
    sections: [
      [
        'Start with a routine',
        'Tell us what happens in the first hour of your day. If you take coffee outside, show us the spot you would choose right now. A slope that looks awkward on a survey might be exactly where the morning light lands.'
      ],
      [
        'Bring the imperfect drawing',
        'A sketch on the back of an envelope is useful. So are a survey, old photographs or a list of things that bother you about your current home. Bring what you have. We can help find what is missing.'
      ],
      [
        'Stay a little longer',
        'Before we leave, we spend five minutes listening. The sound of a bus pulling away, water running downhill or a gate closing can change a decision about a bedroom window. If you can, come back at dusk and do the same.'
      ]
    ]
  },
  {
    slug: 'materials-in-daylight',
    title: 'Why we take samples outside',
    category: 'Materials',
    date: 'August 28, 2026',
    image: 'detail',
    alt: 'Oak, green tile and stone samples on an architectural drawing',
    intro: 'Two pieces of oak can look identical under a studio lamp and completely different next to a window.',
    sections: [
      [
        'Stand the sample up',
        'A floor sample belongs on the floor. A cabinet finish belongs upright. That small change in angle affects how much of the sky, the trees and the room you see reflected in the surface.'
      ],
      [
        'Give it a neighbor',
        'At Moss Tea Room we tested the tile beside the actual counter edge. A cool green turned almost blue against one oak finish. A warmer glaze brought the two materials back together.'
      ],
      [
        'Look again after sunset',
        'Leave the samples in place for the evening. Turn on the lamps you expect to use and take a second photograph from the same spot. We keep both images with the final selection.'
      ]
    ]
  },
  {
    slug: 'deep-eaves',
    title: 'The extra room under a deep eave',
    category: 'Design',
    date: 'June 12, 2026',
    image: 'pine',
    alt: projects[0].alt,
    intro: 'At Fir Ridge House, a few extra feet of roof changed the way a family uses the edge of the living room.',
    sections: [
      [
        'Draw the shadow',
        'We traced the roof shadow at breakfast, midday and dinner in both June and December. We wanted shade over the dining table in summer and a patch of warmth on the hearth in winter.'
      ],
      [
        'Make room for a chair',
        'A narrow overhang can keep water off a window. A deeper one can shelter a bench, a stack of firewood and a place to sit while the rain passes. We mocked it up with string and two chairs.'
      ],
      [
        'Keep the ceiling going',
        'The cedar boards run from the living room out to the edge of the roof. The glass sits quietly beneath them. From the sofa your eye follows the grain straight into the trees.'
      ]
    ]
  }
];
