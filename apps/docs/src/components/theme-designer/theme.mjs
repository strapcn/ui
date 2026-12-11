import { paletteName } from './theme-names.mjs';
import { profiles, styleValues } from './theme-styles.mjs';

export const roles = {
  'primary-base': 'Primary',
  'primary-contrast': 'On primary',
  'secondary-base': 'Secondary',
  'secondary-contrast': 'On secondary',
  'bg-body': 'Background',
  'fg-body': 'Body text',
  'border-color': 'Border'
};

export const presets = {
  iris: {
    name: 'Iris',
    radius: 10,
    colors: {
      'primary-base': { light: '#5543bb', dark: '#b8aaff' },
      'primary-contrast': { light: '#ffffff', dark: '#211741' },
      'secondary-base': { light: '#eae5fc', dark: '#382d51' },
      'secondary-contrast': { light: '#493778', dark: '#e8ddff' },
      'bg-body': { light: '#fdfcff', dark: '#1b1822' },
      'fg-body': { light: '#292431', dark: '#f4effa' },
      'border-color': { light: '#dcd6e7', dark: '#4a4158' }
    }
  },
  tide: {
    name: 'Tide',
    radius: 6,
    colors: {
      'primary-base': { light: '#00695c', dark: '#77d9bd' },
      'primary-contrast': { light: '#ffffff', dark: '#062f29' },
      'secondary-base': { light: '#dcefe4', dark: '#233e37' },
      'secondary-contrast': { light: '#255343', dark: '#c8eddd' },
      'bg-body': { light: '#fcfefa', dark: '#141f1c' },
      'fg-body': { light: '#20342c', dark: '#e7f4ed' },
      'border-color': { light: '#cbded1', dark: '#43584f' }
    }
  },
  clay: {
    name: 'Clay',
    radius: 14,
    colors: {
      'primary-base': { light: '#a3482c', dark: '#ffad88' },
      'primary-contrast': { light: '#fffaf5', dark: '#3b1a12' },
      'secondary-base': { light: '#f4e1cc', dark: '#4b332a' },
      'secondary-contrast': { light: '#67412c', dark: '#f6dfc5' },
      'bg-body': { light: '#fffaf2', dark: '#251d1a' },
      'fg-body': { light: '#3a281f', dark: '#f6e9db' },
      'border-color': { light: '#e5cdbb', dark: '#624c41' }
    }
  },
  graphite: {
    name: 'Graphite',
    radius: 4,
    colors: {
      'primary-base': { light: '#24252a', dark: '#e3e5ea' },
      'primary-contrast': { light: '#ffffff', dark: '#1b1c20' },
      'secondary-base': { light: '#e9eaed', dark: '#34353a' },
      'secondary-contrast': { light: '#373940', dark: '#dddfe7' },
      'bg-body': { light: '#ffffff', dark: '#191a1d' },
      'fg-body': { light: '#232429', dark: '#eeeef1' },
      'border-color': { light: '#d9dbe0', dark: '#46484f' }
    }
  }
};

export const maxRadius = 24;

export function fromPreset(id = 'iris') {
  const { colors, radius } = presets[id];
  return { preset: id, colors: structuredClone(colors), radius };
}

export function normalizeHex(value) {
  const hex = value.trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{6}$/.test(hex)) return '#' + hex;
  if (/^[0-9a-f]{3}$/.test(hex)) return '#' + [...hex].map((digit) => digit + digit).join('');
  return null;
}

function luminance(hex) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((pair) => {
      const channel = parseInt(pair, 16) / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(background, foreground) {
  const a = luminance(background);
  const b = luminance(foreground);
  return ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2) + ':1';
}

const fonts = [
  ['Grotesk', "system-ui, -apple-system, 'Segoe UI', sans-serif", "system-ui, -apple-system, 'Segoe UI', sans-serif"],
  ['Editorial', "system-ui, -apple-system, 'Segoe UI', sans-serif", "Georgia, 'Times New Roman', serif"],
  ['Humanist', "'Trebuchet MS', 'Segoe UI', sans-serif", "'Trebuchet MS', 'Segoe UI', sans-serif"],
  ['Studio', "system-ui, -apple-system, 'Segoe UI', sans-serif", 'ui-monospace, Consolas, monospace'],
  ['Book', "Georgia, 'Times New Roman', serif", "Georgia, 'Times New Roman', serif"]
];
export const modes = ['light', 'dark'];

function randomSource(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let word = Math.imul(state ^ (state >>> 15), state | 1);
    word ^= word + Math.imul(word ^ (word >>> 7), word | 61);
    return ((word ^ (word >>> 14)) >>> 0) / 4294967296;
  };
}

function hsl(hue, saturation, lightness) {
  const light = lightness / 100;
  const amplitude = (saturation / 100) * Math.min(light, 1 - light);
  const channel = (offset) => {
    const k = (offset + (((hue % 360) + 360) % 360) / 30) % 12;
    return Math.round(255 * (light - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
      .toString(16)
      .padStart(2, '0');
  };
  return '#' + channel(0) + channel(8) + channel(4);
}

function onColor(background) {
  return luminance(background) > 0.179 ? '#000000' : '#ffffff';
}

function inkOnSurface(hue, sat, light, surface, direction, minContrast = 4.65) {
  let value = hsl(hue, sat, light);
  while (parseFloat(contrastRatio(surface, value)) < minContrast && light > 1 && light < 99) {
    light += direction;
    value = hsl(hue, sat, light);
  }
  return value;
}

const pick = (values, random) => values[Math.floor(random() * values.length)];

export const generatorVersion = 2;

export function fromSeed(seed, version = generatorVersion) {
  const random = randomSource(seed);
  const hue = Math.floor(random() * 360);
  const styleFont = version === 2 ? pick(fonts, random) : undefined;
  const profile = styleFont && profiles[styleFont[0]];
  const other = hue + pick(profile?.harmony ?? [-42, 28, 54, 145, 180, 215], random);
  const between = ([min, max]) => min + random() * (max - min);
  const sat = between(profile?.saturation ?? [44, 87]);
  const tint = between(profile?.tint ?? [13, 39]);
  const minContrast = profile ? 6.2 : 4.65;
  const colors = {};
  for (const mode of modes) {
    const light = mode === 'light';
    const surface = hsl(other, tint, light ? 96 + random() * 3 : 7 + random() * 6);
    const primary = inkOnSurface(
      hue,
      sat,
      light ? 34 + random() * 14 : 67 + random() * 14,
      surface,
      light ? -1 : 1,
      minContrast
    );
    const secondary = hsl(other, sat * 0.58, light ? 83 + random() * 10 : 18 + random() * 8);
    const values = {
      'primary-base': primary,
      'primary-contrast': onColor(primary),
      'secondary-base': secondary,
      'secondary-contrast': inkOnSurface(other, sat * 0.61, light ? 22 : 87, secondary, light ? -1 : 1),
      'bg-body': surface,
      'fg-body': hsl(other, tint + 5, light ? 12 : 93),
      'border-color': profile
        ? inkOnSurface(other, tint, light ? 72 : 35, surface, light ? -1 : 1, 3.65)
        : hsl(other, tint, light ? 74 + random() * 10 : 28 + random() * 8)
    };
    for (const [key, value] of Object.entries(values)) (colors[key] ??= {})[mode] = value;
  }
  const accents = { accent: other, success: 144, warning: 46, danger: 4, info: 208 };
  for (const [role, anchor] of Object.entries(accents)) {
    const tone = anchor + (random() - 0.5) * 18;
    for (const mode of modes) {
      const light = mode === 'light';
      const ink = inkOnSurface(tone, sat, light ? 38 : 72, colors['bg-body'][mode], light ? -1 : 1, minContrast);
      (colors[role + '-base'] ??= {})[mode] = ink;
      (colors[role + '-contrast'] ??= {})[mode] = onColor(ink);
    }
  }
  const font = styleFont ?? pick(fonts, random);
  const density = pick(profile?.densities ?? [0.8, 0.875, 0.95, 1, 1.08, 1.15, 1.2], random);
  return {
    seed,
    generatorVersion: version,
    name: paletteName(hue, random()),
    colors,
    radius: pick(profile?.radii ?? [0, 2, 4, 6, 8, 10, 12, 16, 20], random),
    font,
    density,
    depth: pick([0.08, 0.12, 0.18, 0.22], random)
  };
}

export const themeName = (theme) => theme.name ?? presets[theme.preset].name;
export const rem = (px) => Number((px / 16).toFixed(4)) + 'rem';

export function baseValues(theme) {
  const values = {};
  for (const [key, { light, dark }] of Object.entries(theme.colors)) {
    values['--bs-' + key] = 'light-dark(' + light + ', ' + dark + ')';
  }
  for (const role of Object.keys(theme.colors)
    .filter((key) => key.endsWith('-base'))
    .map((key) => key.slice(0, -5))) {
    const p = '--bs-' + role;
    const base = 'var(' + p + '-base)';
    const ink = role === 'secondary' ? 'var(--bs-secondary-contrast)' : base;
    values[p + '-bg'] = base;
    values[p + '-fg'] = ink;
    values[p + '-fg-emphasis'] = 'color-mix(in oklab, ' + ink + ' 75%, var(--bs-fg-body))';
    values[p + '-bg-subtle'] = 'color-mix(in oklab, ' + base + ' 12%, var(--bs-bg-body))';
    values[p + '-bg-muted'] = 'color-mix(in oklab, ' + base + ' 22%, var(--bs-bg-body))';
    values[p + '-border'] = 'color-mix(in oklab, ' + base + ' 32%, var(--bs-bg-body))';
    values[p + '-focus-ring'] =
      theme.generatorVersion === 2
        ? 'color-mix(in oklab, ' + ink + ' 85%, var(--bs-fg-body))'
        : 'color-mix(in oklab, ' + ink + ' 50%, transparent)';
  }
  Object.assign(values, {
    '--bs-bg-1': 'color-mix(in oklab, var(--bs-secondary-base) 40%, var(--bs-bg-body))',
    '--bs-bg-2': 'var(--bs-secondary-base)',
    '--bs-fg-1': 'var(--bs-fg-body)',
    '--bs-fg-2': 'color-mix(in oklab, var(--bs-fg-body) 73%, var(--bs-bg-body))',
    '--bs-fg-3': 'var(--bs-fg-2)',
    '--bs-card-bg': 'var(--bs-bg-body)',
    '--bs-focus-ring-color': 'var(--bs-primary-focus-ring)',
    '--bs-radius-5': rem(theme.radius),
    '--bs-radius-6': 'var(--bs-radius-5)',
    '--bs-radius-7': rem(theme.radius ? theme.radius + 4 : 0)
  });
  if (theme.font) {
    values['--bs-body-font-family'] = theme.font[1];
    values['--bs-heading-font-family'] = theme.font[2];
    values['--bs-heading-font-weight'] = theme.font[0] === 'Editorial' ? '500' : '650';
    values['--bs-body-line-height'] = theme.density < 1 ? '1.45' : '1.6';
    values['--bs-spacer'] = rem(16 * theme.density);
    const steps = [4, 6, 8, 12, 16, 20, 24, 28, 32, 36, 40, 48];
    steps.forEach((px, i) => {
      values['--bs-spacer-' + (i + 1)] = rem(Math.round(px * theme.density));
    });
    values['--bs-box-shadow-sm'] = '0 2px 6px rgb(0 0 0 / ' + theme.depth + ')';
    values['--bs-box-shadow'] =
      '0 ' + rem(6 * theme.density) + ' ' + rem(20 * theme.density) + ' rgb(0 0 0 / ' + theme.depth + ')';
  }
  if (theme.generatorVersion === 2) Object.assign(values, styleValues(theme));
  return values;
}
