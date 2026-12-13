const taskTitles = [
  'Publish the onboarding guide',
  'Fix the invite link on mobile',
  'Add weekly activity summaries',
  'Review account permissions',
  'Document the backup process',
  'Make the invoice table responsive',
  'Add an empty state for notifications',
  'Test keyboard navigation',
  'Improve the password reset flow',
  'Update the subscription FAQ',
  'Share the quarterly product roadmap',
  'Resolve duplicate payment receipts',
  'Audit the new color palette',
  'Add CSV export for customers',
  'Check the search shortcut on macOS',
  'Record a walkthrough of the new editor',
  'Prepare the release notes',
  'Update demo screen recordings',
  'Reconcile the billing report',
  'Create a staging workspace',
  'Add a high contrast theme',
  'Check the trial expiration email',
  'Prepare the support handoff',
  'Schedule the launch retrospective'
];
export const people = [
  'Olivia Martin',
  'Jackson Lee',
  'Isabella Nguyen',
  'William Kim',
  'Sofia Davis',
  'Evelyn Chase',
  'Zain Malik',
  'Aria Ross',
  'Rowan Brooks',
  'Nico Bennett',
  'Keira Park',
  'Ishan Rao',
  'Luke Walker',
  'Harper Hayes',
  'Noah Smith',
  'Amaya Singh',
  'Ethan Hart',
  'Zoey Ellis',
  'Tristan Finn',
  'Elena Garcia',
  'David Chen',
  'Mila Ali',
  'Mina Patel',
  'Omar Ibrahim'
];

const email = (name) => name.toLowerCase().replace(' ', '.') + '@example.com';
const statuses = ['Backlog', 'Todo', 'In progress', 'Done', 'Canceled'];
const priorities = ['Low', 'Medium', 'High'];
const roles = ['Admin', 'Manager', 'Member', 'Viewer'];
const userStatus = ['Active', 'Invited', 'Inactive', 'Suspended'];
const plans = ['Starter', 'Pro', 'Enterprise'];
const stock = ['In stock', 'Low stock', 'Sold out'];
const category = ['Accessories', 'Office', 'Electronics'];
const userSeed = people.map((name, i) => ({
  name,
  email: email(name),
  status: userStatus[(i % 7) % 4],
  role: roles[i % roles.length]
}));
const schemas = {
  tasks: {
    title: 'Tasks',
    description: "Here's a list of your tasks for this month!",
    single: 'task',
    prefix: 'TASK',
    primary: 'title',
    create: 'Create',
    fields: { title: 'Title', label: 'Label', status: 'Status', priority: 'Priority' },
    choices: { label: ['Documentation', 'Bug', 'Feature'], status: statuses, priority: priorities },
    filters: ['status', 'priority'],
    seed: taskTitles.map((title, i) => ({
      title,
      label: ['Documentation', 'Bug', 'Feature'][i % 3],
      status: statuses[(i * 3 + 2) % 5],
      priority: priorities[(i + 1) % 3]
    }))
  },
  users: {
    title: 'User List',
    description: 'Manage your users and their roles here.',
    single: 'user',
    primary: 'name',
    create: 'Add User',
    fields: { name: 'Name', email: 'Email', status: 'Status', role: 'Role' },
    choices: { status: userStatus, role: roles },
    filters: ['status', 'role'],
    seed: userSeed
  },
  customers: {
    title: 'Customers',
    description: 'Manage customer accounts and subscriptions.',
    single: 'customer',
    primary: 'name',
    create: 'Add Customer',
    fields: { name: 'Name', email: 'Email', plan: 'Plan', status: 'Status' },
    choices: { plan: plans, status: ['Active', 'Trial', 'Paused'] },
    filters: ['plan', 'status'],
    seed: people.map((name, i) => ({
      name,
      email: email(name),
      plan: plans[i % 3],
      status: ['Active', 'Trial', 'Paused', 'Active'][i % 4]
    }))
  },
  products: {
    title: 'Products',
    description: 'Manage your catalog, prices and inventory.',
    single: 'product',
    primary: 'name',
    create: 'Add Product',
    fields: { name: 'Product', category: 'Category', price: 'Price (USD)', status: 'Status' },
    choices: { category, status: stock },
    filters: ['category', 'status'],
    seed: [
      'Travel sleeve',
      'Oak monitor stand',
      'Mechanical keyboard',
      'Canvas backpack',
      'Desk lamp',
      'Wireless headset',
      'Utility pouch',
      'Notebook',
      'USB-C hub',
      'Wool desk mat',
      'Laptop riser',
      'Portable charger'
    ].map((name, i) => ({
      name,
      category: category[i % 3],
      price: [39, 79, 129, 85, 64, 159, 24, 15, 70, 45, 69, 55][i],
      status: stock[(i % 5) % 3]
    }))
  }
};
const symbols = {
  'In progress': 'timer',
  Todo: 'circle',
  Done: 'circle-check',
  Canceled: 'circle-off',
  Backlog: 'circle-dashed',
  Low: 'arrow-down',
  Medium: 'arrow-right',
  High: 'arrow-up'
};
const capital = (text) => text[0].toUpperCase() + text.slice(1);
const limits = [5, 10, 20, 50];

// The initial HTML and subsequent edits use the same row and pagination markup.
function tableModel({ route, state, icon, html }) {
  const schema = schemas[route];
  const seed = schema.seed.map((row, i) => ({ ...row, id: 9366 - i * 127 }));
  const saved = !!state[route] && JSON.stringify(state[route]) !== JSON.stringify(seed);
  state[route] ??= seed;
  const { title, fields, filters } = schema;
  const task = route === 'tasks';
  const columns = task ? { id: 'Task', title: 'Title', status: 'Status', priority: 'Priority' } : fields;
  const query = { search: '', sort: null, desc: false, page: 1, limit: 10 };
  const hidden = new Set(),
    selected = new Set();
  const filterSets = Object.fromEntries(filters.map((name) => [name, new Set()]));
  const rows = () => state[route];
  const nextId = () => Math.max(1000, ...rows().map((row) => row.id)) + 1;
  const labelFor = (row) => (task ? 'TASK-' + row.id : row.name);
  function filtered() {
    const term = query.search.toLowerCase().trim();
    const matches = rows().filter(
      (row) =>
        [labelFor(row), ...Object.values(row)].join(' ').toLowerCase().includes(term) &&
        filters.every((key) => !filterSets[key].size || filterSets[key].has(row[key]))
    );
    const key = query.sort;
    if (key)
      matches.sort((a, b) => {
        const compare =
          key === 'price' ? a[key] - b[key] : String(a[key]).localeCompare(String(b[key]), 'en', { numeric: true });
        return query.desc ? -compare : compare;
      });
    return matches;
  }
  function cell(row, key) {
    const value = row[key];
    if (key === 'id') return labelFor(row);
    if (key === 'price') return Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    if (key === 'title')
      return `<span class="task-name"><span class="badge">${html(row.label)}</span><span title="${html(value)}">${html(value)}</span></span>`;
    if (key === 'priority' || (task && key === 'status'))
      return `<span class="symbol">${icon(symbols[value])}${html(value)}</span>`;
    if (key === 'status') return `<span class="badge" data-status="${html(value)}">${html(value)}</span>`;
    return html(value);
  }

  function view() {
    const data = filtered();
    const pages = Math.max(1, Math.ceil(data.length / query.limit));
    query.page = Math.min(pages, Math.max(query.page, 1));
    const slice = data.slice((query.page - 1) * query.limit, query.page * query.limit);
    const shown = Object.keys(columns).filter((key) => !hidden.has(key));
    const table = `<table class="table" aria-label="${title}"><thead><tr><th><input class="check" id="select-all" type="checkbox" aria-label="Select this page" ${slice.length ? '' : 'disabled'}></th>
        ${shown.map((key) => `<th scope="col" ${query.sort === key ? `aria-sort="${query.desc ? 'descending' : 'ascending'}"` : ''}><button data-sort="${key}">${columns[key]}${icon(query.sort === key ? (query.desc ? 'arrow-down' : 'arrow-up') : 'chevrons-up-down', 13)}</button></th>`).join('')}<th><span class="visually-hidden">Actions</span></th></tr></thead>
        <tbody>${
          slice
            .map(
              (row) => `<tr ${selected.has(row.id) ? 'class="picked"' : ''}>
          <td><input class="check" type="checkbox" data-pick="${row.id}" aria-label="Select ${html(labelFor(row))}" ${selected.has(row.id) ? 'checked' : ''}></td>
          ${shown.map((key) => `<td>${cell(row, key)}</td>`).join('')}
          <td><button class="icon-btn" data-row="${row.id}" aria-label="Actions for ${html(labelFor(row))}">${icon('ellipsis')}</button></td>
        </tr>`
            )
            .join('') || `<tr><td colspan="${shown.length + 2}" class="empty">No results found.</td></tr>`
        }</tbody></table>`;

    const pageButton = (i, caption, label, disabled = false) =>
      `<button type="button" class="${i === query.page && !label ? 'btn-solid theme-primary' : 'btn-outline'}" ${!label && i === query.page ? 'aria-current="page"' : ''} ${disabled ? 'disabled' : ''} aria-label="${label || 'Page ' + i}" data-page="${i}">${caption}</button>`;
    const pagination = `<label><select class="form-control" aria-label="Rows per page">${limits.map((value) => `<option ${query.limit === value ? 'selected' : ''}>${value}</option>`).join('')}</select>Rows per page</label>
      <span>Page ${query.page} of ${pages}</span><div>${pageButton(1, icon('chevrons-left'), 'First page', query.page === 1)}
      ${pageButton(query.page - 1, icon('chevron-left'), 'Previous page', query.page === 1)}
      ${Array.from({ length: pages }, (_, i) => pageButton(i + 1, i + 1)).join('')}
      ${pageButton(query.page + 1, icon('chevron-right'), 'Next page', query.page === pages)}
      ${pageButton(pages, icon('chevrons-right'), 'Last page', query.page === pages)}</div>`;

    return { slice, table, pagination };
  }
  return { schema, query, hidden, selected, filterSets, rows, nextId, labelFor, saved, view, columns };
}

export function renderTable(admin) {
  const { route, icon, heading, html } = admin;
  if (!Object.hasOwn(schemas, route)) return;
  const task = route === 'tasks',
    users = route === 'users';
  const { schema, view, query } = tableModel(admin);
  const { title, filters, fields } = schema;
  const { table, pagination } = view();
  return {
    title,
    content: `<div class="records-page">${heading(
      title,
      schema.description,
      `
          ${task ? `<button id="import" class="btn-outline">Import ${icon('download')}</button>` : users ? `<button id="invite" class="btn-outline">Invite User ${icon('mail')}</button>` : ''}
          <button class="btn-solid theme-primary" id="create">${schema.create} ${icon('plus')}</button>`
    )}
          <div class="table-tools"><input type="search" class="form-control" id="filter" placeholder="${task ? 'Filter by title or ID…' : 'Filter ' + route + '…'}" aria-label="Filter ${route}" value="${html(query.search)}">
            ${filters.map((key) => `<button class="btn-outline" data-filter="${key}">${icon('circle-plus')}${fields[key]}</button>`).join('')}
            <button id="clear-filter" hidden>Reset ${icon('x', 14)}</button><button class="btn-outline" data-filter="view">${icon('sliders-horizontal')}View</button>
          </div>
          <div id="records" tabindex="0" role="region" aria-label="Scrollable table">${table}</div>
          <div id="bulk"></div><div id="pagination">${pagination}</div></div>`
  };
}

// Preserve each table's view across page links in this tab. Row selection stays on its page.
function rememberView(route, { query, columns, hidden, filterSets, schema }) {
  const scope = window.frameElement?.matches('[data-theme-frame]') ? 'designer' : 'demo';
  const key = `strapcn-admin:${scope}:${route}`;
  function snapshot() {
    const filters = Object.fromEntries(schema.filters.map((name) => [name, [...filterSets[name]]]));
    return JSON.stringify({ ...query, hidden: [...hidden], filters });
  }
  const initial = snapshot();
  function saveView() {
    try {
      const value = snapshot();
      if (value === initial) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, value);
    } catch {
      // Filtering still works when browser storage is disabled.
    }
  }
  function restore() {
    try {
      const view = JSON.parse(sessionStorage.getItem(key));
      if (!view) return false;
      if (typeof view.search === 'string') query.search = view.search;
      if (Object.hasOwn(columns, view.sort)) query.sort = view.sort;
      query.desc = view.desc === true;
      if (Number.isInteger(view.page)) query.page = view.page;
      if (limits.includes(view.limit)) query.limit = view.limit;
      for (const name of Object.keys(columns))
        if (name !== schema.primary && view.hidden.includes(name)) hidden.add(name);
      for (const name of schema.filters)
        for (const value of schema.choices[name]) if (view.filters[name].includes(value)) filterSets[name].add(value);
      return true;
    } catch {
      return false;
    }
  }
  return { restored: restore(), saveView };
}

export function mountTable(admin) {
  const { route, $, $$, state, save, icon, iconButton, field, menu, editor, notify, download } = admin;
  if (!Object.hasOwn(schemas, route)) return;
  const model = tableModel(admin);
  const { schema, query, hidden, selected, filterSets, rows, nextId, labelFor, saved, view, columns } = model;
  const { single, fields, choices, filters, primary } = schema;
  const task = route === 'tasks',
    users = route === 'users';
  function filterMenu(trigger, key) {
    const view = key === 'view';
    const items = view
      ? Object.entries(columns).filter(([key]) => key !== primary)
      : choices[key].map((value) => [value, value]);
    const set = view ? hidden : filterSets[key];
    menu(
      trigger,
      view ? 'Toggle columns' : fields[key],
      items
        .map(
          ([value, label]) =>
            `<button data-choice="${value}" data-keep role="menuitemcheckbox" aria-checked="${view ? !set.has(value) : set.has(value)}">${label}${icon('check')}</button>`
        )
        .join(''),
      (value, item) => {
        if (set.has(value)) set.delete(value);
        else set.add(value);
        item.setAttribute('aria-checked', String(view ? !set.has(value) : set.has(value)));
        if (!view) query.page = 1;
        paint();
      }
    );
  }

  function paint(update = true) {
    const table = $('#records');
    const { slice, table: markup, pagination } = update ? view() : { slice: rows().slice(0, query.limit) };
    if (update) {
      table.innerHTML = markup;
      $('#pagination').innerHTML = pagination;
    }
    const count = slice.filter((row) => selected.has(row.id)).length;
    $('#select-all').checked = !!count && count === slice.length;
    $('#select-all').indeterminate = count > 0 && count < slice.length;
    $('#select-all').onchange = (event) => {
      for (const row of slice)
        if (event.target.checked) selected.add(row.id);
        else selected.delete(row.id);
      paint();
      $('#select-all').focus();
    };
    for (const input of $$('[data-pick]', table))
      input.onchange = () => {
        const id = Number(input.dataset.pick);
        if (input.checked) selected.add(id);
        else selected.delete(id);
        paint();
        $(`[data-pick="${id}"]`).focus();
      };
    for (const button of $$('[data-sort]', table))
      button.onclick = () => {
        const key = button.dataset.sort;
        query.desc = query.sort === key && !query.desc;
        query.sort = key;
        query.page = 1;
        paint();
        $(`[data-sort="${key}"]`).focus();
      };
    for (const button of $$('[data-row]', table))
      button.onclick = () => {
        const row = rows().find((item) => item.id === Number(button.dataset.row));
        menu(
          button,
          'Row actions',
          `<button data-choice="edit">${icon('pencil')}Edit</button><button data-choice="delete" class="danger">${icon('trash-2')}Delete</button>`,
          (choice) => (choice === 'edit' ? edit(row) : remove([row.id]))
        );
      };
    $('#bulk').innerHTML = selected.size
      ? `<strong>${selected.size} selected</strong>
        <button class="btn-outline" id="export">${icon('download')}Export</button>
        <button class="btn-outline danger" id="delete">${icon('trash-2')}Delete</button>${iconButton('x', 'Clear selection', 'clear')}`
      : '';
    if (selected.size) {
      $('#delete').onclick = () => remove([...selected]);
      $('#export').onclick = () =>
        download(route, [
          ['ID', ...Object.values(fields)],
          ...rows()
            .filter((row) => selected.has(row.id))
            .map((row) => [row.id, ...Object.keys(fields).map((k) => row[k])])
        ]);
      $('#bulk button:last-child').onclick = () => {
        selected.clear();
        paint();
      };
    }
    if (update) {
      for (const key of filters) {
        const size = filterSets[key].size;
        $(`[data-filter="${key}"]`).innerHTML = icon('circle-plus') + fields[key] + (size ? ` (${size})` : '');
      }
      $('#clear-filter').hidden = !(query.search || filters.some((key) => filterSets[key].size));
    }

    $('#pagination select').onchange = (event) => {
      query.limit = Number(event.target.value);
      query.page = 1;
      paint();
      $('#pagination select').focus();
    };
    for (const button of $$('#pagination [data-page]'))
      button.onclick = () => {
        query.page = Number(button.dataset.page);
        paint();
        $('#pagination [aria-current]').focus();
      };
  }
  function clear() {
    query.search = '';
    query.page = 1;
    $('#filter').value = '';
    filters.forEach((key) => filterSets[key].clear());
  }
  function edit(row, invite = false) {
    const title = invite ? 'Invite User' : row ? 'Edit ' + single : 'Create ' + single;
    const controls = Object.entries(fields)
      .filter(([key]) => !invite || key !== 'status')
      .map(([key, label]) =>
        field(key, label, row?.[key], {
          type: key === 'email' ? 'email' : key === 'price' ? 'number' : 'text',
          choices: choices[key],
          extra: key === 'price' ? 'min="0" step="0.01"' : ''
        })
      )
      .join('');
    editor(
      title,
      invite ? 'Add a pending invitation locally. No email will be sent.' : `Save this ${single} in your browser.`,
      controls,
      invite ? 'Create invitation' : row ? 'Save changes' : 'Create',
      (values, form) => {
        if (
          values.email &&
          rows().some((item) => item !== row && item.email.toLowerCase() === values.email.toLowerCase())
        ) {
          const email = form.elements.email;
          email.setCustomValidity('This address is already listed.');
          email.reportValidity();
          email.oninput = () => email.setCustomValidity('');
          return false;
        }
        if (invite) values.status = 'Invited';
        if (row) Object.assign(row, values);
        else {
          rows().unshift({ id: nextId(), ...values });
          clear();
          query.sort = null;
        }
        save();
        paint();
        notify(invite ? 'Demo invitation added.' : capital(single) + ' saved.');
      },
      { style: 'editor-sheet' }
    );
  }
  function remove(ids) {
    editor(
      `Delete ${ids.length === 1 ? single : route}?`,
      `Remove ${ids.length} ${ids.length === 1 ? single : route} from this browser? This cannot be undone.`,
      '',
      'Delete',
      () => {
        state[route] = rows().filter((row) => !ids.includes(row.id));
        ids.forEach((id) => selected.delete(id));
        save();
        paint();
        notify('Selection deleted.');
      },
      { danger: true }
    );
  }
  function importTasks() {
    editor(
      'Import tasks',
      'Paste one task title per line. Each new task starts in the backlog.',
      field('titles', 'Task titles', '', { multiline: true }),
      'Import',
      (values, form) => {
        const names = values.titles
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean);
        if (!names.length || names.some((s) => s.length > 120)) {
          const area = form.elements.titles;
          area.setCustomValidity('Enter at least one title, up to 120 characters per line.');
          area.reportValidity();
          area.oninput = () => area.setCustomValidity('');
          return false;
        }
        const first = nextId();
        rows().unshift(
          ...names.map((title, i) => ({
            title,
            id: first + i,
            label: 'Feature',
            status: 'Backlog',
            priority: 'Medium'
          }))
        );
        clear();
        query.sort = null;
        save();
        paint();
        notify(`Imported ${names.length} tasks.`);
      }
    );
  }

  $('#filter').oninput = (event) => {
    query.search = event.target.value;
    query.page = 1;
    paint();
  };
  $('#clear-filter').onclick = () => {
    clear();
    paint();
    $('#filter').focus();
  };
  $('#create').onclick = () => edit();
  if (task) $('#import').onclick = importTasks;
  if (users) $('#invite').onclick = () => edit(null, true);
  for (const button of $$('[data-filter]')) button.onclick = () => filterMenu(button, button.dataset.filter);
  const { restored, saveView } = rememberView(route, model);
  if (restored) $('#filter').value = query.search;
  paint(restored || saved);
  return saveView;
}
