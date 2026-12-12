import { mark, icon, link, photo } from '../shared/site.mjs';
import { profile, services, feedback, process as stages } from './profile.mjs';
import { projects } from './projects.mjs';

export const flower = mark(
  `<g fill="#ff5329">${Array.from({ length: 10 }, (_, i) => `<rect x="19.4" y="0" width="9.2" height="21" rx="4.6" transform="rotate(${i * 36} 24 24)"/>`).join('')}</g><circle cx="24" cy="24" r="9" fill="#ff5329"/>`
);
export const text = (value) =>
  String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
if (!/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(profile.email)) throw new Error('Set a public contact email in profile.mjs');
if (profile.pdf && !/^[\w-]+\.pdf$/i.test(profile.pdf)) throw new Error('Use a local PDF filename in profile.mjs');
export const owner = Object.fromEntries(
  Object.entries(profile)
    .filter(([, v]) => typeof v === 'string')
    .map(([key, value]) => [key, text(value)])
);
export const available = `<span class="available">${owner.availability}</span>`;
export const mail = `<a class="textlink" href="mailto:${owner.email}">${owner.email} ${icon('up')}</a>`;
export const pdf = owner.pdf
  ? `<a download class="action" href="@root/${owner.pdf}">Download PDF ${icon('down')}</a>`
  : '';
export const ask = (role, label = 'Start a conversation', style = 'textlink') =>
  link('hire?role=' + encodeURIComponent(role), label, style, 'up');
export const back = (url, copy) => link(url, copy, 'textlink', 'back');
export const count = (n) => `<sup>(${String(n).padStart(2, '0')})</sup>`;
export const title = (heading, dest = '', cta = '') =>
  `<div class="split heading"><h2>${heading}</h2>${dest ? link(dest, cta, 'textlink') : ''}</div>`;
export const intro = (heading, description) =>
  `<header class="stack opening"><h1>${heading}</h1><p class="copy">${description}</p></header>`;
export const closing = (
  heading = 'Have something in mind?',
  line = 'Tell me what you’re working on and where I could help.'
) => `<section class="wrap closing"><div class="stack">
${available}<h2>${heading}</h2><p class="copy">${line}</p><div class="cluster">${link('hire', 'Get in touch', 'action', 'up')}${link('resume', 'Read my résumé', 'textlink')}</div></div><div class="big-flower">${flower}</div></section>`;
export const quote = feedback?.text
  ? `<section class="duo quote section rule"><h2>Kind words${flower}</h2><blockquote>“${text(feedback.text)}”<cite>${text(feedback.by)}</cite></blockquote></section>`
  : '';
export const filters = (target, label, values) =>
  `<div class="filters" data-filter-list="${target}" role="group" aria-label="${label}">${Object.entries(values)
    .map(([id, value]) => `<button type="button" data-filter="${id}" aria-pressed="${!id}">${value}</button>`)
    .join('')}</div>`;
export const artwork = {
  folio: `<div class="book"><b>Folio®</b><em>Ways<br>of Seeing</em><small>Art &amp; criticism · 04</small></div>`,
  stride: `<div class="tracker"><small>STRIDE / THIS WEEK</small><b>24.8 km</b><div></div><small>4 runs · 2 walks · 1 rest day</small></div>`,
  airtime: '<div class="vinyl"></div><b class="air">airtime.</b>',
  cove: `<div class="kit"><div class="brand-tiles"><b>C</b><i></i><i></i></div><div class="kit-switch"><span></span> Delivery</div><strong>Save changes ${icon('tick')}</strong><small>Cove / Controls</small></div>`
};
export const art = (p) => `<div class="art ${p.id}" aria-hidden="true">${artwork[p.id] || ''}</div>`;
export const projectCards = (items = projects) =>
  `<div class="duo pieces">${items
    .map(
      (p) => `<a class="piece" data-tags="${p.tags}" href="@/work/${p.id}">
${art(p)}<div class="split"><h3>${text(p.name)}</h3>${icon('up')}</div><p>${text(p.line)}</p><small>${text(p.role)} · ${p.year}</small></a>`
    )
    .join('')}</div>`;
export const offerings = `<section class="wrap section offers" id="services">
${title('What I can help with', 'about#process', 'How I work')}
<div class="trio">${services
  .map(
    (s, i) => `<article class="stack"><small>0${i + 1} / ${s.length}</small><h3>${text(s.name)}</h3>
<p>${text(s.text)}</p><p>${text(s.deliverable)}</p>${ask(s.role, 'Enquire about ' + s.name.toLowerCase())}</article>`
  )
  .join('')}</div></section>`;
export const method = `<section class="wrap section method" id="process"><div class="stack"><h2>How I work</h2><p class="copy">From the first walkthrough to the first week in production.</p>${link('work', 'Explore the projects', 'textlink')}</div>
<ol>${stages.map(([name, body], i) => `<li><small>0${i + 1}</small><div><h3>${text(name)}</h3><p>${text(body)}</p></div></li>`).join('')}</ol></section>`;
export const studio = photo('desk', 'A notebook of interface sketches, pencil and coffee on my London studio desk');
export const footer = `<div class="colophon"><div>${mail}<button type="button" class="copy-btn" data-copy="${owner.email}">Copy email</button></div>
<div>${profile.links
  .map(([label, url]) => {
    if (new URL(url).protocol !== 'https:') throw new Error('Profile links need HTTPS');
    return `<a href="${text(url)}">${text(label)} ${icon('up')}</a>`;
  })
  .join('')}<span>© ${new Date().getUTCFullYear()} ${owner.name}</span><a href="#main">Back to top ↑</a></div></div>`;
