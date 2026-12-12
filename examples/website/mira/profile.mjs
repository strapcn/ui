// Personal details used across the site, résumé, contact card and enquiry form.
// Use plain text here. Set pdf to '' to offer just the printable résumé.
export const profile = {
  name: 'Mira Sen',
  first: 'Mira',
  title: 'Product designer and front-end developer',
  location: 'London, UK',
  timezone: 'Europe/London',
  availability: 'Available for work',
  email: 'hello@mira.example',
  pdf: 'mira-sen.pdf',
  portrait: 'mira',
  portraitAlt: 'Mira smiling in a print studio beside orange and pink prints',
  intro: 'I’m a product designer and front-end developer based in London. I build tools for creative people.',
  summary:
    'I design and build digital products for publishers, cultural organisations and small software teams. I take a project from a first conversation through prototypes, production CSS and the last keyboard check.',
  hours: 'I work Monday to Thursday, 9 am to 5 pm London time. I’m happy to work remotely with a few hours of overlap.',
  reply:
    'I reply within two working days with questions, a suggested next step or a referral if someone else would be a better fit.',
  education: 'BA Graphic Communication, Northbank College of Art',
  study: '2014–2017',
  // Optional public links, for example [['GitHub', 'https://github.com/your-handle']].
  links: []
};

export const roles = [
  {
    years: '2023–present',
    company: 'Independent',
    title: 'Product designer & developer',
    summary: 'I partner directly with founders and in-house teams on commerce, editorial websites and mobile products.',
    points: [
      'Mapped the journey from basket to receipt for Folio and reduced the guest checkout prototype from five steps to three.',
      'Designed Stride’s weekly training view and built an accessible player and programme guide for Airtime.'
    ]
  },
  {
    years: '2020–2023',
    company: 'Cove',
    title: 'Senior product designer',
    summary: 'I led checkout design and worked with two engineers on a shared component library.',
    points: [
      'Brought payment, delivery and account settings onto a common set of form controls.',
      'Paired design files with keyboard tests and working examples for loading, success and failure states.'
    ]
  },
  {
    years: '2017–2020',
    company: 'Plot Studio',
    title: 'Designer',
    summary: 'I designed identities and editorial sites for independent arts organisations.',
    points: [
      'Translated print layouts into responsive type scales and reusable page templates.',
      'Ran publishing sessions with editors using real articles, captions and image crops.'
    ]
  }
];

export const skills = [
  ['Product design', 'Interviews, journey mapping, usability testing, prototyping and interaction design'],
  ['Visual design', 'Editorial layouts, typography, visual identity, Figma libraries and design systems'],
  ['Development', 'Semantic HTML, CSS, JavaScript, Git, responsive interfaces and accessibility testing']
];

export const services = [
  {
    name: 'Product design',
    role: 'A project partner',
    length: '2–6 weeks',
    text: 'Bring a flow that people abandon or a new idea you need to test. We’ll sit with the people using it and build the smallest version that answers the hard question.',
    deliverable: 'A journey map, a prototype and a prioritised set of changes.',
    project: 'folio'
  },
  {
    name: 'Websites & front end',
    role: 'A website build',
    length: '4–10 weeks',
    text: 'I work with your real articles, images and product data from the start. We’ll design for the person publishing the next story as carefully as for the person reading it.',
    deliverable: 'Responsive pages, reusable components and a publishing guide.',
    project: 'airtime'
  },
  {
    name: 'Team workshops',
    role: 'A workshop facilitator',
    length: 'Half or full day',
    text: 'When a team is stuck between two approaches, I plan a working session around a decision. Bring the people who will design, build and support the result.',
    deliverable: 'A decision record, sketches and a named owner for each next step.',
    project: 'cove'
  }
];

export const process = [
  [
    'Start with a real task',
    'On the first call I ask you to show me where someone gets stuck. We agree who the work serves and how we’ll tell whether it helped.'
  ],
  [
    'Make a rough version',
    'I sketch the uncertain parts and turn one into a small, working prototype. I share it early so the team can break it before we commit to the details.'
  ],
  [
    'Test the edges',
    'We try long names, empty lists, dropped connections and keyboard navigation. I pair with an engineer to agree what each state should do.'
  ],
  [
    'Leave a usable handover',
    'You get the source files, a walkthrough and a short record of what we decided. We schedule a check-in after release to look at the first questions from customers.'
  ]
];

export const feedback = {
  text: 'Mira sat with our booksellers before sketching a single screen. You can see that care in the way the new shop works.',
  by: 'Lou Lane, founder of Folio'
};
