// Ingredient amounts are for two servings. Keep times in minutes for the recipe finder.
export const recipes = [
  {
    id: 'risotto',
    title: 'Spring pea risotto',
    season: 'Spring',
    kind: 'Pasta & rice',
    prep: 8,
    cook: 22,
    alt: 'A bowl of green pea risotto with parmesan',
    summary: 'Whole peas, a silky pea purée and a little lemon zest.',
    intro:
      'The first peas arrive still in their pods. Someone always starts shelling them beside the back door, and by lunchtime there’s a green stain on the chopping board. We crush only half the peas so that each spoonful has a few that pop.',
    tools: 'A small saucepan, wide sauté pan, ladle and fork.',
    ingredients: [
      [150, 'g risotto rice'],
      [120, 'g shelled peas'],
      [600, 'ml vegetable stock'],
      [30, 'g grated parmesan'],
      [1, 'tsp lemon zest'],
      [20, 'g unsalted butter']
    ],
    steps: [
      [
        'Prepare the peas',
        'Bring the stock to a simmer. Add the peas for two minutes, then lift them out. Crush half with a fork and a spoonful of stock. Keep the rest whole.'
      ],
      [
        'Toast the grains',
        'Melt half the butter in a wide pan. Add the rice and stir for two minutes. When the edges look translucent and the centres are still white, add a ladle of stock.'
      ],
      [
        'Build a loose wave',
        'Keep the stock hot. Add a little more each time you can draw a path across the bottom of the pan. Start tasting at 16 minutes. Leave a small bite at the centre of each grain.'
      ],
      [
        'Finish off the heat',
        'Fold in both kinds of peas. Remove from the heat and beat in the remaining butter, cheese and lemon zest. Loosen with the last splash of stock and serve on warm plates.'
      ]
    ],
    tip: 'Tilt the pan. A good risotto moves across it in a slow wave. If it stays in a mound, stir in a little hot stock before serving.',
    swap: 'Frozen petits pois work beautifully out of season. Add them straight to the stock and taste after a minute.',
    partner: 'tomatoes'
  },
  {
    id: 'tomatoes',
    title: 'Tomatoes with basil',
    season: 'Summer',
    kind: 'Small plates',
    prep: 15,
    cook: 0,
    alt: 'Sliced red and gold tomatoes with torn basil',
    summary: 'A simple dressing made from the juices on the plate.',
    intro:
      'In August we bring home a box of tomatoes in several colours. The large ones give us broad, soft slices. Small ones hold their shape and catch the sharp dressing. Ten minutes with a little salt brings them together.',
    tools: 'A serrated knife, shallow platter and a small bowl.',
    ingredients: [
      [350, 'g ripe mixed tomatoes'],
      [8, 'basil leaves'],
      [2, 'tbsp extra virgin olive oil'],
      [1, 'tsp red wine vinegar'],
      [1, 'pinch of flaky sea salt']
    ],
    steps: [
      [
        'Cut for texture',
        'Take the tomatoes out of the fridge ahead of time. Slice the largest across the middle, cut the medium ones into wedges and halve the smallest.'
      ],
      [
        'Collect the juice',
        'Layer loosely on a shallow plate, scattering the salt between the slices. Leave for ten minutes. Tip the juices into a small bowl, holding the tomatoes back with a spoon.'
      ],
      [
        'Dress the plate',
        'Whisk the vinegar into the juices, then add the oil in a thin stream. Taste the dressing against a tomato slice and adjust the salt.'
      ],
      [
        'Finish at the table',
        'Spoon the dressing over the plate. Tear the basil leaves by hand and scatter them just before serving. Bring bread to catch the last of the juices.'
      ]
    ],
    tip: 'If the tomatoes are already sharp, start with half the vinegar. You can always whisk in the rest.',
    swap: 'For a sweeter dressing, replace wine vinegar with a few drops of aged balsamic and add a grinding of black pepper.',
    partner: 'focaccia'
  },
  {
    id: 'figs',
    title: 'Honeyed figs',
    season: 'Autumn',
    kind: 'Dessert',
    prep: 8,
    cook: 12,
    alt: 'Warm figs with soft ricotta and chopped pistachios',
    summary: 'Roast figs with orange ricotta and toasted pistachios.',
    intro:
      'A ripe fig feels heavy and soft, with a little give at the stem. We open the fruit like flowers and roast it just long enough for a pool of ruby syrup to collect in the dish. Cold ricotta goes on at the very last moment.',
    tools: 'A small baking dish, microplane and mixing bowl.',
    ingredients: [
      [4, 'ripe figs'],
      [120, 'g ricotta'],
      [2, 'tsp honey'],
      [1, 'tsp finely grated orange zest'],
      [12, 'g toasted pistachios']
    ],
    steps: [
      [
        'Open the figs',
        'Heat the oven to 190°C, or 170°C fan. Trim any long stalks. Cut a deep cross from the top of each fig, keeping the base attached.'
      ],
      [
        'Roast until glossy',
        'Stand the figs in a snug baking dish. Ease them open and spoon over half the honey. Bake for about twelve minutes, until the edges curl and the juices bubble.'
      ],
      [
        'Whip the ricotta',
        'While the figs roast, beat the ricotta with the orange zest until light. Chop the toasted pistachios, leaving a mix of fine crumbs and larger pieces.'
      ],
      [
        'Save every drop',
        'Nestle the warm figs on plates. Spoon in the ricotta, stir the remaining honey into the pan juices and drizzle over. Finish with the pistachios.'
      ]
    ],
    tip: 'Use a baking dish just large enough to hold the figs side by side. In a big tray the small amount of juice can scorch.',
    swap: 'Use ripe plums when figs are scarce. Halve them, remove the stones and roast cut side up until tender.',
    partner: 'linguine'
  },
  {
    id: 'citrus',
    title: 'Orange & fennel salad',
    season: 'Winter',
    kind: 'Small plates',
    prep: 20,
    cook: 0,
    alt: 'Blood orange and fennel salad with black olives',
    summary: 'Sharp winter citrus, shaved fennel and briny olives.',
    intro:
      'Blood oranges are a short winter pleasure. Their colour can range from amber to almost purple, so we mix them with ordinary oranges and let the slices overlap. The juice left on the board becomes the dressing.',
    tools: 'A sharp knife, large bowl, citrus juicer and clean tea towel.',
    ingredients: [
      [1, 'blood orange'],
      [1, 'navel orange'],
      [1, 'small fennel bulb'],
      [12, 'pitted black olives'],
      [2, 'tbsp olive oil'],
      [1, 'tsp lemon juice'],
      [1, 'pinch of salt']
    ],
    steps: [
      [
        'Crisp the fennel',
        'Keep a few green fronds for later. Halve the bulb, cut out the firm core and slice into very thin half-moons. Drop them into cold water for ten minutes.'
      ],
      [
        'Slice the fruit',
        'Trim both ends from each orange. Stand upright and follow the curve of the fruit to cut away the peel and white pith. Slice crosswise into rounds.'
      ],
      [
        'Make a bright dressing',
        'Spoon the juice from the board into a bowl. Whisk in the lemon, oil and salt. Drain the fennel and pat it dry before tossing it in half the dressing.'
      ],
      [
        'Layer and serve',
        'Arrange the oranges on a broad plate. Tuck the dressed fennel between the slices, add the olives and finish with the rest of the dressing and the fronds.'
      ]
    ],
    tip: 'Dry the fennel thoroughly. Even a little water clinging to the slices will dilute the dressing.',
    swap: 'Try pink grapefruit and clementines together. Taste before adding the lemon juice.',
    partner: 'linguine'
  },
  {
    id: 'focaccia',
    title: 'Rosemary focaccia',
    season: 'All year',
    kind: 'Bread',
    prep: 15,
    cook: 25,
    rest: 120,
    alt: 'Golden focaccia with rosemary and sea salt',
    summary: 'A small, deeply dimpled loaf with a crisp olive oil crust.',
    intro:
      'We put the bread on the table while the kitchen finishes the first plates. This version makes a small loaf with a generous amount of crust. The dough does most of the work while it rests.',
    tools:
      'A mixing bowl, flexible spatula and a 15 cm square tin for two. Use a larger tray or extra tins as you scale up.',
    ingredients: [
      [160, 'g strong white bread flour'],
      [125, 'ml lukewarm water'],
      [2, 'g instant yeast'],
      [3, 'g fine salt'],
      [2, 'tbsp olive oil'],
      [1, 'sprig of rosemary'],
      [1, 'pinch of flaky sea salt']
    ],
    steps: [
      [
        'Stir a soft dough',
        'Mix the flour, yeast and fine salt. Pour in the water and stir until there are no dry pockets. Cover and rest for twenty minutes.'
      ],
      [
        'Fold and rise',
        'With wet hands, pull an edge of dough up and fold it into the centre. Turn the bowl and repeat three times. Cover and leave for about an hour, until puffed and nearly doubled.'
      ],
      [
        'Fill the tin',
        'Pour half the oil into the tin and turn the dough gently to coat. Ease it towards the edges, cover and rest for another forty minutes. Heat the oven to 220°C, or 200°C fan.'
      ],
      [
        'Dimple and bake',
        'Drizzle with the remaining oil. Press your fingertips deep into the dough, scatter rosemary leaves and flaky salt, and bake for 20–25 minutes. Lift out when golden underneath and cool on a rack.'
      ]
    ],
    tip: 'If the dough pulls back from the corners, leave it alone for ten minutes and then stretch it gently again.',
    swap: 'Press halved cherry tomatoes into the dimples along with the rosemary. Place them cut side up so the edges caramelise.',
    partner: 'tomatoes'
  },
  {
    id: 'linguine',
    title: 'Mushroom linguine',
    season: 'Autumn',
    kind: 'Pasta & rice',
    prep: 10,
    cook: 15,
    alt: 'Linguine with golden mushrooms, parsley and lemon zest',
    summary: 'Deeply browned mushrooms with garlic, parsley and lemon.',
    intro:
      'The scent of mushrooms hitting a hot pan carries right through the dining room. Give them room and a little patience. The golden bits left behind will season every strand of pasta.',
    tools: 'A large saucepan, wide frying pan, tongs and a mug for pasta water.',
    ingredients: [
      [180, 'g dried linguine'],
      [250, 'g mixed chestnut and oyster mushrooms'],
      [2, 'tbsp olive oil'],
      [1, 'garlic clove'],
      [10, 'g flat-leaf parsley'],
      [1, 'tsp lemon zest'],
      [1, 'tsp salt for the water']
    ],
    steps: [
      [
        'Get everything ready',
        'Put a large pan of salted water on to boil. Brush the mushrooms clean, slice the chestnuts and tear the oyster mushrooms. Slice the garlic and chop the parsley.'
      ],
      [
        'Brown in batches',
        'Heat the oil in the frying pan. Lay the mushrooms in a single layer and leave for two minutes before turning. Cook until golden, working in batches if needed.'
      ],
      [
        'Save a mug of water',
        'Boil the linguine for one minute less than the packet suggests. Scoop out a mug of cooking water. Return all the mushrooms to the frying pan and stir in the garlic for thirty seconds.'
      ],
      [
        'Bring it together',
        'Lift the pasta into the frying pan and add a splash of cooking water. Toss over the heat until glossy. Stir through the parsley and lemon zest and divide between warm bowls.'
      ]
    ],
    tip: 'If the mushrooms start to release liquid, let it evaporate before turning them. Once the pan is dry they can brown again.',
    swap: 'Use tagliatelle or spaghetti and follow the cooking time for the shape you choose.',
    partner: 'figs'
  }
];
export function duration(mins) {
  const h = Math.floor(mins / 60),
    m = mins % 60;
  return [h ? h + ' hr' : '', m ? m + ' min' : ''].filter(Boolean).join(' ');
}
export const total = (r) => r.prep + r.cook + (r.rest || 0);
