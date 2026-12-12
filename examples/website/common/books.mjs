import { page, link, icon } from '../shared/site.mjs';
import { books, bookById } from './collection.mjs';
import { byId, slot } from './library.mjs';
import { title, heading, form, faq, borrowing, feature, band, scene } from './sections.mjs';

// Small letterpress illustrations for the book jackets.
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const waves = repeat(
  3,
  (i) =>
    `<path d="M0 ${80 + i * 13}q15 -12 30 0t30 0t30 0t30 0t30 0t30 0" fill="none" stroke="currentColor" stroke-width="4"/>`
);
const designs = {
  beacon: `<circle cx="110" cy="40" r="37"/><path fill="currentColor" d="M45 68h29L68 24H51zM47 20h25L60 8zM77 29l80 -15v26z"/>${waves}`,
  street: repeat(
    4,
    (i) =>
      `<g transform="translate(${2 + i * 41} ${[38, 11, 28, 5][i]})"><path d="M0 105V22L19 2l19 20v83z"/><path d="M6 31h8v14H6zm17 0h8v14h-8zM10 105V57h14v48z" fill="currentColor"/></g>`
  ),
  bird: '<path d="M11 36q70 41 78 7a32 32 0 1 1 57 24q-65 86-135-31"/><path fill="currentColor" d="M38 49q12 60 65 20zM148 33l21 9-19 4zM82 85h4v25h-4zm17 0h4v25h-4z"/><circle fill="currentColor" cx="128" cy="35" r="5"/>',
  tiles: repeat(
    6,
    (i) =>
      `<g transform="translate(${5 + (i % 3) * 54} ${i < 3 ? 1 : 55})"><path fill="${i % 2 ? 'currentColor' : 'inherit'}" d="M0 0h50A50 50 0 0 1 0 50zM50 50H8Q38 42 50 8z"/></g>`
  ),
  fold: repeat(
    4,
    (i) =>
      `<path transform="translate(0 ${i * 17})" d="M12 25l72 -23 72 23-72 27z" stroke="var(--cover)" stroke-width="3" fill="${i % 2 ? 'currentColor' : 'inherit'}"/>`
  ),
  rain: repeat(
    18,
    (i) =>
      `<path d="M${(i % 6) * 27 + 14} ${Math.floor(i / 6) * 36 + 2}q12 27 0 28t0-28" fill="${i % 3 ? 'inherit' : 'currentColor'}"/>`
  ),
  letter:
    '<path d="M10 10h150v90H10z"/><path d="M10 10l75 58 75-58M10 100l55-48m40 0l55 48" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="85" cy="65" r="13" fill="currentColor"/>',
  seed: repeat(
    3,
    (i) =>
      `<g transform="translate(${i * 49 + 10} ${i === 1 ? 3 : 23})"><path d="M25 85Q0 65 25 0q25 65 0 85" /><circle cx="25" cy="46" r="9" fill="currentColor"/><circle cx="25" cy="66" r="7" fill="currentColor"/></g>`
  ),
  waves: `<circle cx="85" cy="34" r="29"/><path d="M0 66Q50 12 90 65T170 32v38H0z"/>${waves}`,
  citrus: repeat(
    3,
    (i) =>
      `<g transform="translate(${i * 47 + 38} ${i === 1 ? 70 : 36})"><circle r="34" stroke="currentColor" stroke-width="2"/>${repeat(8, (j) => `<path d="M0 0V29" transform="rotate(${j * 45})" stroke="currentColor" stroke-width="2"/>`)}</g>`
  ),
  trees: repeat(
    5,
    (i) =>
      `<path fill="${i % 2 ? 'currentColor' : 'inherit'}" d="M${4 + i * 30} 106l24 ${-65 - (i % 3) * 17} 24 ${65 + (i % 3) * 17}z"/>`
  ),
  clock:
    '<circle cx="85" cy="55" r="50" fill="none" stroke="currentColor" stroke-width="6"/><path d="M85 16v39l33 19" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="85" cy="55" r="9"/><path d="M0 54h24M146 54h24" stroke="currentColor" stroke-width="3"/>'
};
function jacket(b) {
  const [base, ink, accent] = b.colours;
  return `<div class="jacket" style="--cover:${base};color:${ink}" aria-hidden="true"><b${b.title.length > 18 ? ' class="long-title"' : ''}>${b.title}</b>
 <svg viewBox="0 0 170 110" fill="${accent}">${designs[b.motif]}</svg><span>${b.author}</span></div>`;
}
const heart = (b) =>
  `<button type="button" class="save" data-save="${b.id}" aria-label="Save ${b.title}" aria-pressed="false">${icon('heart')}</button>`;
const card = (b) =>
  `<article class="volume" data-book="${b.id}" data-category="${b.category}" data-format="${b.format}"><a href="@/books/${b.id}"><div class="paper">${jacket(b)}</div><small>${b.category} · ${b.format}</small><h3>${b.title}</h3><p>${b.author}</p><small class="shelf-mark">${b.shelf}</small></a>${heart(b)}</article>`;
const grid = (items, id = '') => `<div class="books" ${id ? 'id="' + id + '"' : ''}>${items.map(card).join('')}</div>`;
export const shelf = (items = books.slice(0, 4), h = 'On the front table') =>
  `<section class="wrap section">${heading(h, 'books', 'Browse all books')}${grid(items)}</section>`;
const field = (name, all) =>
  `<select name="${name}" class="form-select"><option value="">${all}</option>${[...new Set(books.map((b) => b[name]))].map((v) => `<option>${v}</option>`).join('')}</select>`;
const join = band('Take a book home.', 'Get your free card online or at the front desk.', 'join', 'Join the library');
const catalogue = page(
  'Book catalogue',
  `${title('The lending library', 'Find your next read.', 'Explore our shelves by title, author, subject or format. Save a few for later, or ask the desk to set one aside.')}
<section class="wrap catalogue"><form id="find" method="get" class="sky panel">
<label class="field">Title or author<input class="form-control" name="q" type="search" placeholder="Try Esther Vale" maxlength="90"></label>
<label class="field">Subject${field('category', 'All subjects')}</label><label class="field">Edition${field('format', 'All formats')}</label>
<button class="action">Search</button></form>
<div class="split counts"><div class="cluster"><b id="count" role="status">${books.length} books</b><button class="under" id="clear">Clear filters</button></div>${link('shelf', 'My reading list', 'textlink', 'heart')}</div>
${grid(books, 'catalogue')}
<div id="no-match" hidden class="tint panel stack"><h2>No books found.</h2><p>Try a shorter title, remove a filter or tell us what you hoped to find.</p><div class="cluster"><button class="action" id="reset">Show all books</button>${link('contact?topic=Suggest%20a%20book', 'Suggest a title', 'textlink')}</div></div></section>
<div class="sky">${faq('Borrowing and returns', borrowing)}</div>${join}`,
  'Find books in the Common Room collection, save a reading list and request a copy for collection.'
);
const saved = page(
  'My reading list',
  `${title('My shelf', 'My reading list', 'Keep books together for your next visit. Saving a title doesn’t reserve it. Open the book to request a copy.')}
<section class="wrap catalogue">
<div class="split counts"><b id="total" role="status"></b>${link('books', 'Browse books', 'textlink')}</div>
<div id="empty" class="panel sky duo feature"><div class="stack"><h2>Start with a heart.</h2><p>Tap the heart on any book to add it here. You can download your titles and shelf locations to take along.</p>${link('books', 'Explore the shelves')}</div>${scene('window')}</div>
${grid(books, 'saved')}
<div id="list-tools" hidden class="cluster"><button class="action" id="save-list">${icon('down')} Download list</button><button class="under" id="print">Print list</button><button id="remove" class="under">Clear list</button></div>
<div class="cluster" hidden id="restore"><span role="status"></span><button class="under">Undo</button>${link('books', 'More books', 'textlink')}</div>
<p class="hint">This list stays in this browser. When storage is unavailable or you open the site offline, the book keys are kept in page links. Save a copy before switching devices.</p></section>
<div class="tint">${faq('Ready to borrow?', borrowing)}</div>${join}`
);
function bookPage(b) {
  const p = byId(b.event);
  const more = books
    .filter((x) => x !== b)
    .sort((x, y) => Number(y.category === b.category) - Number(x.category === b.category))
    .slice(0, 4);
  return page(
    b.title,
    `<article class="wrap book-detail"><div class="split">${link('books', 'All books', 'textlink', 'back')}${link('shelf', 'My reading list', 'textlink', 'heart')}</div>
 <div class="duo feature"><div class="paper cover">${jacket(b)}${heart(b)}</div><div class="stack"><small>${b.category} / ${b.format}</small><h1>${b.title}</h1><b>By ${b.author}</b><p class="copy">${b.blurb}</p>
 <dl><div><dt>Published</dt><dd>${b.year} · ${b.pages} pages</dd></div><div><dt>Find it here</dt><dd>${b.shelf}</dd></div><div><dt>Loan period</dt><dd>Three weeks</dd></div></dl>
 <div class="cluster"><a class="action" href="#apply">Request a copy ${icon('down')}</a>${link('join', 'Get a card', 'textlink')}</div></div></div>
 <div class="duo section book-notes"><div class="stack"><small>A few lines from the book</small><blockquote>“${b.extract}”</blockquote><hr>
 <h2>From the desk</h2><p>${b.note}</p><h3>Something to think about</h3><p>${b.prompt}</p></div>
 ${form('hold', 'Request a copy', `<input type="hidden" name="book" value="${b.id}">`, 'Anything else? (optional)', `Collect ${b.title} at Orchard Yard. We’ll let you know when it’s ready. You can join at the desk when you collect.`)}</div></article>
 ${feature(p.id, 'Reading together', p.tag, `<p>${p.sum}</p><b>${slot(p)}</b>`, link('events/' + p.id, 'See the session'), 'tint')}
 ${shelf(more, 'Keep reading')}<div class="sky">${faq('Taking a book home', borrowing)}</div>`,
    b.blurb
  );
}
export const bookPages = {
  books: catalogue,
  shelf: saved,
  ...Object.fromEntries(books.map((b) => ['books/' + b.id, bookPage(b)]))
};
export const recommendation = (id) => {
  const b = bookById(id);
  return `<div class="rec duo wrap section"><div class="paper">${jacket(b)}</div><div class="stack"><small>From the shelf / ${b.category}</small><h2>${b.title}</h2><b>By ${b.author}</b><p>${b.blurb}</p>${link('books/' + id, 'Read an extract', 'textlink')}</div></div>`;
};
