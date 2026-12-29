for (const root of document.querySelectorAll('[data-payment-table]:not([data-ready])')) {
  root.dataset.ready = '';
  const arabic = root.lang === 'ar';
  const title = root.querySelector('.dialog-title');
  const detailsTitle = title.textContent;
  const table = strapcn.DataTable.getOrCreateInstance(root);
  const search = root.querySelector('input[type="search"]');
  const all = root.querySelector('thead input');
  const previous = root.querySelector('[data-previous]');
  const next = root.querySelector('[data-next]');
  const status = root.querySelector('[data-payment-status]');
  const result = root.querySelector('[data-copy-result]');
  const dialog = root.querySelector('dialog');
  const pageSize = 5;
  let page = 0;

  // Keep the checkbox on the record as sorting moves rows.
  for (const row of table.rows()) {
    const email = row.querySelector('th').textContent;
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'check';
    checkbox.setAttribute('aria-label', (arabic ? 'تحديد ' : 'Select ') + email);
    row.insertCell(0).append(checkbox);
    const actions = row.insertCell();
    actions.append(root.querySelector('template').content.cloneNode(true));
    const trigger = actions.querySelector('button');
    trigger.setAttribute('aria-label', (arabic ? 'إجراءات ' : 'Actions for ') + email);
    strapcn.init(actions);
    actions.querySelector('[data-copy-payment]').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(row.dataset.payment);
        result.textContent = (arabic ? 'تم نسخ ' : 'Copied ') + row.dataset.payment + '.';
      } catch {
        result.textContent = (arabic ? 'معرّف الدفع ' : 'Payment ID ') + row.dataset.payment;
      }
    });
    actions.querySelector('[data-customer]').addEventListener('click', () => {
      title.textContent = arabic ? 'العميل' : 'Customer';
      dialog.querySelector('.dialog-body').textContent = email;
      strapcn.Dialog.getOrCreateInstance(dialog).show(trigger);
    });
    actions.querySelector('[data-payment-details]').addEventListener('click', () => {
      title.textContent = detailsTitle;
      dialog.querySelector('.dialog-body').textContent = [
        row.dataset.payment,
        email,
        row.cells[1].textContent,
        row.cells[3].textContent
      ].join(' · ');
      strapcn.Dialog.getOrCreateInstance(dialog).show(trigger);
    });
  }
  for (const header of root.querySelectorAll('thead th[hidden]')) header.hidden = false;

  function render() {
    const rows = table.rows();
    const query = search.value.trim().toLowerCase();
    const matches = rows.filter((row) => row.querySelector('th').textContent.toLowerCase().includes(query));
    const start = page * pageSize;
    const visible = matches.slice(start, start + pageSize);
    for (const row of rows) row.hidden = !visible.includes(row);
    root.querySelector('[data-table-empty]').hidden = matches.length !== 0;
    const checked = (row) => row.querySelector('input').checked;
    const marked = visible.filter(checked).length;
    all.checked = marked > 0 && marked === visible.length;
    all.indeterminate = marked > 0 && !all.checked;
    all.disabled = !visible.length;
    const focused = document.activeElement;
    previous.disabled = page === 0;
    next.disabled = start + pageSize >= matches.length;
    if (focused === previous && previous.disabled) next.focus();
    if (focused === next && next.disabled) previous.focus();
    status.textContent = arabic
      ? 'تم تحديد ' + matches.filter(checked).length + ' من ' + matches.length
      : matches.filter(checked).length + ' of ' + matches.length + ' selected';
    if (visible.length) status.textContent += ' · ' + (start + 1) + '–' + (start + visible.length);
    result.textContent = '';
  }
  root.addEventListener('change', (event) => {
    if (event.target === all) {
      for (const row of table.rows()) {
        if (!row.hidden) row.querySelector('input').checked = all.checked;
      }
    }
    render();
  });
  root.addEventListener('click', (event) => {
    const column = event.target.closest('[data-column]');
    if (column) {
      const hidden = column.getAttribute('aria-checked') !== 'true';
      for (const row of root.querySelectorAll('thead tr, tr[data-payment]'))
        row.cells[column.dataset.column].hidden = hidden;
      root.querySelector('[data-table-empty] td').colSpan = root.querySelectorAll('thead th:not([hidden])').length;
    }
    if (event.target.closest('[data-sort]')) {
      page = 0;
      render();
    }
  });
  search.addEventListener('input', () => {
    page = 0;
    render();
  });
  previous.addEventListener('click', () => {
    page--;
    render();
  });
  next.addEventListener('click', () => {
    page++;
    render();
  });
  render();
}
