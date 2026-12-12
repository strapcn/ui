// Each line lists a dish, description, price, preference and optional service and recipe.
export const food = [
  [
    'For the table',
    [
      ['Rosemary focaccia', 'House olive oil, sea salt', 6, 'Vegan', '', 'focaccia'],
      ['Marinated olives', 'Orange peel, fennel seed, chilli', 5, 'Vegan'],
      ['White bean crostini', 'Grilled sourdough, cannellini beans, fried sage', 8, 'Vegan'],
      ['Burrata & roast squash', 'Pumpkin seeds, brown butter, balsamic', 12, 'Vegetarian'],
      ['Orange & fennel salad', 'Blood orange, shaved fennel, black olives', 9, 'Vegan', '', 'citrus'],
      ['Tuscan chicken liver pâté', 'Warm toast, pickled shallots', 10]
    ]
  ],
  [
    'Pasta & rice',
    [
      ['Pappardelle al ragù', 'Hand-cut ribbons, slow-cooked beef, parmesan', 19],
      ['Wild mushroom linguine', 'Chestnut and oyster mushrooms, garlic, parsley, lemon', 17, 'Vegan', '', 'linguine'],
      ['Spinach ravioli', 'Ricotta, sage butter, vegetarian hard cheese', 18, 'Vegetarian'],
      ['Squash risotto', 'Roast squash, rosemary oil, toasted hazelnuts', 17, 'Vegan', 'Lunch'],
      ['Crab tagliolini', 'White crab, chilli, white wine, lemon', 24, '', 'Dinner']
    ]
  ],
  [
    'From the stove',
    [
      ['Aubergine parmigiana', 'Baked aubergine, tomato, basil and mozzarella', 17, 'Vegetarian'],
      ['Grilled sea bream', 'Lemon, capers, parsley and crushed potatoes', 25],
      ['Porchetta panino', 'Focaccia, slow-roast pork and salsa verde', 14, '', 'Lunch'],
      ['Slow-roasted lamb shoulder', 'Cannellini beans, rosemary and winter greens', 27, '', 'Dinner']
    ]
  ],
  [
    'Alongside',
    [
      ['Bitter leaves', 'Radicchio, mustard and red wine vinaigrette', 6, 'Vegan'],
      ['Garlic greens', 'Cavolo nero, lemon and chilli flakes', 6, 'Vegan'],
      ['Rosemary potatoes', 'Roast garlic, flaky salt', 6, 'Vegan']
    ]
  ],
  [
    'Something sweet',
    [
      ['Vanilla panna cotta', 'Sour cherries, almond biscuits', 8],
      ['Chocolate torta', 'Dark chocolate, mascarpone and sea salt', 9, 'Vegetarian'],
      ['Lemon sorbet', 'Fresh mint and candied peel', 6, 'Vegan'],
      ['Affogato', 'Vanilla gelato, espresso poured at the table', 7, 'Vegetarian']
    ]
  ]
];
export const dishes = food.flatMap(([, rows]) => rows);
export const lunch = {
  price: 24,
  first: ['White bean crostini', 'Orange & fennel salad'],
  second: ['Wild mushroom linguine', 'Squash risotto', 'Porchetta panino']
};
export const drinks = [
  [
    'Aperitivo',
    [
      ['House spritz', 'Bitter orange, prosecco, soda, rosemary', 'Glass', 10],
      ['Negroni', 'London dry gin, red vermouth, bitter aperitif', 'Glass', 11],
      ['Elderflower bellini', 'Elderflower, lemon and prosecco', 'Glass', 9]
    ]
  ],
  [
    'Italian wines',
    [
      ['Prosecco brut', 'Veneto · Pear and a crisp, dry finish', '125 ml / bottle', 8, 37],
      ['Verdicchio', 'Marche · Green apple, almonds and citrus', '175 ml / bottle', 9, 36],
      ['Pinot grigio', 'Friuli · White peach and a little minerality', '175 ml / bottle', 10, 40],
      ['Cerasuolo d’Abruzzo', 'Abruzzo · A deep rosé with red cherry and herbs', '175 ml / bottle', 10, 39],
      ['Chianti classico', 'Tuscany · Sour cherry, bay leaf and soft tannins', '175 ml / bottle', 12, 47],
      ['Montepulciano', 'Abruzzo · Ripe plum and a peppery finish', '175 ml / bottle', 9, 35]
    ]
  ],
  [
    'Alcohol-free',
    [
      ['Citrus spritz', 'Fresh orange, lemon, rosemary and sparkling water', 'Glass', 6],
      ['Garden cooler', 'Cucumber, mint, apple and soda', 'Glass', 6],
      ['Sicilian lemonade', 'Cloudy lemon and a little cane sugar', '275 ml', 4],
      ['Mineral water', 'Still or sparkling', '750 ml', 4]
    ]
  ],
  [
    'Coffee & tea',
    [
      ['Espresso', 'Single or double', 'Cup', 3, 3.5],
      ['Cappuccino', 'Espresso and steamed milk', 'Cup', 4],
      ['Fresh mint tea', 'Mint leaves and lemon', 'Pot', 4]
    ]
  ]
];
export const pairings = [
  [
    'Orange & fennel salad',
    'Verdicchio',
    'The sharp citrus in the glass picks up the orange. The almond finish works with the olives.',
    'Garden cooler'
  ],
  [
    'Pappardelle al ragù',
    'Chianti classico',
    'Sour cherry and herbs carry through the slow, rich tomato sauce.',
    'Citrus spritz'
  ],
  ['Chocolate torta', 'Espresso', 'A short, dark coffee balances the cool, sweet mascarpone.', 'Fresh mint tea']
];
