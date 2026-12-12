import { page, link, photo, icon } from '../shared/site.mjs';
import { projects } from './projects.mjs';
import { art, back, closing, filters, intro, projectCards, text, quote } from './sections.mjs';

const examples = {
  folio: `<div class="checkout live-card">
  <div class="between"><b>Folio®</b><small>Guest checkout</small></div>
  <div class="order"><div>Ways of Seeing</div><p>Ways of Seeing<br><small>Paperback · Qty 1</small></p><b>£12</b></div>
  <fieldset><legend>Delivery method</legend>
  ${[
    ['Standard', '3–5 working days', 0],
    ['Express', 'Next working day', 5],
    ['Collect in store', 'Ready tomorrow', 0]
  ]
    .map(
      ([method, time, fee], i) =>
        `<label><input type="radio" name="shipping" value="${fee}" data-time="${time}" ${i === 0 ? 'checked' : ''}><span>${method}</span><b>${fee ? '£' + fee : 'Free'}</b></label>`
    )
    .join('')}</fieldset>
  <div role="status"><div class="between"><b>Order total</b><b id="total">£12</b></div><p id="arrival">3–5 working days</p></div></div>`,
  stride: `<div class="week live-card"><div class="between"><b>Stride</b><small>Week 04 / Plan</small></div>
  <div role="status"><strong id="distance">24.8 km</strong><p id="training">4 runs · 2 walks · 1 rest day</p></div>
  <div class="days">${['4 km', 'Walk', '6 km', 'Walk', '5 km', 'Rest', '9.8 km'].map((km, i) => `<span class="day" ${i === 2 ? 'id="midweek"' : ''}><i style="--height:${[40, 15, 60, 15, 50, 4, 98][i]}%"></i><small>${['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}</small><span class="sr-only">${km}</span></span>`).join('')}</div>
  <div class="between"><b>Wednesday</b><span id="run">6 km run</span></div>
  <button id="rest" type="button">Make it a rest day</button></div>`,
  airtime: `<div class="live-card player"><b>airtime.</b>
  <div class="stations" role="group" aria-label="Browse programmes">
  <button type="button" aria-pressed="true" data-show="0">Night Shift</button>
  <button type="button" aria-pressed="false" data-show="1">Soft Focus</button></div>
  <p id="show">A late set of low synths with Nia. Fridays at 10 pm.</p>
  <button type="button" id="play">Play Night Shift</button>
  <div class="on-air"><span role="status" id="playing">Player ready</span><button type="button" id="stop" hidden>Stop</button></div>
  <small>Original 20-second audio sketches</small></div>`,
  cove: `<div class="live-card library"><div class="between"><b>Cove</b><small>Account settings</small></div>
  <h3>Delivery updates</h3><label><input type="checkbox" id="notify" checked> Email me when my order ships</label>
  <label>Response<select class="form-select" id="response"><option>Failure</option><option>Success</option></select></label>
  <button id="save" type="button">Save preference</button><p id="outcome" role="status">Ready to save.</p></div>`
};

export const cases = {
  work: page(
    'Work',
    `<section class="wrap section">
  ${intro('Selected work.', 'A few collaborations I can share. Each case study includes a decision you can try in your browser, the alternatives I considered and what we shipped.')}
  <div class="split browse">${filters('projects', 'Filter projects', { '': 'All work', product: 'Product design', web: 'Web development', systems: 'Design systems' })}
  <span role="status" data-count="projects">${projects.length} projects</span></div>
  <div id="projects">${projectCards()}</div></section>
  <section class="wrap section ruled duo archive"><div class="stack"><h2>Looking for a particular skill?</h2><p class="copy">Here’s where to find the details in each project.</p></div>
  <div>${projects.map((p, i) => link('work/' + p.id + '#inside', ['Commerce & service design', 'Mobile interaction design', 'Identity & front end', 'Component libraries'][i] || p.name, 'index-link', 'up')).join('')}</div></section>
  <div class="wrap">${quote}</div>${closing()}`,
    'Browse product design, web development and design systems case studies. Try a working detail from each project.'
  )
};

for (const [i, p] of projects.entries()) {
  const next = projects[(i + 1) % projects.length];
  const facts = [
    ['My role', p.role],
    ['Collaborators', p.team],
    ['Duration', p.duration],
    ['Methods & tools', p.tools]
  ];
  cases['work/' + p.id] = page(
    p.name,
    `<article class="wrap study">
 <div class="split trail">${back('work', 'All work')}<small>${p.name} / ${p.year}</small></div>
 <header class="duo study-lead"><div class="stack"><small>Case study / ${String(i + 1).padStart(2, '0')}</small><h1>${text(p.title)}</h1><p class="copy">${text(p.line)}</p>${link('work/' + p.id + '#prototype', 'Try the interaction', 'textlink', 'down')}</div>${art(p)}</header>
 <dl class="facts">${facts.map(([key, value]) => `<div><dt>${key}</dt><dd>${text(value)}</dd></div>`).join('')}</dl>
 <section class="duo section brief"><div><h2>The brief</h2><p>${text(p.context)}</p></div><div><h2>My part</h2><p>${text(p.remit)}</p></div></section>
 <section class="stage ${p.id}" id="prototype"><div class="stack"><small>Working detail / ${p.name}</small><h2>${text(p.tryTitle)}</h2><p>${text(p.tryText)}</p></div>${examples[p.id]}</section>
 <section class="duo section decisions" id="inside">
 <div class="stack"><h2>${text(p.question)}</h2><p class="copy">${text(p.finding)}</p>${p.id === 'cove' ? `<div class="states" aria-label="Save button states"><b>Save</b><b>Saving…</b><b>Saved ✓</b><b>Try again</b></div>` : photo(p.id, p.image)}</div>
 <ol>${p.steps.map(([heading, copy], index) => `<li><small>0${index + 1}</small><h3>${text(heading)}</h3><p>${text(copy)}</p></li>`).join('')}</ol></section>
 <section class="duo edge"><h3>${text(p.edge)}</h3><p>${text(p.detail)}</p></section>
 <section class="duo section takeaway"><div class="stack"><small>Outcome</small><h2>${text(p.outcome)}</h2></div><div class="stack"><p>${text(p.result)}</p><p>${text(p.next)}</p>${link('notes/' + p.id, 'Read the design note', 'textlink', 'up')}</div></section>
 </article>
 <div class="wrap next-project"><a href="@/work/${next.id}">${art(next)}<div><small>Next project</small><h2>${next.name} ${icon('up')}</h2><p>${text(next.line)}</p></div></a></div>
 ${closing('Working on something similar?', 'Send me a few lines about the project, your team and where you’re stuck.')}`,
    p.line + ' ' + p.outcome
  );
}
