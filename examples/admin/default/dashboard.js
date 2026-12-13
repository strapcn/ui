import { tabs } from './navigation.mjs';
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const revenue = [1890, 4460, 1270, 2150, 1060, 1720, 2360, 2880, 4550, 5420, 1520, 3120];
const visits = [2140, 3910, 2850, 4230, 3680, 4640, 6230, 5490, 5980, 7270, 6210, 6950];
const sales = [
  ['Olivia Martin', '1,999.00'],
  ['Jackson Lee', '39.00'],
  ['Isabella Nguyen', '299.00'],
  ['William Kim', '99.00'],
  ['Sofia Davis', '39.00']
];
const overview = [
  ['Total Revenue', 'dollar-sign', '$45,231.89', '+20.1% from last month'],
  ['Subscriptions', 'users', '+2350', '+180.1% from last month'],
  ['Sales', 'credit-card', '+12,234', '+19% from last month'],
  ['Active Now', 'activity', '+573', '+201 since last hour']
];
const analytics = [
  ['Visitors', 'users', '6,950', '+11.9% from last month'],
  ['Page views', 'panel-top', '23,087', '+7.2% from last month'],
  ['Avg. session', 'clock', '3m 42s', '+12s from last month'],
  ['Conversion', 'activity', '4.8%', '+0.7% from last month']
];

const notices = [
  ['Project updates', 'list-checks', 'Launch review completed', 'Olivia marked the release checklist as done.', '12m'],
  ['Security alerts', 'shield-check', 'New sign-in', 'A desktop browser signed in to the demo workspace.', '1h'],
  [
    'Project updates',
    'messages-square',
    'New message from Jackson',
    'The updated revenue report is ready for review.',
    '2h'
  ],
  ['Product releases', 'package', 'New integration', 'Connect your Figma workspace from Apps.', '1d']
];

const reports = [
  [
    'Monthly performance',
    ['Month', 'Revenue (USD)', 'Visitors'],
    ...months.map((month, i) => [month, revenue[i], visits[i]])
  ],
  ['Recent sales', ['Customer', 'Amount (USD)'], ...sales.map(([name, value]) => [name, value.replace(',', '')])],
  [
    'Traffic overview',
    ['Metric', 'Value', 'Change'],
    ...analytics.map(([label, , value, change]) => [label, value, change])
  ]
];

function notifications({ state, icon, url }) {
  const open = notices.filter(
    ([group, , title]) => state.notifications.includes(group) && !state.archived.includes(title)
  );
  return `<article class="card notice-list"><div class="page-heading"><h2>Inbox (${open.length})</h2><a class="btn-outline" href="${url('settings/notifications')}">Preferences</a></div>
      ${open.length ? open.map(([, symbol, title, body, age]) => `<div>${icon(symbol, 20)}<div><h3>${title}</h3><p>${body}</p></div><small>${age}</small><button class="btn-outline" data-read="${title}">Mark read</button></div>`).join('') : '<p>You’re all caught up.</p>'}
      ${state.archived.length ? '<button class="btn-outline" data-restore>Show read notifications</button>' : ''}</article>`;
}

export function renderDashboard(admin) {
  const { route, icon, avatar, heading, url } = admin;
  if (!Object.hasOwn(tabs, route)) return;
  function metrics(items) {
    return `<div class="metrics">${items
      .map(
        ([label, symbol, value, change]) => `<article class="card metric">
      <h2>${label}${icon(symbol)}</h2><div><strong dir="ltr">${value}</strong><p>${change}</p></div>
    </article>`
      )
      .join('')}</div>`;
  }
  function chart(traffic) {
    const series = traffic ? visits : revenue;
    const max = traffic ? 8000 : 6000;
    const prefix = traffic ? '' : '$';
    return `<article class="card chart"><h2>${traffic ? 'Visitors' : 'Overview'}</h2>
      <div class="plot" dir="ltr">
        <div aria-hidden="true" class="axis">${[4, 3, 2, 1, 0].map((i) => `<span>${prefix}${(max * i) / 4}</span>`).join('')}</div>
        ${series
          .map(
            (
              value,
              i
            ) => `<div class="bar" tabindex="0" role="img" aria-label="${months[i]}, ${prefix}${value.toLocaleString('en-US')}">
          <div style="height:${(value / max) * 100}%"><span>${months[i]} · ${prefix}${value.toLocaleString('en-US')}</span></div>
          <small>${months[i]}</small></div>`
          )
          .join('')}
      </div></article>`;
  }
  function recent() {
    return `<article class="card recent"><div><h2>Recent Sales</h2><p>You made 265 sales this month.</p></div>
      <ul>${sales
        .map(
          ([name, value]) => `<li>${avatar(name)}<div class="identity"><strong>${name}</strong>
        <span>${name.toLowerCase().replace(' ', '.')}@example.com</span></div><b dir="ltr">+$${value}</b></li>`
        )
        .join('')}</ul></article>`;
  }
  function sources() {
    return `<article class="card sources"><h2>Traffic sources</h2>${[
      ['Direct', 42],
      ['Search', 27],
      ['Referral', 15],
      ['Social', 11],
      ['Email', 5]
    ]
      .map(
        ([name, percent]) =>
          `<div><strong>${name}</strong><span>${percent}%</span><progress value="${percent}" max="100" aria-label="${name}"></progress></div>`
      )
      .join('')}</article>`;
  }

  function reportList() {
    return `<article class="card notice-list"><h2>Reports</h2>${reports.map(([label], i) => `<div>${icon('file-text', 20)}<strong>${label}</strong><button class="btn-outline" data-report="${i}">${icon('download')} CSV</button></div>`).join('')}</article>`;
  }

  const traffic = route === 'analytics';
  const content =
    route === 'notifications'
      ? notifications(admin)
      : route === 'reports'
        ? reportList()
        : `${metrics(traffic ? analytics : overview)}<div class="visuals">${chart(traffic)}${traffic ? sources() : recent()}</div>`;

  return {
    title: route === 'dashboard' ? 'Dashboard' : tabs[route],
    content: `${heading('Dashboard', '', '<button type="button" class="btn-solid theme-primary" data-report="' + (traffic ? 2 : 0) + '">Download</button>')}
          <nav class="segments" aria-label="Dashboard views">${Object.entries(tabs)
            .map(([key, title]) => `<a href="${url(key)}" ${route === key ? 'aria-current="page"' : ''}>${title}</a>`)
            .join('')}</nav>${content}`
  };
}
export function mountDashboard(admin) {
  const { $, $$, state, route, save, download } = admin;
  for (const button of $$('[data-report]'))
    button.onclick = () => {
      const [title, ...rows] = reports[button.dataset.report];
      download(title.toLowerCase().replaceAll(' ', '-'), rows);
    };

  if (route !== 'notifications') return;
  function refresh() {
    $('.notice-list').outerHTML = notifications(admin);
  }
  if (admin.changed('archived', 'notifications')) refresh();
  $('main').addEventListener('click', (event) => {
    const button = event.target.closest('[data-read],[data-restore]');
    if (!button) return;
    if (button.dataset.read) state.archived.push(button.dataset.read);
    else state.archived = [];
    save();
    refresh();
    $('[data-read],[data-restore]')?.focus();
  });
}
