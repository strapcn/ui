(() => {
  const $ = (q, root = document) => root.querySelector(q);
  const all = (q, root = document) => [...root.querySelectorAll(q)];
  const data = $('#catalog'),
    catalogue = JSON.parse(data.textContent);
  const { products, colors, fit, store } = catalogue;
  const { variants, quote } = roamBasket(catalogue);
  const online = data.hasAttribute('data-inventory');
  if (online)
    for (const [sku, n] of Object.entries(JSON.parse(data.dataset.inventory))) {
      if (variants.has(sku)) variants.get(sku).stock = n;
    }
  const product = (id) => products.find((p) => p.id === id);
  const choices = (p) => [...variants.values()].filter((v) => v.id === p.id);
  const money = (n) => '£' + n;
  const root = new URL($('.mast .wordmark').href);
  const url = (path) =>
    new URL(
      root.pathname.replace(/index\.html$/, '') + path + (root.pathname.endsWith('index.html') ? '/index.html' : '/'),
      root
    ).href;
  const query = new URLSearchParams(location.search);
  const offline = location.protocol === 'file:';
  let storage;
  if (!offline)
    try {
      localStorage.setItem('roam-test', '1');
      localStorage.removeItem('roam-test');
      storage = localStorage;
    } catch {}
  const read = (key) => storage?.getItem('roam-' + key) ?? query.get(key) ?? '';
  const bag = new Map(),
    saved = new Set();
  let method;
  function restore() {
    bag.clear();
    saved.clear();
    for (const pair of read('bag').split(',')) {
      const [sku, n] = pair.split(':');
      if (variants.has(sku) && Number.isInteger(+n) && +n > 0 && +n <= 99) bag.set(sku, +n);
    }
    for (const id of read('saved').split(',')) if (product(id)) saved.add(id);
    method = store.delivery.find((m) => m.id === read('delivery'))?.id || store.delivery[0].id;
  }
  restore();
  function sync() {
    const state = {
      bag: [...bag].map(([sku, n]) => sku + ':' + n).join(','),
      saved: [...saved].join(','),
      delivery: method === store.delivery[0].id ? '' : method
    };
    if (storage)
      try {
        for (const [key, val] of Object.entries(state)) storage.setItem('roam-' + key, val);
      } catch {
        storage = null;
      }
    if (!storage)
      for (const a of all('a[href]')) {
        if (
          a.target ||
          a.protocol === 'mailto:' ||
          a.getAttribute('href').startsWith('#') ||
          a.protocol !== location.protocol
        )
          continue;
        const target = new URL(a.href);
        for (const [k, v] of Object.entries(state))
          if (v) target.searchParams.set(k, v);
          else target.searchParams.delete(k);
        if (offline) target.searchParams.set('mode', document.documentElement.dataset.bsTheme);
        a.href = target.href;
      }
    $('#items').textContent = [...bag.values()].reduce((a, n) => a + n, 0);
    $('.tools a[aria-label="Saved gear"]').classList.toggle('filled', saved.size > 0);
    for (const b of all('[data-save]')) {
      const p = product(b.dataset.save),
        active = saved.has(p.id);
      b.setAttribute('aria-pressed', String(active));
      b.title = active ? 'Remove from saved gear' : 'Save gear';
      b.setAttribute('aria-label', (active ? 'Unsave ' : 'Save ') + p.name);
    }
    for (const b of all('[data-save-kit]'))
      b.lastChild.textContent = b.dataset.saveKit.split(',').every((id) => saved.has(id))
        ? ' View saved kit'
        : ' Save this kit';
  }
  function download(file, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    a.download = 'roam-' + file + '.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function filterButtons(parent, apply) {
    for (const b of all(parent + ' [data-filter]'))
      b.onclick = () => {
        all(parent + ' [data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        apply(b.dataset.filter);
      };
  }
  filterButtons('#kits', (id) => {
    for (const el of all('[data-kit]')) el.hidden = el.dataset.kit !== id;
  });
  filterButtons('#archive', (key) => {
    for (const el of all('[data-story]')) el.hidden = !!key && el.dataset.story !== key;
  });
  for (const b of all('[data-save-kit]'))
    b.onclick = () => {
      const ids = b.dataset.saveKit.split(',');
      if (ids.every((id) => saved.has(id))) return $('.tools a[aria-label="Saved gear"]').click();
      ids.forEach((id) => saved.add(id));
      sync();
    };
  for (const b of all('[data-save]'))
    b.onclick = () => {
      const id = b.dataset.save;
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      sync();
      renderShelf();
    };
  for (const el of all('[data-level]')) {
    const vs = choices(product(el.dataset.level));
    if (!vs.some((v) => v.stock)) el.textContent = 'Sold out';
  }
  const current = document.body.dataset.page;
  let category = query.get('category');
  const compare = new Set();
  const cards = all('#shelf .product');
  function renderShelf() {
    if (!$('#shelf')) return;
    const savedPage = current === 'saved';
    const size = $('#sizing')?.value;
    const sort = $('#sort')?.value;
    const budget = Number($('#budget')?.value);
    const keyword = $('#search')?.value.trim().toLowerCase();
    const filtered = products.filter((p) => {
      if (savedPage) return saved.has(p.id);
      if ((category && category !== p.group) || (budget && p.price > budget)) return false;
      if (
        keyword &&
        ![p.name, p.material, p.group, p.purpose, ...p.colors, ...p.sizes].join(' ').toLowerCase().includes(keyword)
      )
        return false;
      return choices(p).some((v) => (!size || v.size === size) && (!$('#available').checked || v.stock > 0));
    });
    if (sort)
      filtered.sort((a, b) =>
        sort === 'light' ? a.weight - b.weight : sort === 'low' ? a.price - b.price : b.price - a.price
      );
    for (const card of cards) {
      const id = card.dataset.id;
      card.hidden = !filtered.some((p) => id === p.id);
      if (savedPage && card.hidden) compare.delete(id);
    }
    for (const p of filtered) $('#shelf').append(cards.find((c) => c.dataset.id === p.id));
    $('#no-results').hidden = filtered.length > 0;
    if (!savedPage) {
      $('#matches').textContent = filtered.length + ' ' + (filtered.length === 1 ? 'item' : 'items');
      $('h1').textContent = (category || 'All gear') + '.';
      for (const a of all('.mast nav a,#navigation nav a')) {
        if (new URL(a.href).pathname !== location.pathname) continue;
        if (new URL(a.href).searchParams.get('category') === (category || null)) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      }
    }
    updateTray();
  }
  function updateTray() {
    for (const el of all('[data-compare]')) {
      el.checked = compare.has(el.value);
      el.disabled = !el.checked && compare.size >= 3;
    }
    $('#tray').hidden = !compare.size;
    $('#compare-count').textContent =
      compare.size + ' of 3 selected' + (compare.size === 1 ? ' · Choose another item' : '');
    $('#compare').disabled = compare.size < 2;
  }
  if ($('#shelf')) {
    if ($('#browse')) {
      for (const input of all('#browse input,#browse select')) input.oninput = renderShelf;
      filterButtons('#browse', (value) => {
        category = value;
        renderShelf();
      });
      const selected =
        all('#browse [data-filter]').find((b) => b.dataset.filter === category) || $('#browse [data-filter]');
      selected.click();
      $('#show-all').onclick = $('#reset').onclick = () => {
        for (const el of all('#browse select,#search')) el.value = '';
        $('#available').checked = false;
        $('#browse [data-filter]').click();
      };
    }
    for (const el of all('[data-compare]'))
      el.onchange = () => {
        if (el.checked) compare.add(el.value);
        else compare.delete(el.value);
        updateTray();
      };
    $('#remove-all').onclick = () => {
      compare.clear();
      updateTray();
    };
    $('#compare').onclick = () => {
      const selected = [...compare].map(product);
      const table = $('#comparison table');
      const rows = [
        ['Gear', (p) => p.name],
        ['Price', (p) => money(p.price)],
        ['Best for', (p) => p.purpose],
        ['Weight', (p) => p.weight + ' g'],
        ['Material', (p) => p.material],
        ['Fit', (p) => p.fit],
        ['Sizes', (p) => p.sizes.join(' / ')],
        ['Colours', (p) => p.colors.join(', ')],
        ['Available', (p) => (choices(p).some((v) => v.stock) ? 'In stock' : 'Sold out')]
      ];
      table.replaceChildren();
      for (const [key, value] of rows) {
        const row = table.insertRow();
        const th = document.createElement('th');
        th.scope = 'row';
        th.textContent = key;
        row.append(th);
        for (const p of selected) {
          const cell = row.insertCell();
          if (key === 'Gear') {
            const a = document.createElement('a');
            a.href = url('shop/' + p.id);
            a.className = 'under';
            a.append($('.product[data-id="' + p.id + '"] img').cloneNode(), p.name);
            cell.append(a);
          } else cell.textContent = value(p);
        }
      }
      sync();
      $('#comparison').showModal();
    };
  }
  const form = $('[data-product]');
  function selectedVariant() {
    return variants.get(form.dataset.product + form.elements.colour.selectedIndex + form.elements.size.selectedIndex);
  }
  function stock() {
    const v = selectedVariant(),
      qty = form.elements.quantity;
    const limit = Math.min(99, v.stock) - (bag.get(v.sku) || 0);
    $('#added').hidden = true;
    const black = v.colour === 'Black';
    for (const img of all('.gallery img')) {
      img.classList.toggle('black', black);
      img.alt = v.name + ' in ' + v.colour + (black ? ' (colour preview)' : '');
    }
    $('.selection .swatch').style.setProperty('--tone', colors[v.colour]);
    const hint =
      limit <= 0
        ? v.stock
          ? 'All available units in bag'
          : 'Sold out'
        : limit < 4
          ? 'Only ' + limit + ' left'
          : 'In stock';
    $('#stock').textContent = hint + (black ? ' · Colour preview' : '');
    qty.replaceChildren(...Array.from({ length: Math.max(1, limit) }, (_, i) => new Option(i + 1, i + 1)));
    qty.disabled = limit <= 0;
    $('button[type="submit"]', form).disabled = limit <= 0;
  }
  if (form) {
    $('.enlarge').onclick = () => $('#zoom').showModal();
    form.elements.colour.onchange = form.elements.size.onchange = stock;
    form.onsubmit = (e) => {
      e.preventDefault();
      const { sku, stock: available } = selectedVariant();
      const n = Number(form.elements.quantity.value),
        total = (bag.get(sku) || 0) + n;
      if (total > Math.min(99, available)) return stock();
      bag.set(sku, total);
      sync();
      stock();
      $('#added b').textContent = n + ' added to bag';
      $('#added').hidden = false;
    };
  }
  if ($('#measure'))
    $('#measure').onsubmit = (e) => {
      e.preventDefault();
      const { chest, hips } = e.target.elements;
      const x = +chest.value,
        y = +hips.value;
      const row = fit.find(([, a, b, c, d]) => x <= b && y <= d && x >= fit[0][1] && y >= fit[0][3]);
      $('#match').textContent = row
        ? 'Start with size ' + row[0] + '. Check the fit over your usual layers.'
        : 'Outside this size chart. Ask us about fit before ordering.';
    };
  if ($('#download-list'))
    $('#download-list').onclick = () =>
      download(
        current.split('/').pop(),
        $('h1').textContent +
          '\n\n' +
          all('#list label')
            .map((el) => ($('input', el).checked ? '[x] ' : '[ ] ') + el.textContent.trim())
            .join('\n')
      );

  function edit(action, sku) {
    const n = bag.get(sku);
    if (action === 'more' || action === 'less') {
      const value = n + (action === 'less' ? -1 : 1);
      if (value < 1 || value > 99 || (value > variants.get(sku).stock && value > n)) return;
      bag.set(sku, value);
    } else {
      const id = variants.get(sku).id,
        wasSaved = saved.has(id);
      if (action === 'save') saved.add(id);
      bag.delete(sku);
      $('#undo').hidden = false;
      $('#undo span').textContent = variants.get(sku).name + (action === 'save' ? ' saved for later.' : ' removed.');
      $('#undo button').onclick = () => {
        bag.set(sku, n);
        if (action === 'save' && !wasSaved) saved.delete(id);
        $('#undo').hidden = true;
        render();
      };
    }
    render();
    if (bag.has(sku)) $('#row-' + sku + ' [data-change="' + action + '"]')?.focus({ preventScroll: true });
    else $('#undo button').focus({ preventScroll: true });
  }
  function drawLine(line, editable) {
    const { sku, n, amount, label } = line,
      v = variants.get(sku);
    const row = document.createElement('article');
    row.id = 'row-' + sku;
    row.className = 'line-item';
    const img = document.createElement('img');
    img.src = new URL('images/' + v.id + '.webp', root);
    img.alt = '';
    if (v.colour === 'Black') img.className = 'black';
    const body = document.createElement('div');
    const a = document.createElement('a');
    a.href = url('shop/' + v.id);
    a.textContent = v.name;
    const info = document.createElement('p');
    info.textContent = v.colour + ' · ' + v.size + (editable ? '' : ' × ' + n);
    body.append(a, info);
    if (n > v.stock) {
      const issue = document.createElement('p');
      issue.className = 'alert-stock';
      issue.textContent = 'Available now: ' + v.stock;
      body.append(issue);
    }
    const price = document.createElement('b');
    price.textContent = money(amount);
    row.append(img, body, price);
    if (editable) {
      const buttons = document.createElement('div');
      buttons.className = 'cluster';
      for (const [action, symbol, aria] of [
        ['less', '−', 'Decrease'],
        ['count', n, 'Quantity'],
        ['more', '+', 'Increase'],
        ['remove', 'Remove', 'Remove'],
        ['save', 'Save for later', 'Save for later']
      ]) {
        const el = document.createElement(action === 'count' ? 'output' : 'button');
        el.textContent = symbol;
        el.dataset.change = action;
        el.setAttribute('aria-label', aria + ' ' + label);
        if (action !== 'count') {
          el.disabled = (action === 'more' && n >= Math.min(v.stock, 99)) || (action === 'less' && n === 1);
          el.onclick = () => edit(action, sku);
        }
        buttons.append(el);
      }
      row.append(buttons);
    }
    return row;
  }
  const getSummary = () => quote([...bag], method);
  function renderBag() {
    const editable = !!$('#bag'),
      summary = getSummary();
    $('#empty').hidden = bag.size > 0;
    $(editable ? '#checkout' : '#purchase').hidden = !bag.size;
    for (const el of all('[name="delivery"]')) el.checked = el.value === method;
    $(editable ? '#bag' : '#review-lines').replaceChildren(...summary.lines.map((item) => drawLine(item, editable)));
    $('#subtotal').textContent = money(summary.subtotal);
    $('#shipping').textContent = summary.delivery.price ? money(summary.delivery.price) : 'Free';
    $('#method').textContent = summary.delivery.label;
    $('#total').textContent = money(summary.total);
    const short = summary.lines.some((line) => line.n > variants.get(line.sku).stock);
    $('#conflict').hidden = !short;
    $('#conflict').textContent = short ? 'Some quantities exceed available stock. Please update your bag.' : '';
    if (editable) $('.proceed').hidden = short;
    else $('#review').disabled = short || !bag.size;
  }
  for (const el of all('[name="delivery"]'))
    el.onchange = () => {
      method = el.value;
      render();
    };
  function render() {
    renderShelf();
    if (form) stock();
    if ($('#empty')) renderBag();
    sync();
  }
  render();
  function refresh() {
    if (!storage) return;
    restore();
    render();
    if ($('#review-order')?.open) $('#review-order').close();
  }
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) refresh();
  });
  window.addEventListener('storage', (e) => {
    if (['roam-bag', 'roam-delivery', 'roam-saved'].includes(e.key)) refresh();
  });

  async function request(token, method, body) {
    const response = await fetch('/api/orders', {
      method,
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(15000)
    });
    const record = await response.json();
    if (!response.ok)
      throw Object.assign(new Error(record.error), { status: response.status, existing: record.existing });
    return record;
  }
  const formatSummary = (summary) =>
    [
      ...summary.lines.map((l) => l.label + ' × ' + l.n + ' — ' + money(l.amount)),
      summary.delivery.label + ' — ' + money(summary.delivery.price),
      'Total (GBP) — ' + money(summary.total)
    ].join('\n');
  const order = $('#order');
  if (order) {
    let payload, token;
    const dialog = $('#review-order'),
      text = $('textarea', dialog),
      send = $('#send'),
      recover = $('#recover');
    if (online) {
      $('[data-mail]', dialog).hidden = true;
      send.hidden = false;
      $('#order-note').textContent =
        'Review your order before submitting. We hold the items for up to 72 hours while the shop checks your request.';
      $('#instructions').textContent =
        'Submit to hold this gear. Save your private order link on the next page to check progress or cancel a pending request.';
    }
    order.onsubmit = (e) => {
      e.preventDefault();
      const customer = Object.fromEntries(new FormData(order)),
        summary = getSummary();
      if (!bag.size || $('#review').disabled) return;
      payload = { customer, items: [...bag], delivery: method, total: summary.total };
      text.value = [
        'Roam order request',
        customer.name,
        customer.email,
        '',
        [customer.street, customer.extra, customer.town, customer.postcode.toUpperCase(), 'United Kingdom']
          .filter(Boolean)
          .join('\n'),
        '',
        formatSummary(summary)
      ].join('\n');
      if (!online)
        $('[data-mail]', dialog).href =
          'mailto:' + store.email + '?subject=Roam%20order%20request&body=' + encodeURIComponent(text.value);
      $('#order-error').textContent = '';
      dialog.showModal();
    };
    $('#save-order').onclick = () => download('request', text.value);
    send.onclick = async () => {
      if (send.disabled || !online) return;
      send.disabled = true;
      $('[data-close]', dialog).disabled = true;
      dialog.oncancel = (e) => e.preventDefault();
      $('#order-error').textContent = 'Submitting…';
      try {
        token ??= Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) => n.toString(16).padStart(2, '0')).join(
          ''
        );
        recover.href = url('orders') + '#manage=' + token;
        await request(token, 'POST', payload);
        bag.clear();
        sync();
        location.replace(recover.href);
      } catch (err) {
        recover.hidden = !!err.status && !err.existing;
        $('#order-error').textContent = err.status
          ? err.message
          : 'We couldn’t verify the result. Check order status or retry this request before leaving the page.';
        send.disabled = false;
        $('[data-close]', dialog).disabled = false;
        dialog.oncancel = null;
      }
    };
  }
  const token = location.hash.match(/^#manage=([a-f0-9]{64})$/)?.[1];
  if ($('#receipt') && online && token) {
    async function receipt(method) {
      $('#progress').textContent = 'Checking order…';
      $('#cancel').hidden = true;
      try {
        const r = await request(token, method);
        $('#reference').textContent = 'Order #' + r.id;
        $('#progress').textContent = {
          pending:
            'Pending · Your items are on hold. Save this private link before you leave. We’ll review your order within 72 hours.',
          confirmed: 'Confirmed · Check your email for the invoice.',
          dispatched: 'Dispatched · Your parcel is on the way.',
          cancelled: 'Cancelled · Your items have been released.',
          expired: 'Expired · This hold ended after 72 hours. Please place a new request.'
        }[r.status];
        $('#purchases').textContent = formatSummary(r);
        $('#receipt-details').hidden = false;
        $('#cancel').hidden = r.status !== 'pending';
      } catch (e) {
        $('#progress').textContent = e.status
          ? e.message
          : 'We couldn’t check the order. Refresh this page to try again.';
      }
    }
    $('#save-link').onclick = () =>
      download('order', [$('#reference').textContent, location.href, $('#purchases').textContent].join('\n\n'));
    $('#cancel').onclick = () => $('#confirm-cancel').showModal();
    $('#release').onclick = () => {
      $('#confirm-cancel').close();
      receipt('DELETE');
    };
    receipt('GET');
  }
})();
