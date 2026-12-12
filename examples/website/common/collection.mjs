// One entry per title. Each stock count includes copies on loan through this service.
export const books = [
  {
    id: 'beacon',
    title: 'The Last Beacon',
    author: 'Esther Vale',
    category: 'Fiction',
    format: 'Large print',
    pages: 218,
    year: 2025,
    copies: 2,
    shelf: 'Fiction · A3',
    event: 'club',
    colours: ['#193c91', '#fff6e0', '#ff865a'],
    motif: 'beacon',
    blurb:
      'For forty years, Ruth has changed the lamp on the harbour wall. On her last night at work, a second light begins answering from the hill.',
    extract:
      'The first flash came as I was washing out my cup. I counted to six with my hand still in the water. Across the bay, a kitchen window went dark. Then there it was again.',
    note: 'Look for the tide times at the start of every chapter. We read the first two chapters aloud at the circle and everyone had a different idea about the sender.',
    prompt: 'When does an ordinary routine start to feel like a message?'
  },
  {
    id: 'lanes',
    title: 'Between the Lanes',
    author: 'Mick Adey',
    category: 'Local history',
    format: 'Paperback',
    pages: 144,
    year: 2024,
    copies: 3,
    shelf: 'Local shelf · L1',
    event: 'bike',
    colours: ['#f9cb4c', '#20334c', '#e45832'],
    motif: 'street',
    blurb:
      'A postman pieces together the history of twelve Leeds ginnels from delivery notes, conversations and a particularly well-travelled gate.',
    extract:
      'The street ended at number thirty-one. The day’s work did not. Behind the house, where the bricks changed colour, a whole second row of letter boxes waited in the shade.',
    note: 'The hand-drawn maps are small enough to follow on a lunch break. Each walk begins at an ordinary door and takes a turn you might have missed.',
    prompt: 'Which shortcut would you put on a map of your own neighbourhood?'
  },
  {
    id: 'sparrow',
    title: 'Sparrow’s Big Day',
    author: 'Nadi Shah',
    category: 'Children’s',
    format: 'Picture book',
    pages: 32,
    year: 2026,
    copies: 2,
    shelf: 'Family corner · P2',
    event: 'stories',
    colours: ['#b8e3d0', '#133c35', '#fa7040'],
    motif: 'bird',
    blurb:
      'A small bird follows a trail of crumbs across a very busy market. Every page invites a young reader to find the next clue.',
    extract:
      'One crumb on a cabbage. Two on a shoe. Three on the back of the Number Two. Sparrow took a breath. The bus did too.',
    note: 'Try making the sound of the bus together. There’s a second story in the illustrations if you keep an eye on the woman with a yellow umbrella.',
    prompt: 'Can you spot where the crumbs came from before Sparrow does?'
  },
  {
    id: 'ink',
    title: 'Ink on the Table',
    author: 'Jo Baker',
    category: 'Making',
    format: 'Paperback',
    pages: 96,
    year: 2025,
    copies: 2,
    shelf: 'Making · M1',
    event: 'print',
    colours: ['#f7ada8', '#39275c', '#6a4cbb'],
    motif: 'tiles',
    blurb:
      'Eight little magazines made from one sheet of paper, with notes on planning a story and getting two colours to meet.',
    extract:
      'For the first issue we drew only windows. A geranium, a cat, the back of somebody’s television. Put them in a row and you have a street.',
    note: 'We use the second chapter at the print table. The fold-out example shows how much of a surprise the last page can be.',
    prompt: 'If you had only two colours to describe your street, which would you choose?'
  },
  {
    id: 'paper',
    title: 'Paper, Cloth & Thread',
    author: 'Amy Lane',
    category: 'Making',
    format: 'Hardback',
    pages: 156,
    year: 2022,
    copies: 1,
    shelf: 'Making · M2',
    event: 'mending',
    colours: ['#1a594b', '#fff9de', '#ffd468'],
    motif: 'fold',
    blurb:
      'A binder opens her drawers of paper samples and traces the journeys of ten well-used books through a small workshop.',
    extract:
      'A crease holds a little history of the hand that made it. Here, somebody opened the book flat to keep a recipe in sight. Over there a corner was folded, unfolded and folded again.',
    note: 'The close photographs of hinges and stitched sections are easy to follow. Leave time for the last chapter about a school atlas repaired by four different hands.',
    prompt: 'What signs of use would you keep when repairing a favourite book?'
  },
  {
    id: 'rain',
    title: 'After the Rain',
    author: 'Benji Cole',
    category: 'Poetry',
    format: 'Large print',
    pages: 72,
    year: 2023,
    copies: 1,
    shelf: 'Poetry · V2',
    event: 'club',
    colours: ['#c3def9', '#202b60', '#3c69c5'],
    motif: 'rain',
    blurb: 'Short poems about waiting for buses, listening at open windows and the first warm day of the year.',
    extract:
      'The rain has left a second city in the road. For a penny dropped at just the right angle I can ring every bell in the square.',
    note: 'These poems have plenty of space around them. “Closing Time” is a good one to pass round the table, a couple of lines at a time.',
    prompt: 'Which of the sounds would you recognise with your eyes closed?'
  },
  {
    id: 'post',
    title: 'Letters to June',
    author: 'Kath Morton',
    category: 'Fiction',
    format: 'Paperback',
    pages: 284,
    year: 2024,
    copies: 2,
    shelf: 'Fiction · A6',
    event: 'club',
    colours: ['#d44d34', '#fff4dc', '#ffca60'],
    motif: 'letter',
    blurb: 'A box of letters addressed to the wrong flat brings two sisters back to the street where they grew up.',
    extract:
      'June had never lived at number eight. Even so, a new envelope appeared on the mat every April, always a little warmer than the house.',
    note: 'Each sister tells a different version of the same summer. The dates on the envelopes are worth keeping track of.',
    prompt: 'Whose version of the summer did you trust at the halfway point?'
  },
  {
    id: 'seed',
    title: 'A Pocket of Peas',
    author: 'Ida Webb',
    category: 'Children’s',
    format: 'Picture book',
    pages: 40,
    year: 2024,
    copies: 3,
    shelf: 'Family corner · P1',
    event: 'stories',
    colours: ['#fff0a8', '#205042', '#72ae69'],
    motif: 'seed',
    blurb:
      'Kit has six peas and one window box. A story about growing things, sharing them and waiting for the very first shoot.',
    extract:
      'By breakfast on Thursday, Kit had checked the soil eleven times. Under the soil, six little roots were getting on with things.',
    note: 'Open the book flat to see above and below the soil at the same time. The second half makes an excellent counting game.',
    prompt: 'What do you imagine is happening inside a seed?'
  },
  {
    id: 'water',
    title: 'The Shape of Waterways',
    author: 'Malik Anwar',
    category: 'Local history',
    format: 'Hardback',
    pages: 192,
    year: 2023,
    copies: 1,
    shelf: 'Local shelf · L4',
    event: 'bike',
    colours: ['#293b65', '#e8f6ec', '#7ccbc3'],
    motif: 'waves',
    blurb: 'Lock keepers, anglers and boat painters tell the story of a working canal in the north of England.',
    extract:
      'Above the lock the towpath was pale and dusty. Below it, the first wheel of the morning had written a single dark line all the way to the bridge.',
    note: 'The interviews sit alongside archive photographs and modern views taken from the same spot. Start with the double page of painted boat names.',
    prompt: 'Which everyday job on the canal would you most like to see close up?'
  },
  {
    id: 'orange',
    title: 'Orange Sundays',
    author: 'June Park',
    category: 'Poetry',
    format: 'Paperback',
    pages: 88,
    year: 2025,
    copies: 2,
    shelf: 'Poetry · V1',
    event: 'print',
    colours: ['#f68642', '#321842', '#ffdf63'],
    motif: 'citrus',
    blurb: 'A season at a family shop, told in thirty poems short enough to fit on the back of a receipt.',
    extract: 'Before the shutters rise we build the sun again, one orange at a time, until the whole window glows.',
    note: 'The lines get longer as the days draw out. A regular at the print table made a tiny calendar inspired by these poems.',
    prompt: 'Which object from your kitchen would make the first line of a poem?'
  },
  {
    id: 'woods',
    title: 'One More Tree',
    author: 'Alma Okafor',
    category: 'Children’s',
    format: 'Paperback',
    pages: 116,
    year: 2022,
    copies: 2,
    shelf: 'Young readers · J3',
    event: 'stories',
    colours: ['#a8d7e8', '#15323e', '#388360'],
    motif: 'trees',
    blurb:
      'When a tree appears overnight in the school yard, two friends set out to count every tree in their town before another one arrives.',
    extract:
      'On Monday there were twelve. On Tuesday there were thirteen. By Wednesday morning, Mum was suggesting we buy a much longer tape measure.',
    note: 'Short chapters and a fold-out map make this a good first read-aloud novel. Keep a pencil nearby for the clues.',
    prompt: 'Where would you look for the newest tree?'
  },
  {
    id: 'station',
    title: 'The Waiting Room',
    author: 'Ros Hill',
    category: 'Fiction',
    format: 'Large print',
    pages: 246,
    year: 2026,
    copies: 1,
    shelf: 'Fiction · A4',
    event: 'club',
    colours: ['#dcd2fd', '#302763', '#ea755f'],
    motif: 'clock',
    blurb:
      'Five strangers miss the last train on a snowbound evening. Someone has left a suitcase with a very familiar name.',
    extract:
      'The clock on platform two had lost its minute hand to a pigeon. Inside the station everyone carried a different time.',
    note: 'Told in five voices, with a little illustration at the head of each chapter. A satisfying choice for readers who enjoy piecing together a puzzle.',
    prompt: 'Which of the five would you ask to look after your bag?'
  }
];
export const bookById = (id) => books.find((b) => b.id === id);
export const stock = books.map(({ id, title, author, copies, shelf }) => ({ id, title, author, copies, shelf }));
