// Shared copy and weekly schedule. Days use the same numbering as Date.getDay().
export const centre = {
  address: '12 Clover Lane, Bristol',
  email: 'hello@pipandplay.example',
  hours: 'Tue–Sun, 9 am–5 pm',
  playPrice: 9,
  classPrice: 12,
  partyPrice: 195
};

export const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const classes = [
  {
    id: 'sensory',
    name: 'Splash & scoop',
    ages: [1, 3],
    days: [2, 5],
    time: '10 am',
    alt: 'A toddler pouring water from a yellow jug with a grown-up',
    description: 'Pour, scoop and make tiny waves at the water table. We try words like full, empty, heavy and light.',
    bring: 'Bring a change of clothes. We have aprons and towels.'
  },
  {
    id: 'building',
    name: 'Little builders',
    ages: [3, 6],
    days: [3, 6],
    time: '11 am',
    alt: 'Two friends balancing colourful blocks on a wooden arch',
    description:
      'Can a bridge hold a toy truck? Build together, try a new shape and find out what makes a tower wobble.',
    bring: 'Bring your favourite small toy to test the bridges, or borrow one of ours.'
  },
  {
    id: 'paint',
    name: 'Messy makers',
    ages: [2, 6],
    days: [4, 6],
    time: '2 pm',
    alt: 'A young artist in a yellow apron mixing paint on paper',
    description:
      'Roll, stamp and brush big sheets of paper. Little artists mix their own colours and take a painting home.',
    bring: 'Wear something you can get messy. We supply the paint and paper.'
  },
  {
    id: 'story',
    name: 'Story circle',
    ages: [1, 5],
    days: [4, 0],
    time: '10 am',
    alt: 'An educator reading a picture book to a small group of children',
    description: 'Follow the pictures, join in with animal sounds and act out a favourite scene with soft puppets.',
    bring: 'A favourite cuddly friend is welcome on the story rug.'
  }
];

// Each idea borrows the age range and photo of its matching class.
export const posts = [
  {
    slug: 'two-colour-garden',
    title: 'Paint a garden with two colours',
    classId: 'paint',
    date: '2026-06-12',
    minutes: 15,
    summary: 'Start with blue and yellow. See how many shades of green can grow on one sheet of paper.',
    opening:
      'Last Thursday a little painter made a green so dark she called it “midnight grass”. By the end of the session we had pea green, pond green and a particularly good dinosaur green. Here’s how to grow a garden of your own.',
    supplies: ['Blue and yellow washable paint', 'A wide paintbrush', 'A sheet of paper', 'A plate for mixing'],
    steps: [
      [
        'Plant a few seeds',
        'Put a little of each colour at opposite ends of the plate. Make a row of yellow dots along the bottom of the paper. Leave a big stretch of sky above them.'
      ],
      [
        'Find the first green',
        'Touch the tip of a yellow brush to the blue. Swirl it in the middle of the plate and pull a tall stem up from one of the dots. What would you call that colour?'
      ],
      [
        'Grow the rest',
        'Let your child choose which paint to add next. Turn the brush sideways to print leaves, then stand it on end to make blades of grass. Give each plant a different green.'
      ]
    ],
    twist:
      'When the picture is dry, take it to the window. Can you spot a tree, a front door or a passing bus that matches one of your greens?'
  },
  {
    slug: 'noisy-story',
    title: 'Give a story a soundtrack',
    classId: 'story',
    date: '2026-06-05',
    minutes: 10,
    summary: 'Turn the pages of a favourite book together and listen for the rain, the bus and the bear.',
    opening:
      'We once read a whole book about a bear without getting beyond the first page. Someone gave the bear a very squeaky sneeze and everybody wanted another go. For this game, the words can wait.',
    supplies: ['A familiar picture book', 'A cosy spot for two'],
    steps: [
      [
        'Choose a sound',
        'Let your child open the book anywhere. Point to one thing in the picture and give it a voice. A bus might rumble low in your throat or toot twice as it turns a corner.'
      ],
      [
        'Wait for an answer',
        'Make the noise again, then leave a little gap. A look, a clap or a wiggle can be the answer. Copy it back and see if you can get a conversation going.'
      ],
      [
        'Conduct the story',
        'Put your child in charge of turning the pages. Each time your noisy character appears, wait for a signal to start. When the book shuts, everything goes quiet.'
      ]
    ],
    twist: 'Swap voices on the second read. What happens when the bus starts to sneeze and the bear goes beep beep?'
  },
  {
    slug: 'bridge-for-bear',
    title: 'Build a bridge for Bear',
    classId: 'building',
    date: '2026-05-29',
    minutes: 20,
    summary: 'A tea towel makes a fine river. Can a favourite toy get to the other side with dry paws?',
    opening:
      'Bear has a picnic to get to and there’s a river in the way. At Little builders we usually start by asking how wide the river should be. One morning it ran all the way across the play room.',
    supplies: ['A favourite soft toy', 'A tea towel', 'Large building blocks', 'A piece of stiff card'],
    steps: [
      [
        'Make a river',
        'Fold the towel into a narrow strip and lay it on the floor. Put Bear on one bank. Let your child decide where the picnic will be on the other side.'
      ],
      [
        'Try a crossing',
        'Build a short tower on each bank and lay the card across the gap. Walk Bear over slowly. Stop in the middle to see where the card bends.'
      ],
      [
        'Change one thing',
        'Ask what might help Bear stay dry. Move the towers closer together, add a support in the middle or fold the card along its edges. Give Bear another turn.'
      ]
    ],
    twist:
      'Unfold the towel to make the river wider. Will the same bridge stretch across, or does Bear need a little island halfway?'
  },
  {
    slug: 'tiny-cafe',
    title: 'Open a tiny café',
    classId: 'sensory',
    date: '2026-05-22',
    minutes: 5,
    summary: 'Two cups, an empty jug and a very thirsty customer are all you need for a round of pretend tea.',
    opening:
      'At our water table, the first question is often “Would you like a cup of tea?” We took the same game to the story rug with an empty jug. The menu grew to include cloud juice and cups of sunshine.',
    supplies: ['Two unbreakable cups', 'A small empty jug', 'A toy to join you'],
    steps: [
      [
        'Set the table',
        'Sit together on the floor and put a cup in front of the toy. Hold out the other cup and see who your child thinks should have it.'
      ],
      [
        'Pour a cup',
        'Tip the empty jug over a cup and make a long pouring sound. Stop suddenly and say “Full!” Have a noisy sip, then turn the cup upside down to show it’s empty.'
      ],
      [
        'Hand over the café',
        'Offer your child the jug. Follow their lead, even if your cup gets twelve refills and the toy drinks straight from the jug. Ask for one last cup before closing time.'
      ]
    ],
    twist: 'Let a new customer arrive. A mouse might want the tiniest drop, while an elephant might need the whole jug.'
  }
];
