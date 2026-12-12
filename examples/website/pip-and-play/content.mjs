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
