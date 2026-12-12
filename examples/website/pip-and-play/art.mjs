// Decorative drawings are inline so they also work when the demo is opened from disk.
export const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<path d="M31 21Q29 6 14 6Q16 22 31 21" fill="#73b795"/><path d="M33 20Q33 1 52 3Q51 20 33 20" fill="#258061"/>
<path d="M32 19C11 9 0 28 7 46C15 67 28 59 32 59S49 67 57 46C64 28 53 9 32 19" fill="#ff7053"/>
<g fill="#192d49"><ellipse cx="22" cy="36" rx="2.4" ry="3.4"/><ellipse cx="42" cy="36" rx="2.4" ry="3.4"/></g>
<path d="M26 42q6 8 12 0" fill="none" stroke="#192d49" stroke-width="2.7" stroke-linecap="round"/>
<g fill="#ffa887"><ellipse cx="16" cy="42" rx="4" ry="2.8"/><ellipse cx="48" cy="42" rx="4" ry="2.8"/></g></svg>`;

const paths = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  up: 'M5 19 19 5M6 5h13v13',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  calendar: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 15h1m3 0h1m3 0h.5',
  moon: 'M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M19 5 5 19',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  heart: 'M12 21 4 13C-3 6 6-1 12 6 18-1 27 6 20 13Z'
};
export const icon = (name) =>
  `<svg class="icon icon-${name}" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${paths[name]}"/></svg>`;

export const sunshine = `<svg aria-hidden="true" class="sunshine" viewBox="0 0 160 160">
<g fill="none" stroke="#ffb728" stroke-width="7" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<path d="M80 ${i % 2 ? 8 : 3}l-1 ${i % 2 ? 12 : 18}" transform="rotate(${i * 30} 80 80)"/>`).join('')}</g>
<path fill="#ffcd42" d="M80 29c71-3 69 104 1 103C12 134 9 30 80 29"/>
<g fill="#1b3450"><ellipse cx="62" cy="74" rx="4" ry="6"/><ellipse cx="98" cy="74" rx="4" ry="6"/></g>
<path fill="none" stroke="#1b3450" stroke-linecap="round" stroke-width="4" d="M65 88q15 22 30 0"/>
<g fill="#ff935b"><ellipse cx="50" cy="86" rx="8" ry="5"/><ellipse cx="110" cy="86" rx="8" ry="5"/></g></svg>`;
export const flower = `<svg class="flower" aria-hidden="true" viewBox="0 0 100 100"><g fill="#ff9987">${Array.from({ length: 7 }, (_, i) => `<ellipse cx="50" cy="24" rx="16" ry="23" transform="rotate(${(i * 360) / 7} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="19" fill="#ffe171"/></svg>`;
export const stars = `<svg class="stars" aria-hidden="true" viewBox="0 0 100 90"><path fill="#f9ad26" d="M58 0Q58 32 93 38Q58 42 55 76Q52 43 23 37Q54 35 58 0"/><path fill="#fa8365" d="M17 50Q18 67 35 70Q19 72 15 89Q14 72 0 69Q15 68 17 50"/></svg>`;
export const swoop = `<svg class="swoop" aria-hidden="true" viewBox="0 0 380 32" preserveAspectRatio="none"><path fill="#ffca45" d="M3 23Q120 -13 370 11Q391 17 365 19Q165 10 12 31Q-6 33 3 23"/></svg>`;
export const trail = `<svg class="trail" aria-hidden="true" viewBox="0 0 200 110"><path d="M4 90C62 24 111 110 131 61C143 21 86 29 104 62C122 99 174 70 196 6" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="6 10"/></svg>`;
