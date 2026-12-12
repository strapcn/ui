import { page, link, photo, icon } from '../shared/site.mjs';
import { profile, roles, skills, services } from './profile.mjs';
import { projects } from './projects.mjs';
import { owner, text, available, mail, pdf, ask, studio, intro, method, closing, quote, title } from './sections.mjs';

export const experience = (full = false) =>
  roles
    .map(
      (r) => `<div class="job">
  <div><small>${r.years}</small><h3>${text(r.company)}</h3></div><div><h4>${text(r.title)}</h4><p>${text(r.summary)}</p>
  ${full ? `<ul>${r.points.map((point) => `<li>${text(point)}</li>`).join('')}</ul>` : ''}</div></div>`
    )
    .join('');
const skillsList = skills.map(([area, tools]) => `<div><h3>${text(area)}</h3><p>${text(tools)}</p></div>`).join('');
const options = (items) => items.map((item) => `<option>${text(item)}</option>`).join('');
const roleNames = [...services.map((s) => s.role), 'A full-time designer'];
const questions = [
  [
    'Can you join an existing design team?',
    'Yes. I can own a single project, cover a gap or work alongside an in-house designer. It helps to know who I’ll work with and who makes the final call.'
  ],
  [
    'How do you estimate a project?',
    'I use the first conversation to agree on scope, dependencies and a useful first milestone. I then send a written estimate with fees, delivery dates and what each of us will provide.'
  ],
  [
    'Do you take permanent roles?',
    'I’m open to senior product design and design engineering roles. Include the team, location, working pattern and salary range so we can both assess the fit.'
  ],
  [
    'Can you work with a team outside the UK?',
    profile.hours + ' I share recorded walkthroughs and written decisions so people can respond in their own time.'
  ],
  [
    'Can I share confidential work?',
    'Please keep the initial description general. We can agree on confidentiality and a suitable way to share private material before reviewing any files.'
  ]
];

const form = `<form class="request" method="dialog" data-email="${owner.email}" data-subject="Work enquiry">
 <h2>Tell me about the work</h2>
 <label>I’m looking for<select class="form-select" name="role">${options(roleNames)}</select></label>
 <div class="pair"><label>Your name<input class="form-control" name="name" autocomplete="name" required maxlength="80" pattern=".*\\S.*"></label>
 <label>Work email<input class="form-control" name="email" type="email" autocomplete="email" required maxlength="180"></label></div>
 <label>Organisation (optional)<input class="form-control" autocomplete="organization" name="organisation" maxlength="110"></label>
 <div class="pair"><label><span id="when">Ideal start</span><input class="form-control" name="timing" placeholder="Flexible" maxlength="60"></label>
 <label><span id="range">Budget range</span><input class="form-control" name="range" placeholder="To discuss" maxlength="60"></label></div>
 <label><span id="prompt">What would you like to make?</span><textarea class="form-control" rows="5" name="details" required maxlength="1200" placeholder="What should change, who is it for and what work is already underway?"></textarea></label>
 <div><small id="privacy">Your brief stays in this browser until you choose to share it. Please leave sensitive information out.</small></div>
 <button class="action" type="submit">Review enquiry ${icon('next')}</button>
 <dialog class="draft" aria-labelledby="review-title"><button class="tool" type="button" data-close aria-label="Close review">${icon('close')}</button>
 <h2 id="review-title">Your enquiry</h2>
 <div id="delivery"><p>Check your details before sending. You can also copy or download the brief.</p>
 <textarea readonly class="form-control" rows="9" aria-label="Enquiry text"></textarea>
 <div class="cluster"><button type="button" id="submit-enquiry" hidden class="action">Send enquiry ${icon('next')}</button>
 <a class="action" data-mail>Open email app ${icon('up')}</a></div>
 <div class="cluster"><button class="textlink" id="copy-brief" type="button">Copy text</button><button class="textlink" type="button" id="download-brief">Save .txt</button><button class="textlink" type="button" id="edit">Edit</button></div>
 <small>To send by email, press Send in your email app. The recipient is ${owner.email}.</small></div>
 <p id="response-status" role="status"></p></dialog>
</form>`;

export const career = {
  about: page(
    'About',
    `<article class="wrap">
   <header class="duo section bio"><div class="stack">${available}<h1>About me.</h1>
   <p class="copy">${owner.summary}</p><p>I started out making programmes for small arts venues. Getting a crowded season onto a folded sheet taught me to find the one thing a reader came for.</p>
   <p>Now I bring the same habit to screens. I’m happiest with a designer’s notebook on one side of the desk and a browser open on the other.</p>${link('resume', 'My résumé', 'textlink', 'up')}</div>
   <figure>${studio}<figcaption>From my desk in ${owner.location}.</figcaption></figure></header>
   <section class="ruled section studio-skills">${title('At my desk', 'playground', 'Try my tools')}<div class="trio">${skillsList}</div></section>
   </article>
   <div class="tint">${method}</div>
   <section class="wrap duo section bio off"><div>${photo(owner.portrait, profile.portraitAlt)}</div>
   <div class="stack"><h2>Away from the screen</h2><p class="copy">I spend Saturday mornings in second-hand bookshops, looking for odd pieces of type in the margins.</p><p>I also collect printed timetables and record sleeves. They’re useful reminders that a grid can be precise and still leave room for a little character.</p>${link('notes', 'Read my working notes', 'textlink')}</div></section>
   <div class="wrap">${quote}</div>${closing()}`,
    'Meet ' +
      profile.name +
      ', a ' +
      profile.title.toLowerCase() +
      ' in ' +
      profile.location +
      '. Learn about my approach, toolkit and handover process.'
  ),
  resume: page(
    'Résumé',
    `<article class="wrap section resume">
   <header><div class="stack"><h1>${owner.name}</h1><p>${owner.title}</p><div class="coordinates">${owner.location} <a href="mailto:${owner.email}">${owner.email}</a></div></div>
   <div class="cluster">${pdf}<button type="button" class="textlink" data-print>Print résumé</button></div></header>
   <p class="summary">${owner.summary}</p>
   <div class="cv-layout"><div>
   <section><h2>Experience</h2>${experience(true)}</section>
   <section><h2>Selected projects</h2>${projects.map((p) => `<div class="cv-project"><b>${text(p.name)}</b><span>${text(p.line)}</span>${link('work/' + p.id, 'View ' + p.name, 'textlink', 'up')}</div>`).join('')}</section>
   </div><aside><section><h2>Skills</h2>${skillsList}</section>
   <section><h2>Education</h2><p>${owner.education}</p><small>${owner.study}</small></section>
   <section class="connect stack">${available}<h2>Get in touch</h2>${ask('A full-time designer', 'Share a role', 'action')}<button id="contact" type="button" class="textlink">Save contact ${icon('down')}</button></section></aside></div></article>`,
    profile.name + ' · ' + profile.summary
  ),
  hire: page(
    'Hire me',
    `<section class="wrap section hiring">
   <div class="stack">${available}${intro('Let’s talk.', 'Have a project, an open role or a workshop in mind? Send a few details and I’ll follow up with next steps.')}
   <div class="stack contact-block"><div>${mail} <button type="button" class="copy-btn" data-copy="${owner.email}">Copy email</button></div>
   <div><b>${owner.location}</b> <span data-zone="${owner.timezone}"></span><p>${owner.hours}</p></div></div>
   <div class="cluster">${link('resume', 'View résumé', 'textlink', 'up')}${link('work', 'Browse work', 'textlink')}</div></div>${form}</section>
   <section class="tint"><div class="wrap section steps">${title('What happens next?')}<div class="trio">
   <div><h3>01 / A reply</h3><p>${owner.reply}</p></div><div><h3>02 / A short call</h3><p>We’ll compare expectations, working hours and timing, and decide who else needs to be involved.</p></div><div><h3>03 / A plan</h3><p>For projects I’ll send a scope and estimate. For roles we’ll agree on the next conversation and which work you’d like to see.</p></div></div></div></section>
   <section class="wrap section duo questions"><div class="stack"><h2>Common questions</h2>${link('about#process', 'How I work', 'textlink')}</div><div>${questions.map(([q, a]) => `<details><summary>${text(q)}</summary><p>${text(a)}</p></details>`).join('')}</div></section>`,
    'Discuss a project, a website build, a workshop or a full-time role with ' +
      profile.name +
      '. See availability and prepare a detailed enquiry.'
  )
};
