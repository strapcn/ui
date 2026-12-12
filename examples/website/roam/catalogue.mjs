// Edit public store details here. Amounts are in pounds, weights in grams.
export const store = {
  name: 'Roam',
  base: 'Inverness, Scotland',
  email: 'shop@roam.example',
  returnDays: 30,
  reply: 'within two working days',
  delivery: [
    { id: 'standard', label: 'Standard UK', price: 0, eta: '3–5 working days' },
    { id: 'express', label: 'Express UK', price: 6, eta: '1–2 working days' }
  ]
};
if (!/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(store.email)) throw new Error('Set a public shop email in catalogue.mjs');
export const fit = [
  ['S', 84, 91, 82, 89],
  ['M', 92, 99, 90, 97],
  ['L', 100, 107, 98, 105],
  ['XL', 108, 116, 106, 114]
];
const sizes = fit.map((row) => row[0]);
export const products = [
  {
    id: 'ridge',
    name: 'Ridge 24',
    price: 96,
    group: 'Packs',
    weight: 720,
    colors: ['Ember', 'Black'],
    sizes: ['24 litres'],
    stock: [[12], [7]],
    material: 'Ripstop nylon',
    fit: '48 × 28 × 18 cm',
    purpose: 'Long day walks',
    story: 'weekend',
    image: 'trail',
    intro:
      'A full day’s worth of space for a second layer, a packed lunch and a camera. Cinch the sides down on the way home.',
    features: [
      ['Quick access', 'The front zip keeps a map and gloves clear of the main compartment.'],
      ['Even carry', 'Two compression straps pull a part-full load closer to the back.'],
      ['Room on either side', 'Stretch pockets hold a bottle upright and leave space inside for soft layers.']
    ],
    care: 'Empty the pockets, brush off dried grit and wipe the nylon with a soft damp cloth. Leave the zips open to dry away from direct heat.',
    sizeNote:
      'Measure from the base of your neck to the top of your hips. The fixed back suits a torso between 43 and 51 cm.',
    partners: ['drift', 'burn', 'tarn', 'cairn']
  },
  {
    id: 'moor',
    name: 'Moor 16',
    price: 74,
    group: 'Packs',
    weight: 540,
    colors: ['Moss', 'Black'],
    sizes: ['16 litres'],
    stock: [[6], [4]],
    material: 'Waxed canvas',
    fit: '40 × 26 × 15 cm',
    purpose: 'Short walks & train days',
    story: 'weekend',
    image: 'moorland',
    intro:
      'A compact flap-top pack with space for a camera, lunch and the train home. The canvas softens and creases as you use it.',
    features: [
      ['Wide opening', 'Lift the flap to see the whole bag and pack flat items against the back.'],
      ['Tidy straps', 'Two adjustable buckles close over a rolled jumper at the top.'],
      ['Small essentials', 'An inside slip pocket separates a travel card and keys from the main load.']
    ],
    care: 'Brush the canvas when dry. Use cold water on marks, skip detergent and leave to air dry. Rewax high-wear folds when they look dry.',
    sizeNote: 'The short back fits a 39–47 cm torso. If a full change of clothes comes along, consider Ridge 24.',
    partners: ['cairn', 'burn', 'glen', 'scree']
  },
  {
    id: 'drift',
    name: 'Drift shell',
    price: 125,
    group: 'Apparel',
    weight: 245,
    colors: ['Cobalt', 'Black'],
    sizes,
    stock: [
      [5, 8, 6, 2],
      [6, 7, 3, 0]
    ],
    material: 'Recycled nylon',
    fit: 'Relaxed fit',
    purpose: 'Wind & passing showers',
    story: 'layers',
    image: 'mist',
    intro:
      'A lightweight outer layer with room over a fleece. Pull it out of your pack when the breeze picks up, then roll it down small again.',
    features: [
      ['An easy layer', 'A slightly dropped hem covers your waistband when you reach forward.'],
      ['Adjustable hood', 'A drawcord brings the edge closer around your face when the wind changes.'],
      ['Two zipped pockets', 'Keep your phone and a spare hat close without opening the main zip.']
    ],
    care: 'Fasten the zips and follow the sewn-in wash label. Use a mild liquid wash, rinse well and hang to dry. Avoid fabric softener.',
    sizeNote:
      'Cut to sit over a midlayer. Choose your usual size for light layers, or the larger size if you are between measurements.',
    partners: ['tarn', 'glen', 'ridge', 'burn']
  },
  {
    id: 'tarn',
    name: 'Tarn beanie',
    price: 26,
    group: 'Apparel',
    weight: 76,
    colors: ['Charcoal', 'Black'],
    sizes: ['One size'],
    stock: [[11], [5]],
    material: 'Merino wool',
    fit: 'Head 54–60 cm',
    purpose: 'Cool starts',
    story: 'pause',
    image: 'pause',
    intro:
      'A soft rib knit with a generous cuff. Fold it up for a closer fit or roll it down over your ears at the first stop.',
    features: [
      ['A deep fold', 'The turned cuff puts a second layer of wool over your ears.'],
      ['Stretch rib', 'A flexible knit settles close without a back seam pressing under a hood.'],
      ['Packs flat', 'Fold the crown into the cuff and tuck it in a jacket pocket.']
    ],
    care: 'Hand wash in cool water with wool detergent. Press in a towel without twisting, reshape and dry flat.',
    sizeNote: 'Measure just above the ears. The knit stretches from 54 to 60 cm and relaxes a little with wear.',
    partners: ['drift', 'glen', 'moor', 'scree']
  },
  {
    id: 'scree',
    name: 'Scree 2',
    price: 38,
    group: 'Packs',
    weight: 155,
    colors: ['Ochre'],
    sizes: ['2 litres'],
    stock: [[8]],
    material: 'Ripstop nylon',
    fit: '23 × 14 × 6 cm',
    purpose: 'Essentials only',
    story: 'pockets',
    image: 'bench',
    intro:
      'A small crossbody bag for the things you reach for at every stop. Keep the front pocket for tickets and the longer zip for your phone.',
    features: [
      ['Two compartments', 'A short outside zip separates coins and keys from your screen.'],
      ['Across the body', 'Adjust the webbing for a close fit over a tee or a loose fit over a shell.'],
      ['Bright lining', 'Light fabric inside makes a dark cable easier to find.']
    ],
    care: 'Wipe clean by hand. Give the zip teeth a gentle brush to remove grit and air dry fully before storage.',
    sizeNote: 'The adjustable strap measures 65–120 cm end to end. Check the fit over the bulkiest layer you wear.',
    partners: ['cairn', 'glen', 'moor', 'burn']
  },
  {
    id: 'glen',
    name: 'Glen fleece',
    price: 88,
    group: 'Apparel',
    weight: 410,
    colors: ['Oat'],
    sizes,
    stock: [[4, 5, 3, 2]],
    material: 'Recycled polyester pile',
    fit: 'Regular fit',
    purpose: 'Extra warmth',
    story: 'layers',
    image: 'mist',
    intro:
      'A soft pile pullover for early trains and long stops. The high collar tucks under a shell and the quarter zip opens up on the climb.',
    features: [
      ['Stand collar', 'A tall soft edge keeps the back of your neck covered.'],
      ['Chest storage', 'A contrast pocket holds a travel pass within reach.'],
      ['Low bulk cuffs', 'Bound edges sit comfortably under the sleeves of an outer layer.']
    ],
    care: 'Turn inside out, close the zip and use a gentle cycle as directed on the label. Air dry, then lift the pile gently by hand.',
    sizeNote:
      'Regular through the shoulders. Pick your measured size for a base layer underneath, or size up for a looser fit.',
    partners: ['drift', 'tarn', 'moor', 'cairn']
  },
  {
    id: 'burn',
    name: 'Burn 750',
    price: 32,
    group: 'Accessories',
    weight: 335,
    colors: ['Lime'],
    sizes: ['750 ml'],
    stock: [[14]],
    material: 'Stainless steel',
    fit: 'Ø 7.6 × 27 cm',
    purpose: 'Day trips',
    story: 'pause',
    image: 'pause',
    intro:
      'A reusable insulated bottle with a wide loop and a textured finish. Easy to spot on a busy picnic table or in the side of a pack.',
    features: [
      ['Double wall', 'A vacuum gap separates the drink from the outer steel wall.'],
      ['Screw lid', 'A removable seal lets you clean around the rim.'],
      ['Carry loop', 'Lift it out with one finger when the side pocket is full.']
    ],
    care: 'Wash by hand with warm soapy water. Remove the seal, rinse each piece and dry with the lid off.',
    sizeNote:
      'Check a bottle pocket against the 7.6 cm diameter. The dimensions include the lid and loop. Listed weight is empty.',
    partners: ['ridge', 'moor', 'cairn', 'tarn']
  },
  {
    id: 'cairn',
    name: 'Cairn cap',
    price: 29,
    group: 'Accessories',
    weight: 62,
    colors: ['Rust'],
    sizes: ['One size'],
    stock: [[9]],
    material: 'Nylon weave',
    fit: 'Head 53–61 cm',
    purpose: 'Bright days',
    story: 'pockets',
    image: 'moorland',
    intro:
      'A five-panel cap with a short curved peak. Its soft crown flattens into a pack and comes back into shape with a shake.',
    features: [
      ['Low profile', 'The crown sits close and leaves room for a hood.'],
      ['Adjustable back', 'A small slider fine-tunes the fit.'],
      ['Stitched peak', 'A flexible brim keeps its shallow curve without a rigid insert.']
    ],
    care: 'Spot clean the sweatband with a mild detergent and a damp cloth. Reshape over a rolled towel and dry out of direct sunlight.',
    sizeNote:
      'Measure above the brows and around the widest part of your head. The rear strap adjusts from 53 to 61 cm.',
    partners: ['scree', 'drift', 'burn', 'moor']
  }
];
export const product = (id) => products.find((p) => p.id === id);
export const colors = {
  Ember: '#d65b1d',
  Black: '#191c1c',
  Moss: '#666747',
  Cobalt: '#184ea8',
  Charcoal: '#44454a',
  Ochre: '#efb521',
  Oat: '#dcd2ba',
  Lime: '#ceec45',
  Rust: '#b14d24'
};
export const combinations = [
  {
    id: 'train',
    title: 'A short walk',
    story: 'A train ride, an hour on foot and room for lunch. Keep the load compact and the spare layer on top.',
    items: ['moor', 'drift', 'burn']
  },
  {
    id: 'hill',
    title: 'A full day out',
    story: 'Extra space for a change of weather and a long stop for lunch. Pack the fleece underneath the shell.',
    items: ['ridge', 'glen', 'drift', 'tarn']
  },
  {
    id: 'light',
    title: 'Just the essentials',
    story: 'A small pouch for your phone and keys, a cap for the walk and a bottle to carry in hand.',
    items: ['scree', 'cairn', 'burn']
  }
];
