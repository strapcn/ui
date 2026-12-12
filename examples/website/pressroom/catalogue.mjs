// Set this to the school's public address to enable contact and request email links.
export const schoolEmail = '';
if (schoolEmail && !/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(schoolEmail)) {
  throw new Error('Use a valid public school email address or leave schoolEmail empty.');
}

// Published first meetings, in UTC. Each group meets weekly for 60 minutes.
export const courses = [
  {
    slug: 'type',
    name: 'Type in practice',
    topic: 'Typography',
    level: 'Beginner',
    fee: 95,
    tutor: 'Ada Mills',
    portrait: 'ada',
    role: 'Typographer & poster designer',
    bio: 'Ada sets type for gig posters and record sleeves. She starts each critique by pinning a print across the room and asking which three words survive the distance.',
    project: 'A two-colour gig poster',
    alt: 'A row of torn lilac jazz posters with bold black lettering',
    brief:
      'Give a small jazz night a big voice. Set the act, date and venue with a single typeface, then test the poster from the far side of a room.',
    fit: 'You want to draw attention to a headline without losing the details. This is a first course in type. You can work entirely with paper and a marker.',
    outcome: 'An A3 poster, a phone-sized version and two annotated proofs showing how your layout changed.',
    supplies: [
      'A black marker, tape and three sheets of paper',
      'One type family with regular and bold weights',
      'A wall and a phone camera for the distance test'
    ],
    outcomes: [
      'Build a hierarchy using size, weight and space.',
      'Spot uneven spacing between pairs of letters.',
      'Adapt the same design for print and a small screen.'
    ],
    weeks: [
      [
        'Choose the first read',
        'Sort the event details by importance. Sketch three layouts in five minutes, giving each one a different starting point.',
        'Three small black-and-white studies.'
      ],
      [
        'Tune the spacing',
        'Set the band name large. Look at the space between the A and Z, then compare a tightly set line with a looser one.',
        'One headline at three different spacings.'
      ],
      [
        'Try the street test',
        'Pin your design to a wall. Check which words you can read from the door and bring back the missing information with weight or space.',
        'A marked proof and a second version.'
      ],
      [
        'Take it to print',
        'Compare a reduced print with the full-size layout. Choose a second colour and crop the poster for a phone while keeping the date in view.',
        'A final poster and a matching digital announcement.'
      ]
    ],
    starts: ['2027-01-13T18:00Z', '2027-02-13T10:00Z', '2027-05-12T17:00Z', '2027-09-11T09:00Z'],
    lesson: 'Make a headline stand out',
    term: 'Size',
    unit: 'px',
    min: 18,
    max: 72,
    start: 44,
    style: 'font-size',
    tip: 'Start with the name of the event. Change only its size, keeping the month and the door time in the same place. Where do you look first?',
    experiment: [
      'Set the headline to 18 px. Read both lines out loud in the order you notice them.',
      'Increase it to 60 px. Step back and see how long it takes you to find the door time.',
      'Find the smallest size that still gives the band a clear lead. Try a longer name in the editable poster.'
    ],
    question: 'What makes the headline easier to find without adding another typeface?',
    choices: ['Make every line bold', 'Increase its size relative to the details', 'Add a border to every line'],
    correct: 1,
    feedback:
      'A difference in size gives the eye a starting point. If every line gets louder together, the reading order stays unclear.',
    note: 'Make one word louder',
    resource: 'Gig poster',
    minutes: 15
  },
  {
    slug: 'layout',
    name: 'The editorial grid',
    topic: 'Layout',
    level: 'Intermediate',
    fee: 80,
    tutor: 'Jo Wren',
    portrait: 'jo',
    role: 'Book designer & binder',
    bio: 'Jo designs short-run publications for artists and independent presses. Her classes move between a screen and a folded paper model to see what happens to a page in someone’s hands.',
    project: 'An eight-page zine',
    alt: 'An open architectural zine with red rules and a monochrome photograph',
    brief:
      'Turn a walk through your neighbourhood into a small publication. Pair photographs and short captions across a six-column grid, then fold a proof.',
    fit: 'You have already laid out a page in a design tool or made a paper collage. Bring a short piece of writing and photographs you can use.',
    outcome: 'An eight-page A5 zine with a cover, three interior spreads and a back page, plus a folded paper proof.',
    supplies: [
      'Two sheets of A4 paper and a ruler',
      'Three photographs and a paragraph of your own writing',
      'A page layout app or scissors and a glue stick'
    ],
    outcomes: [
      'Build a six-column grid with a clear inner margin.',
      'Balance image sizes and captions across a fold.',
      'Check the rhythm of a sequence with a paper proof.'
    ],
    weeks: [
      [
        'Plan the page turns',
        'Fold two sheets into a booklet and number the pages. Map out where the reader should pause and where the images should move quickly.',
        'An eight-page thumbnail plan.'
      ],
      [
        'Lay out the feature',
        'Build the centre spread on six columns. Place one photograph across four columns and use two for text. Try breaking just one alignment.',
        'Two versions of the centre spread.'
      ],
      [
        'Bind a working copy',
        'Assemble the full sequence. Mark any text lost in the fold, adjust the inner margins and give the cover a second pass.',
        'A folded zine and a corrected page sequence.'
      ]
    ],
    starts: ['2027-01-16T10:00Z', '2027-02-17T18:00Z', '2027-05-15T09:00Z', '2027-09-15T17:00Z'],
    lesson: 'Give columns room to breathe',
    term: 'Gutter',
    unit: 'px',
    min: 0,
    max: 40,
    start: 12,
    style: 'gap',
    tip: 'The white space between columns is called the gutter. Watch the two blocks as you move them apart. When do they start to look like separate stories?',
    experiment: [
      'Move the gutter to zero. Try to follow the left column without reading across.',
      'Open it up to 40 px. Compare the gap with the width of one column.',
      'Bring the columns back together until they feel related but you can follow each line. Test your choice on paper.'
    ],
    question: 'Which measurement changes the gap between neighbouring columns?',
    choices: ['The gutter', 'The page height', 'The type weight'],
    correct: 0,
    feedback:
      'The gutter signals the end of a line. Wider gaps help separate busy columns, but too much space can split a single story in two.',
    note: 'Find an edge to share',
    resource: 'Six-column grid',
    minutes: 20
  },
  {
    slug: 'colour',
    name: 'Working in colour',
    topic: 'Colour',
    level: 'Beginner',
    fee: 80,
    tutor: 'Eli Park',
    portrait: 'eli',
    role: 'Printmaker & illustrator',
    bio: 'Eli makes screen prints and book covers from cut paper. He teaches colour with scraps of packaging, moving the same shape from sheet to sheet before mixing any ink.',
    project: 'A family of book covers',
    alt: 'Three bright paperback covers with interlocking circles on yellow paper',
    brief:
      'Give three books a shared identity with circles, a few swatches and a simple rule. See how the same ink changes against a new background.',
    fit: 'You are new to colour or often find yourself adding one swatch too many. No drawing experience or specialist software is needed.',
    outcome: 'Three related covers, a labelled colour palette and a short guide to using the series on future titles.',
    supplies: [
      'Offcuts of coloured paper or magazine pages',
      'Scissors, a pencil and a round object to trace',
      'A phone camera with a greyscale setting'
    ],
    outcomes: [
      'Choose a small palette with distinct light and dark values.',
      'Change the apparent colour of a shape through its surroundings.',
      'Use repetition to hold a book series together.'
    ],
    weeks: [
      [
        'Build a small palette',
        'Collect six paper scraps. Sort by brightness, then choose three colours with different jobs in the design.',
        'A three-colour swatch sheet.'
      ],
      [
        'Design a family',
        'Choose one shape and a single position for the title. Move and crop the shape to give each cover its own emphasis.',
        'A row of three cover studies.'
      ],
      [
        'Proof the set',
        'Reduce the covers to thumbnail size. Check them in greyscale, restore contrast where it disappears and document the palette.',
        'Three finished covers and a palette key.'
      ]
    ],
    starts: ['2027-01-20T18:00Z', '2027-02-20T10:00Z', '2027-06-09T17:00Z', '2027-10-02T09:00Z'],
    lesson: 'See colour in context',
    term: 'Hue',
    unit: 'deg',
    min: 0,
    max: 360,
    start: 18,
    style: '--hue',
    tip: 'Both orange circles use exactly the same ink. Change the background on the left and notice how the orange looks warmer or cooler beside its neighbour.',
    experiment: [
      'Begin at 18 degrees. Squint at the left circle and see where the edge starts to disappear.',
      'Turn the background to 210 degrees. Look away, then see which circle you notice first.',
      'Find a background where the two oranges appear most different. Recreate the pair with scraps of paper.'
    ],
    question: 'Which part of the pair changed when you moved the slider?',
    choices: ['The size of each circle', 'The orange ink', 'The left background'],
    correct: 2,
    feedback:
      'The orange stayed the same. Your eye compares the circle with its surroundings, so one ink can appear to change colour.',
    note: 'One orange, two readings',
    resource: 'Cover series',
    minutes: 15
  }
];

export const seats = 12;
export const meetings = (course, start) =>
  course.weeks.map((_, index) => new Date(Date.parse(start) + index * 7 * 86400000));
export const groupId = (course, start) => course.slug + '-' + start.slice(0, 10);
export const uk = (date, options) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', ...options }).format(new Date(date));
export const dateLabel = (date) => uk(date, { day: 'numeric', month: 'short', year: 'numeric' });
export const timeLabel = (date) =>
  uk(date, { weekday: 'long', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
