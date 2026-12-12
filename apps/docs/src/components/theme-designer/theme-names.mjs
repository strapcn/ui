// Each row follows a 30-degree band of the palette's primary hue.
const colorsByHue = [
  ['Ember', 'Cinnabar', 'Coral', 'Poppy', 'Paprika', 'Persimmon', 'Vermilion', 'Brick'],
  ['Ochre', 'Amber', 'Marigold', 'Saffron', 'Apricot', 'Honey', 'Copper', 'Topaz'],
  ['Citron', 'Chartreuse', 'Lemon', 'Pomelo', 'Yuzu', 'Quince', 'Lime', 'Canary'],
  ['Olive', 'Moss', 'Laurel', 'Pistachio', 'Linden', 'Matcha', 'Pear', 'Lichen'],
  ['Fern', 'Juniper', 'Clover', 'Basil', 'Malachite', 'Ivy', 'Meadow', 'Spruce'],
  ['Jade', 'Mint', 'Viridian', 'Celadon', 'Verdigris', 'Seafoam', 'Eucalyptus', 'Beryl'],
  ['Lagoon', 'Teal', 'Turquoise', 'Aqua', 'Glacier', 'Reef', 'Cyan', 'Atoll'],
  ['Fjord', 'Azure', 'Cerulean', 'Denim', 'Kingfisher', 'Bluebird', 'Lapis', 'Hydrangea'],
  ['Cobalt', 'Indigo', 'Sapphire', 'Ultramarine', 'Larkspur', 'Cornflower', 'Delft', 'Ink'],
  ['Iris', 'Violet', 'Wisteria', 'Lavender', 'Amethyst', 'Lilac', 'Hyacinth', 'Heather'],
  ['Orchid', 'Fuchsia', 'Peony', 'Magenta', 'Hibiscus', 'Cyclamen', 'Bougainvillea', 'Dahlia'],
  ['Berry', 'Rose', 'Garnet', 'Mulberry', 'Carmine', 'Azalea', 'Raspberry', 'Cerise']
];

const suffixes = [
  'Atelier',
  'Index',
  'Almanac',
  'Edition',
  'Archive',
  'Studio',
  'Observatory',
  'Market',
  'Library',
  'Arcade',
  'Garden',
  'Terrace',
  'Courtyard',
  'Landing',
  'Grove',
  'Quarry',
  'Passage',
  'Harbor',
  'Horizon',
  'Pavilion',
  'Workshop',
  'Press',
  'Gallery',
  'Quarter'
];
const prefixes = [
  'Moonlit',
  'Quiet',
  'Electric',
  'Velvet',
  'Wild',
  'Dusky',
  'Painted',
  'Satin',
  'Silvered',
  'Distant',
  'Woven',
  'Polished',
  'Burnished',
  'Brushed',
  'Faded',
  'Misted',
  'Etched',
  'Morning',
  'Evening',
  'Hidden',
  'Frosted',
  'Sunlit',
  'Dappled',
  'Midnight'
];

export function paletteName(hue, roll) {
  const colors = colorsByHue[Math.floor(hue / 30)];
  const forms = suffixes.length + prefixes.length;
  // One random draw selects the entire name so changing the vocabulary preserves seeded designs.
  const index = Math.floor(roll * colors.length * forms);
  const color = colors[Math.floor(index / forms)];
  const form = index % forms;
  return form < suffixes.length ? color + ' ' + suffixes[form] : prefixes[form - suffixes.length] + ' ' + color;
}
