const featured = [
  'primary-base',
  'secondary-base',
  'bg-body',
  'fg-body',
  'border-color',
  'body-font-family',
  'spacer',
  'radius-5',
  'btn-bg',
  'card-bg'
];
const pageSize = 10;

export function editLabel(overrides) {
  if (overrides?.both || (overrides?.light && overrides?.dark)) return 'Edited · Both modes';
  if (overrides?.light) return 'Edited · Light only';
  if (overrides?.dark) return 'Edited · Dark only';
  return '';
}

export function tokenLibrary(root, catalog, select) {
  const get = (name) => root.querySelector('[data-' + name + ']');
  const search = get('search'),
    group = get('group'),
    onlyEdits = get('only-edits');
  const results = get('results'),
    prev = get('prev'),
    next = get('next');
  let page = 0,
    selected,
    edits = {};
  get('total').textContent = catalog.tokens.length.toLocaleString('en');
  for (const name of [...new Set(catalog.tokens.map((t) => t.group))].sort()) group.add(new Option(name, name));
  const ordered = [
    ...featured.map((key) => catalog.index.get('--bs-' + key)).filter(Boolean),
    ...catalog.tokens.filter((t) => !featured.includes(t.name.slice(5)))
  ];
  const searchText = new Map(
    ordered.map((t) => [
      t.name,
      [
        t.name,
        t.group,
        ...(t.properties ?? []),
        t.name
          .split('-')
          .map(
            (word) =>
              ({ bg: 'background', fg: 'foreground text', btn: 'button', spacer: 'spacing', nav: 'navigation' })[
                word
              ] ?? ''
          )
          .join(' ')
      ]
        .join(' ')
        .toLowerCase()
    ])
  );
  function render() {
    const words = search.value.trim().toLowerCase().split(/\s+/);
    const matches = ordered.filter(
      (t) =>
        (!group.value || t.group === group.value) &&
        (!onlyEdits.checked || edits[t.name]) &&
        words.every((word) => searchText.get(t.name).includes(word))
    );
    page = Math.max(0, Math.min(page, Math.ceil(matches.length / pageSize) - 1));
    const start = page * pageSize;
    const rows = matches.slice(start, start + pageSize).map((token) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.token = token.name;
      const label = editLabel(edits[token.name]);
      button.dataset.edited = String(!!label);
      button.setAttribute('aria-current', String(token.name === selected));
      button.textContent = token.name;
      button.setAttribute('aria-label', token.name);
      if (label) {
        button.setAttribute('aria-description', label);
        button.title = label;
      }
      return button;
    });
    if (!rows.length) {
      const empty = document.createElement('p');
      empty.className = 'td-empty';
      empty.textContent = onlyEdits.checked ? 'No matching edits.' : 'No matching tokens.';
      rows.push(empty);
    }
    results.replaceChildren(...rows);
    get('edit-count').textContent = Object.keys(edits).length;
    get('results-count').textContent = matches.length
      ? start + 1 + '–' + Math.min(matches.length, start + pageSize) + ' of ' + matches.length.toLocaleString('en')
      : '0 results';
    prev.disabled = page === 0;
    next.disabled = start + pageSize >= matches.length;
  }
  results.addEventListener('click', (event) => {
    const button = event.target.closest('[data-token]');
    if (button) select(button.dataset.token);
  });
  for (const filter of [search, group, onlyEdits])
    filter.addEventListener('input', () => {
      page = 0;
      render();
    });
  prev.addEventListener('click', () => {
    page--;
    render();
  });
  next.addEventListener('click', () => {
    page++;
    render();
  });
  return (name, changes) => {
    selected = name;
    edits = changes;
    render();
  };
}
