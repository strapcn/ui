import { pageUrl } from './navigation.mjs';
const adminName = 'strapcn Admin';
export const workspaceName = (team) => (/^strapcn admin$/i.test(team) ? adminName : team);
export const defaults = { theme: 'system', sidebar: 'inset', layout: 'default', direction: 'ltr' };
export function demoState() {
  return {
    preferences: { ...defaults },
    profile: {
      name: 'Alex Morgan',
      username: 'alex',
      email: 'alex@example.com',
      bio: 'Building accessible interfaces with Bootstrap.'
    },
    font: 'Inter',
    team: adminName,
    teams: [adminName, 'Acme Inc.', 'Northwind'],
    hidden: [],
    connected: ['GitHub', 'Slack'],
    unread: ['Olivia Martin', 'Jackson Lee', 'Isabella Nguyen'],
    messages: {},
    notifications: ['Project updates', 'Security alerts'],
    archived: []
  };
}
// These small helpers serve both the static build and interactive controls.
export function ui(adminIcons, base) {
  const html = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (ch) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;'
        })[ch]
    );
  const icon = (name, size = 16, logo = false) => {
    if (!Object.hasOwn(adminIcons, name)) throw new Error(`Unknown icon ${name}`);
    return `<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${logo ? 'currentColor' : 'none'}" stroke="${logo ? 'none' : 'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${adminIcons[name]}</svg>`;
  };
  const avatar = (name) =>
    `<span class="portrait" aria-hidden="true">${html(
      name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0])
        .join('')
        .toUpperCase()
    )}</span>`;
  const iconButton = (name, label, action, extra = '', size = 16) =>
    `<button type="button" class="icon-btn ${extra}" data-action="${action}" aria-label="${html(label)}" title="${html(label)}">${icon(name, size)}</button>`;
  const heading = (title, description = '', actions = '') =>
    `<div class="page-heading"><div><h1>${title}</h1>${description ? `<p>${description}</p>` : ''}</div>${actions ? `<div class="inline-actions">${actions}</div>` : ''}</div>`;
  const field = (name, label, value = '', options = {}) => {
    const attrs = `class="form-control" name="${name}" ${options.optional ? '' : 'required'}`;
    const choices = options.choices;
    const control = choices
      ? `<select ${attrs}>${choices.map((choice) => `<option ${value === choice ? 'selected' : ''}>${html(choice)}</option>`).join('')}</select>`
      : options.multiline
        ? `<textarea ${attrs} rows="3" maxlength="600">${html(value)}</textarea>`
        : `<input ${attrs} type="${options.type || 'text'}" ${(options.type || 'text') === 'text' ? 'pattern=".*\\S.*"' : ''} maxlength="120" ${options.extra || ''} placeholder="${html(options.placeholder)}" value="${html(value)}">`;
    return `<label class="form-field"><span class="form-label">${label}</span>${control}${options.hint ? `<small>${options.hint}</small>` : ''}</label>`;
  };

  const url = (id) => pageUrl(id, base);
  function navLink([route, label, glyph], active = false, unread = 0) {
    return `<a href="${url(route)}" ${active ? 'aria-current="page"' : ''} title="${label}">${glyph ? icon(glyph) : ''}<span>${label}</span>${route === 'chats' ? `<b class="count">${unread}</b>` : ''}</a>`;
  }

  function profile(state) {
    return `${avatar(state.profile.name)}<span class="identity"><strong>${html(state.profile.username)}</strong><span>${html(state.profile.email)}</span></span>`;
  }

  return { html, icon, avatar, iconButton, heading, field, url, navLink, profile };
}
