(() => {
  const $ = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const click = (s, fn) => $(s)?.addEventListener('click', fn);
  const show = (s, value) => {
    $(s).textContent = value;
  };
  const node = (name, value) => {
    const n = document.createElement(name);
    n.textContent = value;
    return n;
  };
  const query = new URLSearchParams(location.search);
  const venue = JSON.parse($('#venue').textContent);
  const clock = () => olivaService(venue);
  const cash = (n) => '£' + n.toLocaleString('en-GB', { maximumFractionDigits: 2 });
  const displayDate = (date) =>
    new Date(date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const choose = (field, value) => {
    if ([...field.options].some((o) => o.value === value)) field.value = value;
  };
  function save(name, value, type = 'text/plain') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([value], { type: type + ';charset=utf-8' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  async function copy(button, value) {
    if (button.disabled) return;
    button.disabled = true;
    let done = false;
    try {
      await navigator.clipboard.writeText(value);
      done = true;
    } catch {
      const box = node('textarea', '');
      box.value = value;
      box.style.cssText = 'position:fixed;left:0;top:0;opacity:0';
      (button.closest('dialog') || document.body).append(box);
      box.select();
      try {
        done = document.execCommand('copy');
      } catch {}
      box.remove();
    }
    const label = button.textContent;
    button.textContent = done ? 'Copied' : 'Copy manually';
    if (!done) window.prompt('Copy this text', value);
    setTimeout(() => {
      button.textContent = label;
      button.disabled = false;
    }, 1800);
  }
  const updateClock = () => {
    for (const el of all('[data-status]')) el.textContent = clock().status();
  };
  updateClock();
  click('#print', () => window.print());
  click('#copy-address', (e) => copy(e.currentTarget, $('#address').textContent));
  click('#directions', () =>
    window.open(
      'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent($('#address').textContent),
      '_blank',
      'noopener,noreferrer'
    )
  );
  click('#contact-card', () => {
    const escape = (v) => v.replace(/[\\;,]/g, (c) => '\\' + c).replace(/\r?\n/g, '\\n');
    save(
      'restaurant.vcf',
      [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'FN:' + escape(venue.name),
        'ORG:' + escape(venue.name),
        'EMAIL:' + venue.email,
        'LABEL;TYPE=WORK:' + escape($('#address').textContent),
        'END:VCARD',
        ''
      ].join('\r\n'),
      'text/vcard'
    );
  });
  function week() {
    const cal = clock(),
      days = $('#week');
    days.replaceChildren();
    for (let i = 0; i < 7; i++) {
      const date = cal.dateAt(i),
        closed = cal.closed(date);
      const entry = node(closed ? 'div' : 'a', '');
      entry.append(
        node('strong', i === 0 ? 'Today' : displayDate(date)),
        node('span', closed ? 'Closed' : venue.services.map((s) => s.open + '–' + s.end).join(' / '))
      );
      if (!closed) {
        const url = new URL($('.calendar .action').href);
        url.searchParams.set('date', date);
        entry.href = url.href;
      }
      days.append(entry);
    }
  }
  if ($('#week')) week();
  if ($('[data-status]'))
    setInterval(() => {
      updateClock();
      if ($('#week')) week();
    }, 60000);

  // Filters operate on the same records that print and download.
  const selected = {};
  const menu = $('#menu-list'),
    book = $('#season'),
    drinks = $('.drinks'),
    search = $('#search');
  const key = 'oliva-saved-dishes';
  const dishes = all('.dish');
  let saved = new Set(),
    onlySaved = false;
  try {
    const stored = JSON.parse(localStorage.getItem(key) || '[]');
    saved = new Set(dishes.filter((row) => stored.includes(row.dataset.item)).map((row) => row.dataset.item));
  } catch {}
  const normalize = (s) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  function filter() {
    if (drinks) {
      for (const section of all('[data-type]'))
        section.hidden = !!selected.drinks && section.dataset.type !== selected.drinks;
      return;
    }
    const term = normalize(search.value.trim());
    let count = 0;
    for (const row of menu ? dishes : all('#season .recipe-card')) {
      const info = row.dataset;
      const matches = normalize(row.textContent + ' ' + (info.ingredients || '') + ' ' + (info.course || '')).includes(
        term
      );
      const allow = menu
        ? (!selected.diet ||
            selected.diet === info.diet ||
            (selected.diet === 'Vegetarian' && info.diet === 'Vegan')) &&
          (!selected.service || !info.service || selected.service === info.service) &&
          (!onlySaved || saved.has(info.item))
        : (!selected.season || info.tags === selected.season) && (!$('#quick').checked || Number(info.minutes) <= 30);
      row.hidden = !allow || !matches;
      if (!row.hidden) count++;
    }
    if (menu) {
      for (const group of all('.course')) {
        group.hidden = !group.querySelector('.dish:not([hidden])');
        $('[data-jump="' + group.id + '"]').hidden = group.hidden;
      }
      const kept = dishes.filter((d) => saved.has(d.dataset.item));
      for (const row of dishes)
        row.querySelector('.save').setAttribute('aria-pressed', String(saved.has(row.dataset.item)));
      show('#saved-count', kept.length);
      $('#saved').setAttribute('aria-pressed', String(onlySaved));
      $('#my-menu').hidden = !kept.length;
      show('#subtotal', cash(kept.reduce((total, d) => total + Number(d.dataset.price), 0)) + ' for all saved dishes');
    }
    const singular = menu ? 'dish' : 'recipe',
      plural = menu ? 'dishes' : 'recipes';
    show(
      '#result-count',
      count
        ? count + ' ' + (count === 1 ? singular : plural)
        : onlySaved && !saved.size
          ? 'Save dishes with the heart beside each name.'
          : 'No matching ' + plural + '. Try a different search.'
    );
    $('#clear').hidden = !(term || Object.values(selected).some(Boolean) || onlySaved || $('#quick')?.checked);
  }
  if (menu || book || drinks) {
    for (const group of all('[data-group]')) {
      for (const btn of group.querySelectorAll('button'))
        btn.addEventListener('click', () => {
          for (const other of group.querySelectorAll('button'))
            other.setAttribute('aria-pressed', String(other === btn));
          selected[group.dataset.group] = btn.dataset.filter;
          filter();
        });
    }
    search?.addEventListener('input', filter);
    $('#quick')?.addEventListener('change', filter);
    click('#clear', () => {
      onlySaved = false;
      search.value = '';
      if (book) $('#quick').checked = false;
      for (const first of all('[data-group] button:first-child')) first.click();
      search.focus();
    });
    filter();
  }
  if (menu) {
    function persist() {
      try {
        localStorage.setItem(key, JSON.stringify([...saved]));
      } catch {
        show('#saving-note', 'Saved on this page only. Download a copy to keep your list.');
      }
      filter();
    }
    for (const d of dishes)
      d.querySelector('.save').addEventListener('click', () => {
        const item = d.dataset.item;
        if (saved.has(item)) saved.delete(item);
        else saved.add(item);
        persist();
      });
    click('#saved', () => {
      onlySaved = !onlySaved;
      filter();
    });
    click('#forget', () => {
      saved.clear();
      onlySaved = false;
      persist();
    });
    click('#save-menu', () =>
      save(
        'my-menu.txt',
        [
          venue.name + ' · Saved dishes',
          ...dishes
            .filter((d) => saved.has(d.dataset.item))
            .map((d) => d.dataset.item + ' · ' + cash(Number(d.dataset.price))),
          $('#subtotal').textContent,
          'For planning only.'
        ].join('\n')
      )
    );
  }
  if ($('#serves')) {
    let count = Number(query.get('serves'));
    if (!Number.isInteger(count) || count % 2 || count < 2 || count > 12) count = 2;
    const steps = all('.method-body input');
    function progress() {
      show('#progress', steps.filter((s) => s.checked).length + ' of ' + steps.length + ' steps');
    }
    for (const step of steps) step.addEventListener('change', progress);
    click('#reset-recipe', () => {
      for (const c of all('.method input')) c.checked = false;
      progress();
    });
    function scale(delta) {
      count += delta;
      $('#less').disabled = count === 2;
      $('#more').disabled = count === 12;
      show('#serves', 'Serves ' + count);
      for (const item of all('[data-base]')) item.textContent = (Number(item.dataset.base) * count) / 2;
      if (delta) for (const c of all('.ingredients input')) c.checked = false;
    }
    scale(0);
    click('#less', () => scale(-2));
    click('#more', () => scale(2));
    click('#shopping', () =>
      save(
        'shopping-list.txt',
        [
          $('h1').textContent + ' · Serves ' + count,
          '',
          ...all('.ingredients li').map((row) => '[ ] ' + row.textContent.trim())
        ].join('\n')
      )
    );
  }

  const planner = $('#planner'),
    form = $('#reservation');
  if (!planner && !form) return;
  const field = (name) => $('[name="' + name + '"]');
  const room = field('room'),
    guests = field('guests'),
    feast = field('feast'),
    drinksPlan = field('drinks');
  const quote = $('#enquire');
  function calculate() {
    const meal = venue.feasts.find((m) => m.name === feast.value);
    const drink = venue.drinks.find((d) => d.name === drinksPlan.value);
    const bill = clock().price(Number(guests.value), feast.value, drinksPlan.value);
    const valid = guests.validity.valid && guests.value !== '';
    show('#calculation', valid ? guests.value + ' × ' + cash(bill.each) + ' per guest' : 'Check the guest count');
    show('#total', valid ? cash(bill.total) : '');
    const service = meal.service ? meal.service + ' only' : 'Lunch or dinner';
    const extras = drink.price
      ? drink.name + ' ' + cash(drink.price) + ' per guest.'
      : 'Drinks are charged separately.';
    show('#requirements', service + ' · Room included. Food ' + cash(meal.price) + ' per guest. ' + extras);
    if (quote) {
      const url = new URL(quote.href);
      for (const input of [guests, feast, drinksPlan]) url.searchParams.set(input.name, input.value);
      quote.href = url.href;
    }
  }
  for (const control of [guests, feast, drinksPlan]) control.addEventListener('input', calculate);
  if (planner) {
    for (const link of all('[data-feast]'))
      link.addEventListener('click', () => {
        feast.selectedIndex = Number(link.dataset.feast);
        calculate();
      });
    calculate();
    return;
  }

  const date = field('date'),
    time = field('time');
  const live = form.dataset.online === 'true' && location.protocol !== 'file:';
  const review = $('#review'),
    submit = $('#submit-booking');
  const defaultMeal = venue.feasts.find((m) => !m.service) ?? venue.feasts[0];
  choose(room, query.get('room'));
  choose(feast, query.get('feast') || defaultMeal.name);
  choose(drinksPlan, query.get('drinks'));
  if (query.has('guests')) guests.value = query.get('guests');
  const requested = query.get('service');
  const day = clock();
  if (query.has('date')) date.value = query.get('date');
  function capacity() {
    const limits = venue.rooms[room.value];
    guests.min = limits.min;
    guests.max = limits.max;
    if (!guests.validity.valid) guests.value = room.value === 'Private' ? limits.min : 2;
    $('#party').hidden = $('#party').disabled = room.value !== 'Private';
    calculate();
  }
  function availability(selectedTime = time.value) {
    const cal = clock();
    date.min = cal.dateAt(venue.rooms[room.value].lead);
    date.max = cal.last;
    const { times, error } = cal.choices(date.value, room.value, feast.value);
    date.setCustomValidity(date.value && error ? error : '');
    time.replaceChildren(new Option(times ? 'Choose a time' : 'Select a date first', ''));
    time.disabled = !times;
    if (!times) {
      show('#date-note', date.value ? error : 'Choose a date for arrival times. The restaurant confirms each request.');
      return;
    }
    for (const service of venue.services) {
      const group = document.createElement('optgroup');
      group.label = service.name;
      for (const at of service.times.filter((t) => times.includes(t))) group.append(new Option(at, at));
      if (group.children.length) time.append(group);
    }
    choose(time, selectedTime);
    show('#date-note', 'Arrival times follow our service hours. Your table is reserved only after confirmation.');
  }
  capacity();
  if (!date.value && !query.has('date')) {
    for (let n = 0; n <= venue.window; n++) {
      const found = day.choices(day.dateAt(n), room.value, feast.value).times;
      const options = found?.filter(
        (at) => !requested || venue.services.some((s) => s.name === requested && s.times.includes(at))
      );
      if (options?.length) {
        date.value = day.dateAt(n);
        availability(options[0]);
        break;
      }
    }
  }
  availability();
  room.addEventListener('change', () => {
    capacity();
    const cal = clock();
    const lead = venue.rooms[room.value].lead;
    if (date.value && date.value < cal.dateAt(lead)) {
      for (let i = lead; i <= venue.window; i++)
        if (cal.choices(cal.dateAt(i), room.value, feast.value).times) {
          date.value = cal.dateAt(i);
          break;
        }
    }
    availability('');
  });
  date.addEventListener('input', () => availability(''));
  feast.addEventListener('change', () => {
    calculate();
    availability();
  });
  form.addEventListener('input', () => show('#problem', ''));
  let payload, previous, secret;
  const text = $('#review textarea');
  function details() {
    const data = Object.fromEntries(new FormData(form));
    data.guests = Number(data.guests);
    for (const name of ['name', 'email', 'phone', 'note']) data[name] = data[name].trim();
    return data;
  }
  function brief(data) {
    const lines = [
      venue.name + ' · Table request',
      venue.rooms[data.room].name + ' · ' + data.guests + ' guest' + (data.guests === 1 ? '' : 's'),
      data.date + ' at ' + data.time + ' (' + venue.zone + ')'
    ];
    if (data.room === 'Private')
      lines.push(
        'Menu: ' + data.feast,
        'Drinks: ' + data.drinks,
        'Estimated total: ' + cash(clock().price(data.guests, data.feast, data.drinks).total)
      );
    lines.push('', data.name, data.email);
    if (data.phone) lines.push(data.phone);
    if (data.note) lines.push('', data.note);
    return lines.join('\n');
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    payload = details();
    const error = clock().validate(payload);
    if (error) {
      availability();
      show('#problem', error);
      return;
    }
    text.value = brief(payload);
    const email = $('[data-mail]');
    email.href =
      'mailto:' +
      venue.email +
      '?subject=' +
      encodeURIComponent(venue.name + ' reservation · ' + payload.date) +
      '&body=' +
      encodeURIComponent(text.value);
    email.className = live ? 'textlink' : 'action';
    submit.hidden = !live;
    show('#submit-status', '');
    show(
      '#review-terms',
      live
        ? 'Send directly to the restaurant or use email. Wait for confirmation before travelling.'
        : 'Open your email app and send the request to ' + venue.email + '. We’ll reply to confirm your table.'
    );
    review.showModal();
  });
  click('#copy-request', (e) => copy(e.currentTarget, text.value));
  click('#download-request', () => save('table-request.txt', text.value));
  click('#edit', () => {
    review.close();
    date.focus();
  });
  if (!live) return;
  const receipt = $('#receipt');
  async function request(method, body) {
    const response = await fetch('/bookings', {
      method,
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
      cache: 'no-store',
      headers: { Authorization: 'Bearer ' + secret, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body
    });
    const result = await response.json();
    if (!response.ok) {
      const error = new Error(result.error);
      error.public = result.error;
      throw error;
    }
    return result;
  }
  const link = () => location.origin + location.pathname + '#manage=' + secret;
  const titles = {
    pending: 'Request received',
    confirmed: 'Table confirmed',
    cancelled: 'Visit cancelled',
    declined: 'Table unavailable'
  };
  function startReceipt() {
    form.hidden = true;
    receipt.hidden = false;
    receipt.focus();
  }
  function render(record) {
    if (!titles[record.status]) throw new Error('Missing receipt');
    $('#receipt-info').hidden = false;
    show('#receipt-title', titles[record.status]);
    show(
      '#receipt-description',
      {
        pending: 'Your table is awaiting confirmation. We’ll follow up by email.',
        confirmed: 'We’re looking forward to seeing you. Please contact us if your plans change.',
        declined: 'We can’t accommodate this request. Choose another time or email the restaurant.',
        cancelled: 'This request has been cancelled. There is no longer a table held for this visit.'
      }[record.status]
    );
    const items = [
      ['Reference', record.id],
      ['Room', venue.rooms[record.room].name],
      ['Guests', record.guests],
      ['Date', record.date],
      ['Time', record.time]
    ];
    if (record.feast) items.push(['Menu', record.feast], ['Drinks', record.drinks], ['Estimate', cash(record.total)]);
    $('#receipt-details').replaceChildren(
      ...items.map(([label, value]) => {
        const row = node('div', '');
        row.append(node('dt', label), node('dd', value));
        return row;
      })
    );
    $('#cancel').hidden = !record.cancellable;
    show('#cancel', record.status === 'confirmed' ? 'Cancel table' : 'Withdraw request');
  }
  review.addEventListener('cancel', (e) => {
    if (submit.disabled) e.preventDefault();
  });
  click('#submit-booking', async () => {
    const close = review.querySelector('[data-close]');
    submit.disabled = close.disabled = $('#edit').disabled = true;
    show('#submit-status', 'Sending your request…');
    try {
      const body = JSON.stringify(payload);
      if (body !== previous) {
        secret = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, '0')).join(
          ''
        );
        previous = body;
      }
      const result = await request('POST', body);
      render(result);
      history.replaceState(null, '', link());
      review.close();
      startReceipt();
    } catch (e) {
      show(
        '#submit-status',
        e.public || 'Delivery could not be confirmed. Try again with the same details or contact us by email.'
      );
    } finally {
      submit.disabled = close.disabled = $('#edit').disabled = false;
    }
  });
  async function check(method) {
    $('#refresh').disabled = $('#cancel').disabled = true;
    try {
      render(await request(method));
    } catch (e) {
      show(
        '#receipt-description',
        e.public || 'We could not check the table. Refresh the page or email the restaurant.'
      );
      show('#receipt-title', 'Check your request');
    } finally {
      $('#refresh').disabled = $('#cancel').disabled = false;
    }
  }
  click('#cancel', () => $('#cancel-dialog').showModal());
  click('#confirm-cancel', () => {
    $('#cancel-dialog').close();
    check('DELETE');
  });
  click('#refresh', () => check('GET'));
  click('#copy-link', (e) => copy(e.currentTarget, link()));
  click('#save-link', () =>
    save(
      'private-table-link.txt',
      [
        venue.name,
        $('#receipt-title').textContent,
        ...all('#receipt-details div').map((d) => d.firstChild.textContent + ': ' + d.lastChild.textContent),
        'Private management link',
        link()
      ].join('\n')
    )
  );
  if (/^#manage=[a-f0-9]{64}$/.test(location.hash)) {
    secret = location.hash.slice(8);
    startReceipt();
    check('GET');
  }
})();
