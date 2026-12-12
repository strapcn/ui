// Edit the public library information here, then rebuild the pages.
export const library = {
  name: 'Common Room',
  address: '12 Orchard Yard, Leeds',
  email: 'team@commonroom.example',
  support: 'friends@commonroom.example',
  phone: '+44 113 496 0148',
  zone: 'Europe/London',
  options: {
    frequency: ['One time', 'Monthly'],
    availability: ['Just once', 'Once a month', 'Every week'],
    quantity: ['Up to 5 books', '6 to 15 books', 'More than 15 books'],
    topic: [
      'General enquiry',
      'Access and visits',
      'Renew a loan',
      'Suggest a book',
      'Community partnerships',
      'Privacy request'
    ]
  },
  closed: ['2026-12-25', '2026-12-26', '2027-01-01'],
  horizon: 35,
  hours: [null, null, [10, 20], [10, 17], [10, 17], [10, 17], [10, 17]],
  goal: 5000,
  raised: 3600,
  asOf: '1 December 2026',
  paperback: 5,
  budget: [
    ['Rent and building costs', 2600],
    ['Heating, light and water', 1000],
    ['Books and accessible editions', 750],
    ['Workshop materials', 400],
    ['Book bike upkeep', 250]
  ]
};
for (const address of [library.email, library.support]) {
  if (!/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(address)) throw new Error('Check office email addresses in library.mjs.');
}
if (library.budget.reduce((n, [, v]) => n + v, 0) !== library.goal)
  throw new Error('Annual budget and campaign goal differ.');
export const cash = (n) => '£' + n.toLocaleString('en-GB');
export const pictures = {
  room: 'Two neighbours laughing together over a box of books',
  bike: 'A book-filled cargo bike parked by a green shop',
  mending: 'Bookbinding supplies beside an open book by a window',
  club: 'Neighbours talking over books and tea at a round table',
  yard: 'The green front doors of the library on Orchard Yard',
  desk: 'A library card tucked into a stack of books at the desk',
  window: 'A blue armchair by the reading room window',
  print: 'Inked prints and folded pages on the workshop table',
  stories: 'A father and daughter sharing a picture book',
  team: 'Three volunteers talking as they put books on the shelves',
  box: 'A box of donated books by the window',
  exchange: 'Neighbours choosing books at the swap'
};
export const programme = [
  {
    id: 'club',
    tag: 'Reading circle',
    day: 2,
    start: 18,
    end: 20,
    host: 'Lena',
    where: 'The front room',
    capacity: 12,
    helpers: 2,
    shift: 'Welcome new readers',
    role: 'Set out short reads, greet newcomers by the door and make a round of tea. You can stay for the discussion or help with returns.',
    audience: 'Adults',
    book: 'beacon',
    sum: 'A quiet start, a table of short reads and time to talk. Bring a favourite page or pick something up when you arrive.',
    welcome:
      'You can come halfway through a book, a year after finishing it or without one at all. We put out stories, poems, large-print copies and a few illustrated books. There’s a place at the table if you’d rather just listen.',
    plan: [
      ['6 pm', 'Pick a chair and a short read. Lena will show you the table for first visits.'],
      ['6.20 pm', 'Read at your own pace, with a short reading aloud at the far end of the room.'],
      ['7 pm', 'Talk in small groups over tea. The last ten minutes are for borrowing and suggestions.']
    ],
    bring:
      'Bring a cup if you have a favourite. We have mugs, reading lamps and spare magnifiers. Tell us in your request if you’d like a large-print copy.'
  },
  {
    id: 'stories',
    tag: 'Family stories',
    day: 3,
    start: 10,
    end: 11,
    host: 'Noor',
    where: 'The window corner',
    capacity: 16,
    helpers: 2,
    shift: 'Set up family stories',
    role: 'Pick out picture books with Noor, set up the low shelves and help families find books to take home. Grown-ups stay with their children throughout.',
    audience: 'Families',
    book: 'sparrow',
    sum: 'Picture books, sounds and a rhyme to take home. Little listeners can join in from a cushion or from the edge of the room.',
    welcome:
      'This hour is for children under six and the adults who look after them. The double doors open onto the yard, and there’s space for pushchairs by the entrance. You can step out for a break and come back.',
    plan: [
      ['10 am', 'Choose a cushion or a chair and explore the picture books together.'],
      ['10.10 am', 'Listen to two short stories with a movement rhyme in between.'],
      ['10.40 am', 'Stay to browse, meet other families and borrow a book.']
    ],
    bring:
      'Count every adult and child in your party when requesting places. An adult must stay with each family. There’s no need to send us children’s names.'
  },
  {
    id: 'mending',
    tag: 'Repair desk',
    day: 4,
    start: 14,
    end: 16,
    host: 'Sam',
    where: 'The back table',
    capacity: 6,
    helpers: 2,
    shift: 'Help at the repair desk',
    role: 'Sort returned books, label trays and make paper sleeves with Sam. There’s seated work throughout and no bookbinding experience is needed.',
    audience: 'Adults',
    book: 'paper',
    sum: 'Find out how the repair team gets worn paperbacks back on the shelf. Start with spare paper and practise a simple fold.',
    welcome:
      'Most books arrive with small, familiar problems. The cover is curling, a map is loose or a page is pulling away. Sam will show how the team records the damage and chooses which books can go back out.',
    plan: [
      ['2 pm', 'Meet at the back table and inspect the week’s returns together.'],
      ['2.30 pm', 'Make a trial sleeve and compare three different papers.'],
      ['3.30 pm', 'Finish a sleeve for a library book and record the job in the repair ledger.']
    ],
    bring:
      'We provide all the materials. Sessions use library copies and practice sheets. For a personal book, ask us about local binders first.'
  },
  {
    id: 'print',
    tag: 'Print and fold',
    day: 5,
    start: 13,
    end: 15,
    host: 'Jo',
    where: 'The back table',
    capacity: 8,
    helpers: 1,
    shift: 'Prepare the print table',
    role: 'Lay out paper and prepared stamps, show people where to dry their work and collect one copy of each finished booklet for the archive.',
    audience: 'Adults',
    book: 'ink',
    sum: 'Turn a single sheet into a tiny illustrated magazine. We bring the stamps, paper and ink. You bring a detail from your street.',
    welcome:
      'Make an eight-page booklet about a place you pass every day. Past editions have followed a row of door knockers, a walk to the laundrette and the changing window of the bakery next door.',
    plan: [
      ['1 pm', 'Browse the little magazines on the local shelf and choose a subject.'],
      ['1.20 pm', 'Plan your sequence and print a cover with our collection of stamps.'],
      ['2.30 pm', 'Fold and swap copies. Leave one with Jo if you’d like it in the collection.']
    ],
    bring:
      'An old shirt or apron is useful. If you’d like to work without ink, choose the collage materials. All supplies are included.'
  },
  {
    id: 'bike',
    tag: 'Book bike',
    day: 6,
    start: 10,
    end: 12,
    host: 'Mina',
    where: 'Market Square',
    capacity: 0,
    helpers: 2,
    shift: 'Ride the book bike',
    role: 'Join Mina on the market round. We’ll introduce you to the cargo bike before you ride. Prefer to stay on foot? Help at the borrowing table instead.',
    audience: 'All ages',
    book: 'lanes',
    sum: 'Two Saturday stops, a box of books and a pocket notebook for requests. Borrow and return for free at the market.',
    welcome:
      'Look for the blue cargo bike beside the fruit stall. You can sign up there, bring back a book borrowed at Orchard Yard or choose something to read on the way home. The same three-week loan applies at either stop.',
    plan: [
      ['10 am', 'Find Mina at the fruit stall on the market side of the square.'],
      ['11 am', 'The bike moves to the benches by the south gate.'],
      ['Noon', 'The last returns travel back to Orchard Yard. The reading room stays open until 5 pm.']
    ],
    bring:
      'If you have a library card, bring it along. In heavy rain we move the box of books to the entrance at Orchard Yard. Call before setting out if the weather is uncertain.'
  }
];
export const byId = (key) => programme.find((p) => p.id === key);
export const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const hour = (n) => (n % 12 || 12) + (n >= 12 ? ' pm' : ' am');
export const slot = (p) => weekdays[p.day] + 's · ' + hour(p.start) + ' to ' + hour(p.end);
export const programmeData = programme.map(({ id, tag, day, start, end, capacity, helpers, shift, where }) => ({
  id,
  tag,
  day,
  start,
  end,
  capacity,
  helpers,
  shift,
  where,
  when: slot({ day, start, end })
}));
