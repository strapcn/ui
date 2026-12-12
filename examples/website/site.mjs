import { studio, projects, services, journal } from './content.mjs';

const pages = {
  '': [
    'Home',
    'An architecture and interiors studio in Portland, Oregon. Explore selected homes, gathering places and public spaces.'
  ],
  projects: ['Projects', 'Browse homes, hospitality projects and civic spaces by Forma.'],
  services: ['Services', 'Explore our architectural design, interiors and renovation services.'],
  about: ['About', 'Meet the designers and learn how the studio works.'],
  journal: ['Journal', 'Field notes, material studies and practical advice from the studio.'],
  contact: ['Get in touch', 'Start a conversation with Forma about a new project.']
};
const projectPath = (item) => 'projects/' + item.slug;
const articlePath = (item) => 'journal/' + item.slug;
export const routes = [...Object.keys(pages), ...projects.map(projectPath), ...journal.map(articlePath)];
export const bundle = 'strapcn.lite.min';
const arrows = {
  upRight: 'M6 18 18 6 M6 6h12v12',
  down: 'M12 3v18 M5 14l7 7 7-7',
  right: 'M3 12h18 M14 5l7 7-7 7',
  left: 'M21 12H3 M10 5l-7 7 7 7',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5m0-15.6-1.5 1.5M5.7 18.3l-1.5 1.5',
  moon: 'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z',
  menu: 'M3 8h18M3 16h18',
  close: 'M5 5l14 14M5 19 19 5',
  expand: 'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6'
};
const icon = (name) =>
  `<svg aria-hidden="true" class="glyph glyph-${name}" viewBox="0 0 24 24"><path d="${arrows[name]}"/></svg>`;
const number = (n) => String(n).padStart(2, '0');
const label = (text) => `<span class="kicker">${text}</span>`;
const mark = `<svg viewBox="0 0 40 36" aria-hidden="true"><path fill="currentColor" d="M0 36 13 0h8L8 36zm12 0L25 0h8L20 36zm12 0 9-25 4 11-5 14z"/></svg>`;
const featured = projects.slice(0, 3);
const projectTypes = [...new Set(projects.map((p) => p.type))];

// The hosted demo has clean URLs. The ZIP uses explicit files so every link also works over file://.
export function renderSite(route, { base, title = (name) => name } = {}) {
  const root = base || '../'.repeat(route.split('/').filter(Boolean).length) || './';
  const url = (slug = '') => root + (slug ? slug + '/' : '') + (base ? '' : 'index.html');
  const current = route.split('/')[0];
  const project = projects.find((p) => projectPath(p) === route);
  const article = journal.find((p) => articlePath(p) === route);
  const [name, description] =
    pages[route] || (project ? [project.title, project.brief] : [article.title, article.intro]);
  const photo = (item, eager = false) =>
    `<img src="${root}images/${item.image || item.id}.webp" alt="${item.alt}" width="1672" height="941" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  const brand = `<a class="wordmark" href="${url()}" aria-label="${studio.name} home">${mark}${studio.name}</a>`;
  const contact = `<a href="${url('contact')}" class="btn-solid theme-primary action">Get in touch ${icon('upRight')}</a>`;
  const nav = Object.keys(pages)
    .filter((key) => key !== 'contact')
    .map(
      (key) =>
        `<a href="${url(key)}"${current === key ? ' aria-current="' + (route === key ? 'page' : 'true') + '"' : ''}>${pages[key][0]}</a>`
    )
    .join('');
  const more = (slug, text, query = '') => `<a class="more" href="${url(slug)}${query}">${text} ${icon('upRight')}</a>`;
  const intro = (heading, copy) => `<header class="page-intro"><h1>${heading}</h1><p>${copy}</p></header>`;
  const tile = (p, i) => `<a class="project-card" href="${url(projectPath(p))}" data-category="${p.type}">
    <div class="image">${photo(p, current === 'projects' && i === 0)}<span>${icon('upRight')}</span></div>
    <div class="caption"><div><h3>${p.title}</h3><p>${p.location}</p></div><span>${p.year}</span></div>
  </a>`;
  const notes = () =>
    `<div class="notes">${journal
      .map(
        (p, i) => `<a href="${url(articlePath(p))}">
    <div class="image">${photo(p, route === 'journal' && !i)}</div>
    <div class="byline">${p.category}<span>${p.date}</span></div>
    <h3>${p.title} ${icon('upRight')}</h3><p>${p.intro}</p>
  </a>`
      )
      .join('')}</div>`;

  function home() {
    return `<section id="featured" class="carousel feature" aria-label="Featured projects" aria-roledescription="carousel">
      <div class="carousel-inner">
        ${featured
          .map(
            (
              p,
              i
            ) => `<div class="carousel-item${i ? '' : ' active'}" data-name="${p.title}" data-href="${url(projectPath(p))}" aria-label="${i + 1} of ${featured.length}" aria-roledescription="slide" role="group">
          ${photo(p, !i)}
        </div>`
          )
          .join('')}
      </div>
      <div class="feature-copy">
        <h1>Architecture<br><em>rooted in place.</em></h1>
        <a class="btn-solid theme-primary action" href="#selected">Explore projects ${icon('down')}</a>
      </div>
      <div class="feature-foot">
        <div class="slider-count" aria-hidden="true"><span data-index>01</span><span class="track"><span style="width:${100 / featured.length}%"></span></span>${number(featured.length)}</div>
        <a class="featured-project" aria-live="polite" href="${url(projectPath(featured[0]))}"><span>${featured[0].title}</span>${icon('upRight')}</a>
        <div class="arrows">${['prev', 'next'].map((dir, i) => `<button class="btn-outline btn-icon" type="button" data-bs-target="#featured" data-bs-slide="${dir}" aria-label="${i ? 'Next' : 'Previous'} project">${icon(i ? 'right' : 'left')}</button>`).join('')}</div>
      </div>
    </section>
    <div class="wrap">
      <section class="split section studio">
        ${label('The studio')}
        <div><h2>Forma is an architecture and interiors studio in Portland, Oregon. We design homes and gathering places around the way people live.</h2>${more('about', 'About Forma')}</div>
      </section>
      <section class="section ruled" id="selected">
        <div class="section-title"><h2>Selected projects</h2>${more('projects', 'All projects')}</div>
        <div class="portfolio highlights">${[projects[2], projects[3], projects[4], projects[1]].map(tile).join('')}</div>
      </section>
      <section class="section offerings ruled">
        <div class="image">${photo(journal[1])}</div>
        <div><h2>What we do</h2>
          <div class="accordion">${services
            .map(
              (service, i) => `<details name="services" class="accordion-item" ${i === 0 ? 'open' : ''}>
            <summary class="accordion-header">${service.name}</summary><div class="accordion-body">${service.text}</div>
          </details>`
            )
            .join('')}</div>
          ${more('services', 'Explore services')}
        </div>
      </section>
      <section class="section ruled"><div class="section-title"><h2>From the journal</h2>${more('journal', 'All articles')}</div>${notes()}</section>
    </div>`;
  }

  function portfolio() {
    return `${intro('Projects', 'A selection of homes, places to stay and spaces to share across the American West.')}
      <div class="filterbar">
        <div role="group" aria-label="Filter projects">${['All', ...projectTypes].map((type, i) => `<button class="btn-outline theme-secondary btn-sm" type="button" aria-pressed="${!i}" data-filter="${type}">${type}</button>`).join('')}</div>
        <span role="status" data-count>${projects.length} projects</span>
      </div>
      <div class="portfolio">${projects.map(tile).join('')}</div>`;
  }

  function caseStudy(p) {
    const next = projects[(projects.indexOf(p) + 1) % projects.length];
    return `<a class="back" href="${url('projects')}">${icon('left')} All projects</a>
      ${intro(p.title, p.brief)}
      <button type="button" class="image enlarge" data-open="photo" aria-label="Enlarge project photograph">${photo(p, true)}<span>${icon('expand')}</span></button>
      <dialog id="photo" aria-label="${p.title} photograph"><button class="btn-solid btn-icon" type="button" aria-label="Close photograph" data-close>${icon('close')}</button>${photo(p)}</dialog>
      <section class="split section story">
        <dl>${[
          ['Location', p.location],
          ['Type', p.type],
          ['Completed', p.year],
          ['Area', p.area]
        ]
          .map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`)
          .join('')}</dl>
        <div><h2>Design approach</h2>${p.story.map((text) => `<p>${text}</p>`).join('')}</div>
      </section>
      <div class="next ruled">${label('Next project')}${more(projectPath(next), next.title)}</div>`;
  }

  function servicePage() {
    return `${intro('Services', 'We can begin with a plot of land, a building you already love or a single room that needs a little more thought.')}
      ${services
        .map((s, i) => {
          const p = projects.find((item) => item.id === s.project);
          return `<section class="service section ruled">
          <div><span class="sequence">0${i + 1}</span><h2>${s.name}</h2><p>${s.text}</p>
          <ul>${s.deliverables.map((item) => `<li>${item}</li>`).join('')}</ul>
          ${more('contact', 'Discuss a project', '?service=' + i)}</div>
          ${tile(p)}
        </section>`;
        })
        .join('')}`;
  }

  function about() {
    return `${intro('About Forma', 'We are a small team of architects and interior designers working out of a former print shop in Portland, Oregon.')}
      <div class="image panorama">${photo(journal[0], true)}</div>
      <section class="split section story">${label('Our approach')}
        <div><h2>Start with the site.</h2><p>We opened the studio in 2014 with a kitchen renovation and two borrowed desks. We still start every commission the same way, by walking the site and asking about an ordinary day.</p>
        <p>At our worktable we test ideas in paper and wood. Clients can pick up the model, move a wall or follow a patch of sunlight. Builders join us early, while there is still room to change a detail.</p>${more('services', 'Our services')}</div>
      </section>
      <section class="split section ruled team">${label('The team')}
        <div>${[
          ['Maya Chen', 'Founding architect'],
          ['Jon Ruiz', 'Design director'],
          ['Liv Harris', 'Interior designer'],
          ['Ellis Park', 'Project architect']
        ]
          .map(([person, role]) => `<div><h3>${person}</h3><span>${role}</span></div>`)
          .join('')}</div>
      </section>`;
  }

  function articlePage(p) {
    return `<article class="article"><a class="back" href="${url('journal')}">${icon('left')} All articles</a>
      <header><div class="byline">${p.category}<span>${p.date}</span></div><h1>${p.title}</h1><p>${p.intro}</p></header>
      <div class="image panorama">${photo(p, true)}</div>
      <div class="prose">${p.sections.map(([heading, text]) => `<h2>${heading}</h2><p>${text}</p>`).join('')}
        ${more(articlePath(journal[(journal.indexOf(p) + 1) % journal.length]), 'Next article')}</div>
    </article>`;
  }

  function inquiry() {
    return `<div class="inquiry section"><div><h1>Get in touch</h1>
      <p>Tell us a little about the place you have in mind. A rough idea is enough to start.</p>
      <address>${label('Studio')}<span>${studio.location}</span><a data-email href="mailto:${studio.email}">${studio.email}</a></address>
      <div class="image">${photo(journal[1])}</div></div>
      <form id="inquiry">
        <div class="form-field"><label for="full-name">Your name</label><input class="form-control" id="full-name" name="name" autocomplete="name" maxlength="80" required></div>
        <div class="form-field"><label for="email">Email address</label><input class="form-control" id="email" type="email" name="email" autocomplete="email" maxlength="150" required></div>
        <div class="form-field"><label for="service">Service</label><select class="form-select" name="service" id="service">${services.map((s) => `<option>${s.name}</option>`).join('')}<option selected>Still deciding</option></select></div>
        <div class="form-field"><label for="message">Project details</label><textarea class="form-control" id="message" name="message" required rows="5" maxlength="900" placeholder="Where is the site? What would you like to change?"></textarea></div>
        <p class="hint" id="explanation">Prepare a draft to copy or open in your email app. This sample form doesn’t send or save messages.</p>
        <button class="btn-solid theme-primary action" aria-describedby="explanation" type="submit" disabled>Prepare email ${icon('right')}</button>
        <noscript>Please use the studio email link to get in touch.</noscript>
      </form></div>
      <dialog id="draft" aria-labelledby="draft-title">
        <button class="btn-ghost btn-icon" type="button" aria-label="Close draft" data-close>${icon('close')}</button>
        <h2 id="draft-title">Your email draft</h2>
        <p>To ${studio.email}</p>
        <textarea class="form-control" aria-label="Email draft" rows="8" readonly></textarea>
        <div class="draft-actions"><a class="btn-solid theme-primary action" data-mail>Open email app ${icon('upRight')}</a><button type="button" data-copy class="btn-outline theme-secondary action">Copy text</button></div>
        <span role="status"></span>
      </dialog>`;
  }

  const sections = {
    projects: portfolio,
    services: servicePage,
    about,
    contact: inquiry,
    journal: () =>
      intro('Journal', 'Notes from the studio on materials, buildings and the small decisions behind them.') + notes()
  };
  const body = !route
    ? home()
    : `<div class="wrap interior">${project ? caseStudy(project) : article ? articlePage(article) : sections[route]()}</div>`;
  return `<!doctype html>
  <html lang="en" data-bs-theme="auto">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <meta name="description" content="${description}">
      <title>${title((route ? name + ' | ' : '') + studio.name + ' Architecture')}</title>
      <link rel="icon" href="${root}assets/mark.svg">
      ${base ? `<link rel="preload" href="${root}assets/inter.woff2" as="font" type="font/woff2" crossorigin>` : ''}
      <link rel="stylesheet" href="${root}assets/${bundle}.css">
      <link rel="stylesheet" href="${root}website.css">
      <script defer src="${root}assets/${bundle}.js"></script>
      <script defer src="${root}website.js"></script>
    </head>
    <body class="strapcn">
      <a href="#content" class="skip">Skip to content</a>
      <header class="mast">
        ${brand}<nav aria-label="Main">${nav}</nav>
        <div class="tools">
          <button type="button" class="btn-ghost btn-icon" id="mode" aria-label="Dark mode" aria-pressed="false">${icon('moon')}${icon('sun')}</button>
          ${contact}
          <button type="button" class="btn-ghost btn-icon" id="menu" data-open="navigation" aria-label="Open menu" aria-controls="navigation" aria-expanded="false">${icon('menu')}</button>
        </div>
      </header>
      <dialog id="navigation" aria-label="Site menu">
        <div>${brand}<button class="btn-ghost btn-icon" type="button" aria-label="Close menu" data-close>${icon('close')}</button></div>
        <nav aria-label="Mobile">${nav}<a href="${url('contact')}">Get in touch ${icon('upRight')}</a></nav>
      </dialog>
      <main id="content">${body}</main>
      <footer><div class="wrap">
      ${route === 'contact' ? '' : `<div class="invitation"><h2>Have a project <em>in mind?</em></h2>${contact}</div>`}
      <div class="sitemap">${brand}<nav aria-label="Footer">${nav}</nav><a href="mailto:${studio.email}">${studio.email}</a></div>
      <div class="legal"><span>© 2026 ${studio.name} Architecture</span><span>${studio.location}</span>${base ? '<a href="/guide/website-template/" target="_top">Website template by strapcn ↗</a>' : ''}</div>
      </div></footer>
    </body>
  </html>`;
}

export const favicon = mark
  .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
  .replace('currentColor', '#e86f3e');
