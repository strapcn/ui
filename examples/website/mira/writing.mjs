import { page, photo, link, icon } from '../shared/site.mjs';
import { projects } from './projects.mjs';
import { notes } from './notes.mjs';
import { owner, text, back, title, filters, closing, art } from './sections.mjs';
const minutes = (n) => Math.ceil(n.paragraphs.flat().join(' ').split(/\s+/).length / 190);
const date = (n) =>
  `<time datetime="${n.date}">${new Date(n.date).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })}</time>`;
export const rows = (items) =>
  items
    .map(
      (n) => `<a class="entry" data-tags="${n.topic}" href="@/notes/${n.id}">
 <div>${date(n)}<small>${n.topic} · ${minutes(n)} min</small></div>
 <div><strong>${text(n.title)}</strong><p>${text(n.intro)}</p></div>${icon('up')}</a>`
    )
    .join('');
const featured = notes[0];
const portrait = photo(owner.portrait, owner.name);
const author = `<aside class="author stack">${portrait}<div><h2>${owner.name}</h2><p>${owner.location} · Design &amp; code</p></div>${link('about', 'About me', 'textlink', 'up')}</aside>`;
const topics = Object.fromEntries([...new Set(notes.map((n) => n.topic))].map((t) => [t, t]));
export const writing = {
  notes: page(
    'Working notes',
    `<div class="wrap section notebook">${author}<section>
 <h1>Working notes</h1><p class="copy">Decisions, mistakes and small experiments from my design practice.</p>
 <a class="featured-note" href="@/notes/${featured.id}">${photo(featured.project === 'cove' ? 'desk' : featured.project, '', true)}
 <div class="stack"><small>Latest / ${date(featured)}</small><h2>${text(featured.title)}</h2><p>${text(featured.intro)}</p><span class="textlink">Read the note ${icon('up')}</span></div></a>
 <div class="split shelf">${filters('entries', 'Topics', { '': 'All notes', ...topics })}<label><span class="sr-only">Find a note</span><input id="find" class="form-control" type="search" placeholder="Search notes"></label></div>
 <p id="matches" role="status">${notes.length} notes</p><div id="entries">${rows(notes)}</div>
 <button type="button" class="textlink" hidden id="clear">Show all notes ${icon('next')}</button>
 </section></div>${closing('Have a question about a note?', 'I’d love to hear what you tried and what you discovered.')}`,
    'A design journal about real interface decisions, code experiments and collaboration. Read short essays and try an exercise at your desk.'
  )
};
for (const [index, n] of notes.entries()) {
  const project = projects.find((p) => p.id === n.project);
  const related = [notes[(index + 1) % notes.length], notes[(index + 2) % notes.length]];
  writing['notes/' + n.id] = page(
    n.title,
    `<article class="wrap essay">
 <div class="split trail">${back('notes', 'All notes')}<button type="button" class="textlink" data-print>Print note ${icon('down')}</button></div>
 <header><small>${n.topic} / ${date(n)} / ${minutes(n)} min read</small><h1>${text(n.title)}</h1><p>${text(n.intro)}</p>
 <a class="byline" href="@/about">${portrait}${owner.name} ${icon('up')}</a></header>
 <div class="reading"><aside><nav aria-label="In this note"><small>In this note</small>
 ${n.paragraphs.map(([heading], i) => `<a href="#part-${i + 1}">${text(heading)}</a>`).join('')}
 <a href="#try">Try it yourself</a></nav></aside>
 <div class="prose">${n.paragraphs
   .map(
     (
       [heading, ...paras],
       i
     ) => `<section id="part-${i + 1}"><h2>${text(heading)}</h2>${paras.map((p) => `<p>${text(p)}</p>`).join('')}</section>
 ${i === 0 ? `<figure class="duo compare"><div><small>Before</small>${text(n.before)}</div><div><small>After</small>${text(n.after)}</div></figure>` : ''}`
   )
   .join('')}
 <section class="exercise" id="try"><h2>Try it yourself</h2><p>${text(n.exercise)}</p>
 ${n.id === 'type' ? link('playground', 'Open the type playground', 'textlink') : link('work/' + n.project + '#prototype', 'Try the ' + project.name + ' interaction', 'textlink')}</section>
 <a class="reading-project" href="@/work/${project.id}">${art(project)}<div><small>Related case study</small><h3>${text(project.title)} ${icon('up')}</h3></div></a></div></div>
 </article><section class="wrap section ruled">${title('Keep reading', 'notes', 'All notes')}${rows(related)}</section>`,
    n.intro
  );
}
