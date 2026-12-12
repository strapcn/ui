// The font pair is also the key for its palette, spacing and surface treatment.
export const profiles = {
  Grotesk: {
    harmony: [-35, 28, 180],
    saturation: [44, 78],
    tint: [6, 18],
    radii: [3, 5, 8],
    densities: [0.9, 1, 1.05],
    bodySize: 1,
    typeScale: 1.23,
    headingWeight: 650,
    leading: 1.5,
    headingLeading: 1.15,
    cardTint: 6,
    cardPadding: 1.18,
    controlPadding: 0.78,
    stroke: 1,
    elevation: 'low',
    roundBadges: false
  },
  Editorial: {
    harmony: [-28, 36, 155],
    saturation: [38, 65],
    tint: [10, 25],
    radii: [0, 2, 4],
    densities: [1, 1.06, 1.14],
    bodySize: 1.025,
    typeScale: 1.33,
    headingWeight: 500,
    leading: 1.62,
    headingLeading: 1.1,
    cardTint: 3,
    cardPadding: 1.42,
    controlPadding: 0.9,
    stroke: 1,
    elevation: 'flat',
    roundBadges: false
  },
  Humanist: {
    harmony: [-40, 25, 52],
    saturation: [48, 76],
    tint: [20, 38],
    radii: [9, 12, 16],
    densities: [1, 1.08, 1.16],
    bodySize: 1,
    typeScale: 1.25,
    headingWeight: 650,
    leading: 1.57,
    headingLeading: 1.2,
    cardTint: 30,
    cardPadding: 1.24,
    controlPadding: 1.02,
    stroke: 1,
    elevation: 'raised',
    roundBadges: true
  },
  Studio: {
    harmony: [145, 180, 212],
    saturation: [68, 94],
    tint: [10, 25],
    radii: [0, 2, 5],
    densities: [0.9, 0.98, 1.08],
    bodySize: 1,
    typeScale: 1.21,
    headingWeight: 700,
    leading: 1.48,
    headingLeading: 1.16,
    cardTint: 12,
    cardPadding: 1.1,
    controlPadding: 0.85,
    stroke: 2,
    elevation: 'offset',
    roundBadges: false
  },
  Book: {
    harmony: [-42, 30, 150],
    saturation: [25, 56],
    tint: [8, 24],
    radii: [4, 6, 9],
    densities: [1, 1.08, 1.18],
    bodySize: 1.0625,
    typeScale: 1.28,
    headingWeight: 600,
    leading: 1.66,
    headingLeading: 1.18,
    cardTint: 17,
    cardPadding: 1.4,
    controlPadding: 0.82,
    stroke: 1,
    elevation: 'low',
    roundBadges: true
  }
};

const rounded = (value) => Number(value.toFixed(3));
const space = (factor) => 'calc(var(--bs-spacer) * ' + rounded(factor) + ')';
const mix = (a, amount, b) => 'color-mix(in oklab, var(--bs-' + a + ') ' + amount + '%, var(--bs-' + b + '))';

function shadow(level, treatment, depth) {
  const strength = Math.round(depth * (treatment === 'offset' ? 200 : 100));
  const ink = 'color-mix(in srgb, var(--bs-shadow-color) ' + strength + '%, transparent)';
  if (treatment === 'offset') return level + 'px ' + level + 'px 0 ' + ink;
  const distance = treatment === 'raised' ? level * 2 : level;
  return '0 ' + distance + 'px ' + distance * 3 + 'px -' + Math.floor(distance / 2) + 'px ' + ink;
}

// Interpolate between the two sizes from a 20rem viewport up to 80rem.
function fluidSize(min, max) {
  const slope = (max - min) / 60;
  return (
    'clamp(' +
    rounded(min) +
    'rem, ' +
    rounded(min - 20 * slope) +
    'rem + ' +
    rounded(slope * 100) +
    'vw, ' +
    rounded(max) +
    'rem)'
  );
}

export function styleValues(theme) {
  const profile = profiles[theme.font[0]];
  const values = {
    '--bs-bg-1': mix('secondary-base', 28 + profile.cardTint, 'bg-body'),
    '--bs-bg-2': mix('secondary-base', 65 + profile.cardTint, 'bg-body'),
    '--bs-bg-3': mix('fg-body', 14, 'bg-body'),
    '--bs-bg-4': mix('fg-body', 22, 'bg-body'),
    '--bs-fg-2': mix('fg-body', 84, 'bg-body'),
    '--bs-fg-3': mix('fg-body', 74, 'bg-body'),
    '--bs-fg-4': mix('fg-body', 68, 'bg-body'),
    '--bs-border-subtle': mix('border-color', 38, 'bg-body'),
    '--bs-border-muted': mix('border-color', 65, 'bg-body'),
    '--bs-border-emphasized': mix('fg-body', 32, 'border-color'),
    '--bs-border-color-translucent': 'color-mix(in oklab, var(--bs-border-color) 55%, transparent)',
    '--bs-link-color': mix('primary-base', 88, 'fg-body'),
    '--bs-link-hover-color': mix('primary-base', 72, 'fg-body'),
    '--bs-link-underline-offset': profile.elevation === 'flat' ? '0.24em' : '0.18em',
    '--bs-focus-ring-width': profile.elevation === 'raised' || profile.stroke === 2 ? '3px' : '2px',
    '--bs-focus-ring-offset': profile.stroke === 2 ? '3px' : '2px',
    '--bs-body-font-size': profile.bodySize + 'rem',
    '--bs-body-line-height': String(profile.leading),
    '--bs-font-size-md': 'var(--bs-body-font-size)',
    '--bs-heading-line-height': String(profile.headingLeading),
    '--bs-heading-font-weight': String(profile.headingWeight),
    '--bs-heading-margin-bottom': space(profile.leading - 1),
    '--bs-shadow-color': 'light-dark(color-mix(in oklab, var(--bs-primary-base) 34%, black), black)',
    '--bs-box-shadow-xs': shadow(1, profile.elevation, theme.depth),
    '--bs-box-shadow-sm': shadow(2, profile.elevation, theme.depth),
    '--bs-box-shadow': shadow(4, profile.elevation, theme.depth),
    '--bs-box-shadow-lg': shadow(6, profile.elevation, theme.depth),
    '--bs-box-shadow-xl': shadow(8, profile.elevation, theme.depth),
    '--bs-card-bg': mix('secondary-base', profile.cardTint, 'bg-body'),
    '--bs-card-border-width': profile.stroke + 'px',
    '--bs-card-border-color': profile.stroke === 2 ? 'var(--bs-border-emphasized)' : 'var(--bs-border-muted)',
    '--bs-card-box-shadow':
      profile.elevation === 'flat'
        ? 'none'
        : profile.elevation === 'low'
          ? 'var(--bs-box-shadow-xs)'
          : 'var(--bs-box-shadow)',
    '--bs-card-spacer-x': space(profile.cardPadding),
    '--bs-card-spacer-y': space(profile.cardPadding * 0.92),
    '--bs-card-cap-bg': 'var(--bs-bg-1)',
    '--bs-btn-input-bg': mix('secondary-base', Math.round(profile.cardTint / 2), 'bg-body'),
    '--bs-btn-input-padding-x': space(profile.controlPadding),
    '--bs-btn-input-padding-y': space(profile.controlPadding / 2),
    '--bs-btn-input-min-height': 'max(2.375rem, ' + space(2.5) + ')',
    '--bs-btn-input-sm-padding-x': space(profile.controlPadding * 0.8),
    '--bs-btn-input-sm-padding-y': space(profile.controlPadding / 3),
    '--bs-btn-input-sm-min-height': 'max(2rem, ' + space(2) + ')',
    '--bs-btn-input-lg-padding-x': space(profile.controlPadding * 1.3),
    '--bs-btn-input-lg-padding-y': space(profile.controlPadding * 0.65),
    '--bs-btn-input-lg-min-height': 'max(2.75rem, ' + space(3) + ')',
    '--bs-btn-font-weight': profile.stroke === 2 ? '650' : profile.elevation === 'flat' ? '500' : '550',
    '--bs-badge-border-radius': profile.roundBadges ? 'var(--bs-radius-pill)' : 'var(--bs-radius-4)',
    '--bs-nav-pills-border-radius': profile.roundBadges ? 'var(--bs-radius-pill)' : 'var(--bs-radius-7)',
    '--bs-nav-pills-link-border-radius': profile.roundBadges ? 'var(--bs-radius-pill)' : 'var(--bs-radius-5)',
    '--bs-progress-border-radius': profile.roundBadges ? 'var(--bs-radius-pill)' : 'var(--bs-radius-3)',
    '--bs-progress-height': 'max(1rem, ' + space(1) + ')',
    '--bs-menu-bg': 'var(--bs-card-bg)',
    '--bs-dialog-bg': 'var(--bs-card-bg)',
    '--bs-popover-bg': 'var(--bs-card-bg)'
  };
  for (const [index, factor] of [0.25, 0.375, 0.5, 0.75, 1, 1.2, 1.5, 1.8, 2].entries()) {
    if (factor !== 1) values['--bs-radius-' + (index + 1)] = 'calc(var(--bs-radius-5) * ' + factor + ')';
  }
  for (const [index, size] of ['lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl'].entries()) {
    const exponent = index + 1;
    values['--bs-font-size-' + size] = fluidSize(
      profile.bodySize * (profile.typeScale - 0.06) ** exponent,
      profile.bodySize * profile.typeScale ** exponent
    );
  }
  return values;
}
