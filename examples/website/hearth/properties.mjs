// Public listing copy. Use stable lowercase keys for homes and neighbourhoods.
export const office = {
  name: 'Hearth',
  town: 'Alder Bay, Washington',
  email: 'tours@hearth.example',
  phone: '+1 360 555 0146',
  hours: 'Tuesday to Sunday, 9am–6pm Pacific',
  response: 'within one working day',
  zone: 'America/Los_Angeles',
  choices: {
    format: ['In person', 'Live video'],
    type: ['House', 'Cottage', 'Townhouse', 'Apartment', 'Other'],
    timeline: [
      'As soon as possible',
      'Within three months',
      'In three to six months',
      'Later this year',
      'Just exploring'
    ]
  },
  days: 60,
  closed: [1],
  times: [
    ['Morning', '10am', 10],
    ['Afternoon', '1pm', 13],
    ['Evening', '4pm', 16]
  ]
};
if (!/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(office.email))
  throw new Error('Set a public office email in properties.mjs');
export const agents = {
  elena: {
    name: 'Elena Reed',
    role: 'Homes & listings',
    text: 'Elena walks each home with the owner, records what has changed over the years and puts together the room notes you see in each listing.'
  },
  theo: {
    name: 'Theo Brooks',
    role: 'Buyer services',
    text: 'Theo turns a shortlist into a route. He arranges access, measures awkward corners and leads video tours for people searching from further away.'
  },
  june: {
    name: 'June Ito',
    role: 'Neighbourhood editor',
    text: 'June writes our local walks and helps buyers compare the blocks around each home. She keeps a notebook of places worth a second visit.'
  }
};
export const areas = {
  wood: {
    name: 'Cedar Wood',
    label: 'Trails & cottages',
    image: 'A sunlit trail through cedars to the old water tower',
    intro:
      'A canopy of cedar trees above cottage porches, a community orchard and a network of paths that cut across the street grid.',
    story:
      'The oldest cottages face Lilac Street. A few blocks uphill, the roads curve around stands of mature trees and the parcels spread out. From a front step it can look like a long walk to the shops. The path beside the orchard cuts the distance in half.',
    homes:
      'Look for front porches and deep gardens near the bakery. On the upper loop you’ll see single-storey cedar houses set back from the road.',
    visits: [
      [
        'Morning',
        'Listen for the bakery door on Lilac Street and look for the noticeboard with the weekend market times.'
      ],
      ['Afternoon', 'Walk the short trail to the water tower. Notice which gardens catch the last patch of sun.'],
      ['Evening', 'Try the route back to the shops by street instead of by trail and compare the two.']
    ],
    places: [
      ['Corner bakery', 'Lilac Street', 'Bread, coffee and a sheltered bench'],
      ['Community orchard', 'Pear Lane', 'Garden plots and the Sunday book swap'],
      ['Water tower', 'Pine Loop', 'A trailhead above the rooftops']
    ],
    note: 'Tree cover changes the light from room to room. Visit at different hours and check the route from the driveway to the front door.'
  },
  quay: {
    name: 'Old Quay',
    label: 'Brick & boardwalks',
    image: 'A timber boardwalk beside old brick warehouses and moored boats',
    intro:
      'A working waterfront where the old mill buildings meet a public pier, small workshops and a row of market stalls.',
    story:
      'The wharf is the middle of the neighbourhood. The first few blocks are flat and lined with the wide doors of the old paper stores. Behind them the streets climb in short steps, opening up views over masts and roofs to the hills beyond.',
    homes:
      'Brick conversions sit close to the public dock. Higher up, more recent houses open onto terraces that face across the water.',
    visits: [
      [
        'Morning',
        'Take the public boardwalk while the boats come in. The mill café opens onto the east side of the square.'
      ],
      ['Afternoon', 'Browse the studios on Mill Lane and try the climb from the pier to Cove Rise.'],
      [
        'Evening',
        'Return when the workshops close. Listen to the change in street sound from the dock to the upper terrace.'
      ]
    ],
    places: [
      ['Mill studios', 'Mill Lane', 'Ceramics, prints and an espresso counter'],
      ['Public pier', 'Dock Street', 'A long view back to the town'],
      ['Covered market', 'Quay Steps', 'Produce stands and a lunch counter']
    ],
    note: 'Ask about parking, guest access and shared storage in converted buildings. Try the hill between the water and the upper streets.'
  },
  point: {
    name: 'Alder Point',
    label: 'Bluffs & open water',
    image: 'A bench by a coastal path overlooking a ferry and distant hills',
    intro: 'A narrow headland with a bluff trail, a pocket of townhouses and long views over the ferry crossing.',
    story:
      'The road curves away from the town centre to follow the point. At the junction with Maple Row it turns inland. A public path takes over along the bluff, passing two benches and a stand of windswept shore pines.',
    homes:
      'Two-storey townhouses cluster by the small green. At the end of the point, older timber houses run parallel to the shoreline.',
    visits: [
      ['Morning', 'Stop at the small green on Maple Row and see how the morning bus fits into your route.'],
      [
        'Afternoon',
        'Follow the public path to the lookout and compare the sheltered side streets with the exposed bluff.'
      ],
      ['Evening', 'Look across the inlet from the bench near the pines as the last light catches the ferry.']
    ],
    places: [
      ['Maple Green', 'Maple Row', 'A shared lawn and a coffee kiosk'],
      ['Bluff path', 'Lookout Lane', 'Gravel route with water views'],
      ['Inlet lookout', 'Shore Pine Bend', 'Bench facing the ferry crossing']
    ],
    note: 'Check the wind on the deck as well as the view. Walk to the green to see how long everyday errands would take.'
  }
};
export const homes = [
  {
    key: 'pine',
    address: '18 Pine Loop',
    area: 'wood',
    price: 795000,
    beds: 3,
    baths: 2,
    feet: 1870,
    type: 'House',
    year: 'Built 2018',
    agent: 'theo',
    alt: 'A cedar gable under tall evergreens',
    detail:
      'A single-level home with a sheltered porch and a double-height living room. Sliding doors open onto a private clearing at the back.',
    gallery: [
      ['living', 'The great room', 'The gable window frames the trees above a stone fireplace.'],
      ['deck', 'The back deck', 'A covered timber deck faces the clearing behind the house.']
    ],
    notes: [
      [
        'A room under the roof',
        'You enter under a low porch. A few steps later the ceiling opens to the full height of the gable. Tall windows keep the tree line in view from the dining table and the sofa.'
      ],
      [
        'A separate sleeping wing',
        'Three bedrooms run along the quieter side of the house. The main bedroom has its own shower room. The other two share a bathroom off the hall.'
      ],
      [
        'From kitchen to clearing',
        'The kitchen sits beside the sliding doors, with room on the deck for a long table. A short path leads to the detached garage.'
      ]
    ],
    lot: '0.42 acres',
    levels: 'One level',
    parking: 'Detached two-car garage',
    outside: 'Covered deck and clearing',
    heating: 'Ducted heat pump',
    dues: 0,
    features: ['Outdoor space', 'Garage', 'Single level'],
    focus: 'Try the route from the garage to the kitchen and see how the covered deck catches the afternoon light.'
  },
  {
    key: 'lilac',
    address: '4 Lilac Street',
    area: 'wood',
    price: 525000,
    beds: 2,
    baths: 1,
    feet: 1210,
    type: 'Cottage',
    year: 'Built 1927',
    agent: 'elena',
    alt: 'A white cottage with a blue door and hydrangeas',
    detail:
      'A wide front porch leads to a pair of sunny reception rooms. A long kitchen opens onto a fenced garden with mature fruit trees.',
    gallery: [
      ['kitchen', 'The garden kitchen', 'Painted cupboards and timber counters lead to the back door.'],
      ['garden', 'The studio', 'A detached white studio sits beside an apple tree.']
    ],
    notes: [
      [
        'Room on the porch',
        'The porch runs the width of the house. Two front rooms open off a short central hall, with original trim around the windows and a wide opening between the rooms.'
      ],
      [
        'A kitchen facing the garden',
        'The long worktop ends at the back door. Both bedrooms and the bathroom are on the main floor, with a small laundry space off the kitchen.'
      ],
      [
        'A place to work outside',
        'The studio has power and a large window facing the garden. Its floor area is separate from the quoted size of the house. A side gate links the yard to the lane.'
      ]
    ],
    lot: '0.15 acres',
    levels: 'One level',
    parking: 'One driveway space',
    outside: 'Fenced garden and studio',
    heating: 'Gas furnace',
    dues: 0,
    features: ['Outdoor space', 'Workspace', 'Single level'],
    focus: 'Bring the dimensions of your desk for the garden studio and check the height of the front porch steps.'
  },
  {
    key: 'mill',
    address: '26 Mill Lane, Apt 3',
    area: 'quay',
    price: 398000,
    beds: 1,
    baths: 1,
    feet: 830,
    type: 'Apartment',
    year: 'Converted 2014',
    agent: 'june',
    alt: 'Steel windows on a red brick warehouse conversion',
    detail:
      'Original brick walls, deep window seats and a shared roof terrace, a short stroll from the public dock. The bedroom faces a quiet courtyard.',
    gallery: [
      ['living', 'The window seats', 'A brick wall and tall steel windows frame the living room.'],
      ['roof', 'Shared roof terrace', 'Planters and timber seating above the working waterfront.']
    ],
    notes: [
      [
        'The mill windows',
        'The living space fills the street side of the old paper store. There is a wide sill under each window and space for a dining table beside the kitchen peninsula.'
      ],
      [
        'Behind the brick wall',
        'A short hallway separates the bedroom from the living space. The bedroom faces the courtyard, with a fitted wardrobe along the inner wall and a laundry cupboard just outside.'
      ],
      [
        'Shared spaces',
        'The lift serves the entrance and apartment floors. The last flight to the shared roof is by stairs. A numbered storage locker and cycle space are on the ground floor.'
      ]
    ],
    lot: 'Shared grounds',
    levels: 'One level · second floor',
    parking: 'One assigned space',
    outside: 'Shared roof terrace',
    heating: 'Electric wall heaters',
    dues: 285,
    features: ['Outdoor space', 'Single level', 'Lift'],
    focus:
      'Ask to see the storage locker and parking bay. We’ll show the stairs to the roof and the lift route from the entrance.'
  },
  {
    key: 'cove',
    address: '92 Cove Rise',
    area: 'quay',
    price: 975000,
    beds: 4,
    baths: 3,
    feet: 2560,
    type: 'House',
    year: 'Built 2022',
    agent: 'elena',
    alt: 'A white hillside home with a terrace above the water',
    detail:
      'A hillside home arranged around a wide terrace. Three bedrooms share the lower level and a fourth makes a bright workspace upstairs.',
    gallery: [
      ['kitchen', 'Kitchen and island', 'An oak island faces wide doors and the water beyond.'],
      ['terrace', 'Dining outdoors', 'A stone terrace looks out over the inlet.']
    ],
    notes: [
      [
        'Looking across the bay',
        'The approach is from the upper street. Walk past the entrance cupboard and the view opens up across the kitchen island to the long terrace.'
      ],
      [
        'Two distinct levels',
        'A bedroom and shower room sit on the entry floor. Downstairs, the main suite has its own bathroom and the two remaining bedrooms share a third bathroom.'
      ],
      [
        'Space for a long table',
        'Sliding doors connect the dining space to a deep terrace. At the sheltered end a wall of timber screens the view from the lane.'
      ]
    ],
    lot: '0.21 acres',
    levels: 'Two levels',
    parking: 'Two-car garage',
    outside: 'Upper dining terrace',
    heating: 'Zoned heat pump',
    dues: 0,
    features: ['Water view', 'Garage', 'Outdoor space', 'Workspace'],
    focus:
      'Walk from the upper entrance to the lower rooms. Check the stair width and the view from a seated position on the terrace.'
  },
  {
    key: 'maple',
    address: '7 Maple Row',
    area: 'point',
    price: 585000,
    beds: 2,
    baths: 2,
    feet: 1460,
    type: 'Townhouse',
    year: 'Built 2019',
    agent: 'theo',
    alt: 'Blue-grey townhouses with oak doors beneath a maple tree',
    detail:
      'A two-storey end townhouse just off the green. A long living space opens into a paved courtyard, with two bedrooms and a landing upstairs.',
    gallery: [
      ['living', 'The main floor', 'Maple flooring and a timber staircase beside the living space.'],
      ['patio', 'A courtyard for two', 'Potted herbs around a small table by the back door.']
    ],
    notes: [
      [
        'A corner on the green',
        'A shallow covered entrance looks towards Maple Green. Windows on two sides bring light into the living room, with the staircase set along the party wall.'
      ],
      [
        'A landing with a purpose',
        'The landing has space for a small desk and a shelf. Both bedrooms are upstairs, along with the full bathroom. A shower room sits just inside the back door downstairs.'
      ],
      [
        'A private back gate',
        'The dining area opens to a paved patio. A gate gives access to the shared lane and the covered parking bay without crossing the house.'
      ]
    ],
    lot: 'End unit',
    levels: 'Two levels',
    parking: 'One covered bay',
    outside: 'Enclosed patio',
    heating: 'Mini-split heat pump',
    dues: 140,
    features: ['Outdoor space', 'Workspace'],
    focus: 'Check the landing for desk space and try the gate to the covered parking bay from the courtyard.'
  },
  {
    key: 'inlet',
    address: '31 Inlet Drive',
    area: 'point',
    price: 895000,
    beds: 3,
    baths: 2,
    feet: 2050,
    type: 'House',
    year: 'Built 1968',
    agent: 'june',
    alt: 'A low cedar house with a stone chimney overlooking the inlet',
    detail:
      'Wide picture windows, a long cedar deck and a study beside the shore pines. The original stone hearth still divides the dining and living spaces.',
    gallery: [
      ['living', 'The stone hearth', 'A low timber ceiling above wide windows facing the inlet.'],
      ['study', 'The study', 'A walnut desk and a view through shore pines.']
    ],
    notes: [
      [
        'The long view',
        'The living room follows the shoreline, with low beams and a bank of windows. The original stone hearth marks the change from the dining space to the sitting area.'
      ],
      [
        'A working corner',
        'The study is separate from the three bedrooms. A wide desk fits against the outside wall, with a line of sight through the pines to the ferry route.'
      ],
      [
        'On the water side',
        'A timber deck spans much of the rear elevation. The garden slopes down beyond it. The nearest public shore access is the path around the point.'
      ]
    ],
    lot: '0.34 acres',
    levels: 'One level',
    parking: 'Two-car carport',
    outside: 'Cedar deck and garden',
    heating: 'Ducted heat pump',
    dues: 0,
    features: ['Water view', 'Outdoor space', 'Workspace', 'Single level'],
    focus:
      'See how the study connects to the living area. Ask about the boundaries of the lower garden and the public path.'
  }
];
export const homeById = (id) => homes.find((h) => h.key === id);
export const money = (n) => '$' + n.toLocaleString('en-US');
export const listingFacts = (h) => [
  ['Home type', h.type],
  ['Building', h.year],
  ['Layout', h.levels],
  ['Lot', h.lot],
  ['Parking', h.parking],
  ['Outside', h.outside],
  ['Heating', h.heating],
  ['Association dues', h.dues ? money(h.dues) + ' / month' : 'None']
];
export const publicData = {
  office,
  homes: homes.map((h) => ({
    key: h.key,
    address: h.address,
    price: h.price,
    area: h.area,
    neighbourhood: areas[h.area].name,
    beds: h.beds,
    baths: h.baths,
    feet: h.feet,
    type: h.type,
    features: h.features,
    facts: listingFacts(h),
    focus: h.focus
  }))
};
