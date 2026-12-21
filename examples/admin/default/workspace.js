import { people } from './tables.js';
import { errors } from './navigation.mjs';
const integrations = [
  ['Discord', '#5865f2', 'Share workspace updates in your community channels.'],
  ['Dropbox', '#0061ff', 'Keep project documents and files in sync.'],
  ['Figma', '#a259ff', 'Preview shared designs and track feedback.'],
  ['GitHub', 'currentColor', 'Follow pull requests and repository activity.'],
  ['GitLab', '#fc6d26', 'Keep track of issues and pipeline runs.'],
  ['Google', '#4285f4', 'Bring calendar events into your workspace.'],
  ['Notion', 'currentColor', 'Link your team wiki and project notes.'],
  ['Slack', '#b23b78', 'Send project notifications to a channel.'],
  ['Trello', '#0079bf', 'Turn new tasks into cards on your board.']
];

const messages = [
  'The updated wireframes look great!',
  'Is the revenue report ready for review?',
  'See you at the design sync.',
  'I added a note to the launch checklist.',
  'Thanks for sharing the slides!',
  'The new flow is much easier to use.',
  'Could we move the call to Friday?',
  'Just sent the monthly numbers.',
  'I’ll review the changes today.',
  'Ready when you are.'
];

function appCards({ state, icon }, search = '', filter = 0) {
  return (
    integrations
      .map(([name, color, desc]) => {
        const connected = state.connected.includes(name);
        if (!name.toLowerCase().includes(search) || (filter === 1 && !connected) || (filter === 2 && connected))
          return '';
        return `<article class="card"><div><span style="color:${color}">${icon(name.toLowerCase(), 26, true)}</span>
            <button class="btn-outline" data-app="${name}" aria-pressed="${connected}" aria-label="${connected ? 'Disconnect' : 'Connect'} ${name}">${connected ? icon('check', 14) + ' Connected' : 'Connect'}</button>
            </div><h2>${name}</h2><p>${desc}</p></article>`;
      })
      .join('') || '<p class="empty">No apps found.</p>'
  );
}
function threadList({ state, html, avatar }, term = '', active = null) {
  return (
    messages
      .map((text, i) => {
        const name = people[i],
          sent = state.messages[name] || [];
        if (![name, text, ...sent].join(' ').toLowerCase().includes(term)) return '';
        return `<button data-thread="${i}" aria-pressed="${active === i}">${avatar(name)}<span class="identity">
          <strong>${name}</strong><span>${sent.length ? 'You: ' + html(sent.at(-1)) : text}</span></span>${state.unread.includes(name) ? '<i aria-label="Unread"></i>' : ''}</button>`;
      })
      .join('') || '<p class="empty">No messages found.</p>'
  );
}
function emptyChat({ icon }) {
  return `<div class="empty-chat">${icon('messages-square', 32)}<h2>Your messages</h2><p>Send a message to start a chat.</p>
          <button class="btn-solid theme-primary">Send message</button></div>`;
}
export function renderWorkspace(admin) {
  const { route, heading, icon, iconButton, field, url, root } = admin;
  if (route === 'apps')
    return {
      title: 'App Integrations',
      content: `${heading('App Integrations', 'Manage the apps connected to your demo workspace.')}
      <div class="table-tools"><input id="app-filter" class="form-control" type="search" placeholder="Filter apps…" aria-label="Filter apps">
        <select id="app-state" class="form-control" aria-label="Connection status"><option>All Apps</option><option>Connected</option><option>Not connected</option></select></div>
      <div class="app-cards">${appCards(admin)}</div>`
    };

  if (route === 'chats')
    return {
      title: 'Chats',
      content: `<div class="messenger"><section class="contacts">
      <h1>Inbox</h1><input type="search" class="form-control" placeholder="Search messages…" aria-label="Search messages">
      <div id="threads">${threadList(admin)}</div></section><section class="conversation" aria-label="Conversation">${emptyChat(admin)}</section></div>`
    };

  const questions = [
    [
      'How do I navigate quickly?',
      'Press Ctrl or ⌘ with K to search all pages. Press Ctrl or ⌘ with B to toggle the sidebar.'
    ],
    [
      'How can I change the layout?',
      'Open the gear in the header to change the theme, sidebar, layout and reading direction. Reset restores the defaults.'
    ],
    [
      'Where do my changes go?',
      'This is a browser-only demo. Records, conversations and preferences are stored on this device when storage is available. Demo sign-in forms discard their contents.'
    ],
    [
      'Can I connect real services?',
      'Use the downloaded source as a starting point and connect your own API. Invitations, integrations, authentication and chats are local simulations.'
    ],
    [
      'How do I export records?',
      'Select one or more rows on a table page, then choose Export. The dashboard Download button saves a monthly CSV.'
    ]
  ];
  if (route === 'help')
    return {
      title: 'Help Center',
      content: `${heading('Help Center', 'Find your way around the admin template.')}
    <section class="help-list">${questions.map(([q, a]) => `<details><summary>${q}${icon('chevron-right')}</summary><p>${a}</p></details>`).join('')}
    <a href="https://strapcn.com/guide/introduction/" target="_blank" rel="noopener">Strapcn documentation ${icon('external-link', 14)}</a></section>`
    };

  if (Object.hasOwn(errors, route)) {
    const [title, message] = errors[route];
    const code = route;
    return {
      title,
      standalone: true,
      content: `<div class="error-page"><strong>${code}</strong><h1>${title}</h1><p>${message}</p>
      <div class="inline-actions"><a class="btn-outline" href="${url(code === '401' ? 'sign-in' : 'help')}">${code === '401' ? 'Sign in' : 'Help Center'}</a><a class="btn-solid theme-primary" href="${url('dashboard')}">Back to dashboard</a></div></div>`
    };
  }
  const auth = {
    'sign-in': ['Sign in', 'Enter your email and password to preview the dashboard.', 'Sign in'],
    'sign-in-2': ['Sign in', 'Enter your email and password to preview the dashboard.', 'Sign in'],
    'sign-up': ['Create an account', 'Try creating a sample account.', 'Create account'],
    'forgot-password': ['Forgot password', 'Enter a sample email to preview the recovery flow.', 'Continue'],
    otp: ['Two-factor authentication', 'Enter the six-digit demo code 123456.', 'Verify']
  };
  const brand = `<a class="auth-brand" href="${url('dashboard')}"><img src="${root}assets/strapcn.svg" width="28" height="28" alt="">Strapcn Admin</a>`;
  const [title, description, button] = auth[route];
  const split = route === 'sign-in-2',
    otp = route === 'otp',
    signup = route === 'sign-up',
    forgot = route === 'forgot-password';
  const signin = !otp && !signup && !forgot;
  return {
    title,
    standalone: true,
    content: `<div class="auth-page ${split ? 'split' : ''}">
          ${split ? `<aside>${brand}<blockquote>“Our whole team can follow an order from the first conversation to the final invoice.”<footer>Olivia Martin · Operations</footer></blockquote></aside>` : ''}
          <div class="auth-wrap">${split ? '' : brand}<section class="card">
            <h1>${title}</h1><p>${description}</p><form class="form-stack" autocomplete="off" method="dialog">
            ${otp ? field('otp', 'Verification code', '', { extra: 'inputmode="numeric" pattern="123456" title="Enter the demo code 123456" autocomplete="one-time-code"' }) : field('email', 'Email', '', { type: 'email', placeholder: 'alex@example.com' })}
            ${otp || forgot ? '' : `<div class="password-wrap">${field('password', 'Password', '', { type: 'password', extra: 'minlength="8" autocomplete="new-password"', placeholder: '8 or more characters' })}${iconButton('eye', 'Show password', 'visibility')}</div>`}
            ${signup ? field('confirmation', 'Confirm password', '', { type: 'password', extra: 'autocomplete="new-password"' }) : ''}
            ${signin ? `<a href="${url('forgot-password')}">Forgot password?</a>` : ''}
            <button class="btn-solid theme-primary" type="submit">${button}</button></form>
            <small>Local demo only. Use sample details.</small>
            ${signin ? `<p>New here? <a href="${url('sign-up')}">Create an account</a></p>` : `<a href="${url('sign-in')}">Back to sign in</a>`}
          </section><a href="${url('dashboard')}">Back to dashboard</a></div>
        </div>`
  };
}
function mountApps(admin) {
  const { $, $$, state, save, notify } = admin;
  function paint(update = true) {
    const search = $('#app-filter').value.trim().toLowerCase();
    const filter = $('#app-state').selectedIndex;
    if (update) $('.app-cards').innerHTML = appCards(admin, search, filter);
    for (const button of $$('[data-app]'))
      button.onclick = () => {
        const app = button.dataset.app;
        const on = state.connected.includes(app);
        state.connected = on ? state.connected.filter((name) => name !== app) : [...state.connected, app];
        save();
        paint();
        ($(`[data-app="${app}"]`) || $('#app-filter')).focus();
        notify(`${app} ${on ? 'disconnected' : 'connected'} in this demo.`);
      };
  }
  $('#app-filter').oninput = paint;
  $('#app-state').onchange = paint;
  paint(admin.changed('connected'));
}

function mountChats(admin) {
  const { $, $$, state, save, icon, avatar, html, iconButton } = admin;
  let active = null;
  const search = $('.contacts input');
  const panel = $('.conversation');
  function list(update = true) {
    const term = search.value.toLowerCase();
    if (update) $('#threads').innerHTML = threadList(admin, term, active);
    for (const button of $$('[data-thread]')) button.onclick = () => show(Number(button.dataset.thread));
  }
  function show(index, update = true) {
    active = index;
    $('.messenger').classList.toggle('reading', index !== null);
    if (index === null) {
      if (update) panel.innerHTML = emptyChat(admin);
      $('button', panel).onclick = () => {
        search.focus();
        search.select();
      };
      list(update);
      return;
    }
    const name = people[index];
    state.unread = state.unread.filter((item) => item !== name);
    for (const badge of $$('.rail .count')) {
      badge.hidden = !state.unread.length;
      badge.textContent = state.unread.length;
    }
    save();
    list();
    panel.innerHTML = `<header>${iconButton('arrow-left', 'Back to inbox', 'back', 'return')}${avatar(name)}<strong>${name}</strong></header>
          <div class="thread" role="log"><p>${messages[index]}</p>${(state.messages[name] || []).map((text) => `<p class="sent">${html(text)}</p>`).join('')}</div>
          <form><input class="form-control" name="message" aria-label="Message" placeholder="Write a message…" autocomplete="off" maxlength="1000" required>
          <button type="submit" class="btn-solid theme-primary" aria-label="Send">${icon('send')}</button></form>`;
    const thread = $('.thread');
    thread.scrollTop = thread.scrollHeight;
    $('.return', panel).onclick = () => {
      show(null);
      $(`[data-thread="${index}"]`)?.focus();
    };
    $('form', panel).onsubmit = (event) => {
      event.preventDefault();
      const text = event.target.elements.message.value.trim();
      if (!text) return;
      (state.messages[name] ??= []).push(text);
      show(index);
    };
    $('input', panel).focus({ preventScroll: true });
  }
  search.oninput = list;
  show(null, admin.changed('messages', 'unread'));
}

export function mountWorkspace(admin) {
  const { $, route, icon, notify } = admin;
  if (route === 'apps') return mountApps(admin);
  if (route === 'chats') return mountChats(admin);
  try {
    const message = sessionStorage.getItem('strapcn-admin-notice');
    if (message) {
      sessionStorage.removeItem('strapcn-admin-notice');
      notify(message);
    }
  } catch {}
  const signup = route === 'sign-up',
    forgot = route === 'forgot-password';
  const form = $('.auth-page form');
  if (!form) return;
  const { password, confirmation } = form.elements;
  if (password)
    $('.password-wrap button').onclick = (event) => {
      const show = password.type === 'password';
      password.type = show ? 'text' : 'password';
      event.currentTarget.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      event.currentTarget.title = event.currentTarget.ariaLabel;
      event.currentTarget.innerHTML = icon(show ? 'eye-off' : 'eye');
    };
  if (confirmation)
    form.oninput = () =>
      confirmation.setCustomValidity(confirmation.value !== password.value ? 'Passwords must match.' : '');
  form.onsubmit = (event) => {
    event.preventDefault();
    form.reset();
    try {
      sessionStorage.setItem(
        'strapcn-admin-notice',
        signup || forgot ? 'Use demo code 123456.' : 'Welcome to the demo dashboard.'
      );
    } catch {}
    admin.navigate(signup || forgot ? 'otp' : 'dashboard');
  };
}
