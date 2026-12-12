import { website, page, link, photo, icon } from '../shared/site.mjs';
import { profile } from './profile.mjs';
import { projects } from './projects.mjs';
import { notes } from './notes.mjs';
import {
  owner,
  flower,
  footer,
  available,
  title,
  intro,
  count,
  quote,
  projectCards,
  offerings,
  studio,
  closing
} from './sections.mjs';
import { cases } from './cases.mjs';
import { rows, writing } from './writing.mjs';
import { career, experience } from './career.mjs';

const home = page(
  'Home',
  `<div class="wrap">
 <section class="hello"><div>${available}<h1>Hi, I’m ${owner.first}</h1><p>${owner.intro}</p>
 <div class="cluster">${link('work', 'View my work', 'action', 'up')}${link('resume', 'My résumé', 'textlink', 'up')}</div></div>
 <figure>${photo(owner.portrait, profile.portraitAlt, true)}<span>${flower}</span></figure></section>
 <section class="ruled section selected">${title('Selected work ' + count(projects.length), 'work', 'All projects')}${projectCards()}</section></div>
 <section class="tint"><div class="wrap duo section bio"><div>${studio}</div><div class="stack"><small>Behind the work</small><h2>From the print studio to the browser.</h2>
 <p class="copy">I started my career with books and posters. These days I use type, layout and code to make everyday tasks easier, from buying a book to finding a radio show.</p>${link('about', 'More about me', 'textlink', 'up')}</div></div></section>
 ${offerings}
 <div class="wrap">${quote}
 <section class="section career">${title('Experience', 'resume', 'Full résumé')}<div>${experience()}</div></section>
 <section class="mini-lab"><div class="stack"><small>Playground / 01</small><h2>Have a play.</h2><p>Try out a variable font and check a colour pairing with two little tools I use when starting a project.</p>${link('playground', 'Open playground', 'textlink', 'up')}</div><div aria-hidden="true">Aa<span>✳</span></div></section>
 <section class="section">${title('Working notes', 'notes', 'All notes')}${rows(notes.slice(0, 3))}</section></div>${closing()}`,
  profile.intro
);

const playground = page(
  'Playground',
  `<section class="wrap section lab">${intro('Playground.', 'Small design tools that run in your browser. Try a typographic direction, test two colours and take the CSS into your next project.')}
<div class="cluster jumps">${link('playground#type', '01 / Type specimen', 'textlink', 'down')}${link('playground#contrast', '02 / Colour contrast', 'textlink', 'down')}</div>
<section class="ruled experiment" id="type">${title('01 / Type specimen', 'notes/type', 'My typesetting notes')}
<div class="specimen"><span id="sample">Studio</span></div>
<div class="trio knobs"><label>Word<input class="form-control" id="word" maxlength="24" value="Studio"></label>
<label>Weight <output id="weight-value" for="weight">650</output><input type="range" min="100" max="900" step="10" value="650" id="weight"></label>
<label>Tracking <output id="tracking-value" for="tracking">−60</output><input type="range" min="-100" max="100" value="-60" id="tracking"></label></div>
<div class="cluster"><button class="action" type="button" id="paper">Change paper</button><button class="textlink" type="button" id="reset">Reset specimen</button></div>
<div class="snippet"><code id="font-code"></code><button type="button" data-code="font-code">Copy CSS ${icon('up')}</button></div>
<p>Inter is the variable font used here. Tracking is measured in thousandths of an em. A negative value brings letters closer together.</p>
</section>
<section id="contrast" class="ruled experiment">
${title('02 / Colour contrast')}
<div class="duo"><div class="palette" id="palette"><strong>Morning<br>edition.</strong><p>The quick brown fox jumps over the lazy dog.</p></div>
<div class="stack"><p class="copy">Choose an ink and paper colour. The preview shows the same pair at headline and body sizes.</p>
<div class="pair">${[
    ['ink', 'Ink', '#251d1a'],
    ['sheet', 'Paper', '#bde8c6']
  ]
    .map(
      ([id, label, color]) =>
        `<label class="picker">${label}<input type="color" id="${id}" value="${color}"><output for="${id}" id="${id}-value">${color}</output></label>`
    )
    .join('')}</div>
<div role="status"><h3 id="ratio"></h3><p id="contrast-note"></p></div>
<div class="cluster"><button class="action" type="button" id="swap">Swap colours</button><button type="button" id="original" class="textlink">Reset colours</button></div></div></div>
<div class="snippet"><code id="colour-code"></code><button type="button" data-code="colour-code">Copy CSS ${icon('up')}</button></div>
<p>The ratio compares two solid colours. For a closer check, try your actual typeface and text size on a phone.</p></section></section>
<div class="wrap">${title('More experiments', 'work', 'All projects')}${projectCards(projects.slice(2))}</div><div class="lab-end"></div>
${closing()}`,
  'Experiment with an editable Inter type specimen and a live two-colour contrast checker. Copy the CSS for either experiment.'
);

const pages = { '': home, ...cases, ...career, playground, ...writing };
export default {
  ...website({
    slug: 'mira',
    name: profile.name,
    logo: flower,
    nav: { work: 'Work', about: 'About', playground: 'Playground', resume: 'Résumé', notes: 'Notes' },
    cta: ['hire', 'Hire me', 'action', 'up'],
    tagline: owner.title + ' · ' + owner.location,
    description:
      'Browse a personal portfolio with interactive case studies, tools, a printable résumé, a hiring form and design essays.',
    pages,
    footer,
    phonePage: '',
    blogIndex: 'notes',
    extraFiles: profile.pdf ? [profile.pdf] : []
  }),
  archiveModules: [
    'site.mjs',
    'sections.mjs',
    'projects.mjs',
    'profile.mjs',
    'cases.mjs',
    'notes.mjs',
    'writing.mjs',
    'career.mjs',
    'build.mjs',
    'server.mjs'
  ]
};
