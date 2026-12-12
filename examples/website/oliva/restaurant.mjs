// Public details and service rules shared by the website and the optional reservation server.
export const venue = {
  name: 'Oliva',
  address: '17 Juniper Street, Bath',
  location: 'Bath, England',
  email: 'table@oliva.example',
  zone: 'Europe/London',
  window: 90,
  notice: 90,
  // Use local dates such as '2027-01-06' for holidays or full closures.
  closures: [],
  closedDays: [1],
  services: [
    { name: 'Lunch', open: '12:00', end: '15:00', times: ['12:00', '12:30', '13:00', '13:30', '14:00'] },
    { name: 'Dinner', open: '18:00', end: '22:00', times: ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30'] }
  ],
  rooms: {
    Main: { name: 'Main dining room', min: 1, max: 7, capacity: 24, lead: 0 },
    Private: { name: 'Garden room', min: 8, max: 16, capacity: 16, lead: 2 }
  },
  feasts: [
    {
      name: 'Garden lunch',
      price: 38,
      service: 'Lunch',
      story: 'A long lunch with antipasti, a bowl of pasta and a sweet finish.',
      courses: [
        'Rosemary focaccia, marinated olives and fennel salad',
        'Spinach ravioli with sage butter and dressed leaves',
        'Lemon sorbet and almond biscuits'
      ]
    },
    {
      name: 'House feast',
      price: 46,
      service: '',
      story: 'Two pastas passed around the table, followed by a dessert to share.',
      courses: [
        'Warm focaccia, burrata, roasted squash and crostini',
        'Pappardelle al ragù, mushroom linguine and bitter leaves',
        'Vanilla panna cotta and espresso'
      ]
    },
    {
      name: 'Celebration supper',
      price: 58,
      service: 'Dinner',
      story: 'Four courses at candlelight, with a slow roast at the centre.',
      courses: [
        'Citrus, fennel and olives with freshly baked focaccia',
        'Spinach and ricotta ravioli with sage',
        'Slow-roasted shoulder of lamb, potatoes and greens',
        'Dark chocolate torta, mascarpone and coffee'
      ]
    }
  ],
  drinks: [
    { name: 'Order drinks on the day', short: 'Choose at the table', price: 0 },
    { name: 'Citrus spritz and sparkling water', short: 'Spritz & water', price: 7 },
    { name: 'House aperitivo and a glass of wine', short: 'Aperitivo & wine', price: 14 }
  ]
};
if (!/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(venue.email))
  throw new Error('Set a public reservations email in restaurant.mjs');
export const week = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const closing = venue.closedDays.map((d) => week[d] + 's').join(' and ');
export const hours = venue.services.map((s) => s.name + ' ' + s.open + '–' + s.end).join(' · ');
export const cash = (n) => '£' + n.toLocaleString('en-GB', { maximumFractionDigits: 2 });
export const locationNotes = [
  [
    'On foot',
    'Look for the olive-green awning and the potted olive tree at number 17. The front door opens straight into the dining room.'
  ],
  [
    'By car or taxi',
    'Ask for the Juniper Street entrance. There is a short drop-off outside and no private parking. Leave time to walk from a city-centre car park.'
  ],
  [
    'Access',
    'The main entrance and dining room are step-free. There is an accessible loo off the main room. A low step leads out to the courtyard. Tell us your seating needs when you book.'
  ],
  [
    'At the table',
    'Children are welcome at both services. Include every child in the guest count and let us know how many high chairs to set out. Assistance dogs are welcome.'
  ]
];
export const policies = [
  [
    'Do I need to book?',
    'We keep a few places for walk-ins in the main room. For a specific time or a table together, send a request in advance. Your table is held once you have confirmation.'
  ],
  [
    'Can you adapt a dish?',
    'Tell us about allergies and dietary needs before you visit. Our team can discuss the ingredients and shared preparation areas with you. Please check again with your server before ordering.'
  ],
  [
    'How long is the table ours?',
    'Allow two hours in the main room, up to the end of service. The garden room is yours for one whole lunch or dinner service. If you need more time, ask about an early sitting.'
  ],
  [
    'What if our plans change?',
    'Use your private request link, if you have one, to check the status or cancel. You can also reply to the restaurant with your name, date and time. For a different party size or date, contact us before making a second request.'
  ],
  [
    'Can I bring a cake?',
    'For celebrations in the garden room, tell us what you have in mind when you enquire. We’ll agree on storage and serving arrangements with you in advance.'
  ]
];
