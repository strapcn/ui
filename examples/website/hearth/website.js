(() => {
  const $ = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const info = $('#hearth-info');
  const { office, homes } = JSON.parse(info.textContent);
  const online = info.dataset.online === 'true';
  const offline = location.protocol === 'file:';
  const home = (id) => homes.find((h) => h.key === id);
  const money = (n) => '$' + n.toLocaleString('en-US');
  function download(name, lines) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/plain;charset=utf-8' }));
    a.download = 'hearth-' + name + '.txt';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  const rows = (h) => [
    ['Area', h.neighbourhood],
    ['Price', money(h.price)],
    ['Bedrooms', h.beds],
    ['Bathrooms', h.baths],
    ['Floor area', h.feet.toLocaleString('en-US') + ' sq ft'],
    ...h.facts,
    ['Features', h.features.join(', ')],
    ['Check on tour', h.focus]
  ];
  function details(items) {
    return [
      ...items.flatMap((h) => [h.address, ...rows(h).map(([k, v]) => k + ' — ' + v), '']),
      office.name,
      office.email,
      office.phone
    ];
  }
  function comparison(items) {
    const table = $('#compare table');
    table.replaceChildren();
    const head = table.createTHead().insertRow();
    const cell = (tr, text, scope) => {
      const el = document.createElement(scope ? 'th' : 'td');
      if (scope) el.scope = scope;
      el.textContent = text;
      tr.append(el);
      return el;
    };
    cell(head, 'Home', 'col');
    for (const h of items) {
      const a = document.createElement('a');
      a.href = $('#saved [data-id="' + h.key + '"] a').href;
      a.textContent = h.address;
      cell(head, '', 'col').append(a);
    }
    const body = table.createTBody(),
      columns = items.map(rows);
    columns[0].forEach(([title], i) => {
      const tr = body.insertRow();
      cell(tr, title, 'row');
      for (const col of columns) cell(tr, col[i][1]);
    });
  }

  // Only public listing keys are carried between pages without storage.
  let useLinks = offline;
  const storageKey = 'hearth-saved';
  function getKeys() {
    if (!useLinks)
      try {
        return localStorage.getItem(storageKey) ?? '';
      } catch {
        useLinks = true;
      }
    return params.get('saved') || '';
  }
  const readKeys = () => new Set(getKeys().split(',').filter(home));
  let saved = readKeys(),
    undo;
  const savedHomes = () => homes.filter((h) => saved.has(h.key));
  function withKeys(url) {
    if (useLinks && saved.size) url.searchParams.set('saved', [...saved].join(','));
    else url.searchParams.delete('saved');
    if (offline) url.searchParams.set('mode', document.documentElement.dataset.bsTheme);
    return url;
  }
  function paintSaved() {
    if (useLinks)
      for (const a of all('a[href]')) {
        if (
          !a.target &&
          a.protocol === location.protocol &&
          a.origin === location.origin &&
          !a.getAttribute('href').startsWith('#')
        )
          a.href = withKeys(new URL(a.href));
      }
    for (const button of all('[data-save]')) {
      const id = button.dataset.save,
        kept = saved.has(id);
      button.setAttribute('aria-pressed', String(kept));
      button.title = kept ? 'Remove from saved homes' : 'Save home';
      button.setAttribute('aria-label', (kept ? 'Unsave ' : 'Save ') + home(id).address);
      if (button.closest('#saved')) button.closest('article').hidden = !kept;
    }
    if (!$('#saved')) return;
    $('#empty').hidden = saved.size > 0;
    $('#saved').hidden = $('#tools-saved').hidden = !saved.size;
    $('#saved-total').textContent = saved.size
      ? saved.size + ' saved ' + (saved.size === 1 ? 'home. Add another to compare.' : 'homes. Compare them below.')
      : '';
    $('#compare').hidden = saved.size < 2;
    if (saved.size >= 2) comparison(savedHomes());
    $('#restore').hidden = !undo;
  }
  function syncSaved() {
    if (!useLinks)
      try {
        localStorage.setItem(storageKey, [...saved].join(','));
      } catch {
        useLinks = true;
      }
    paintSaved();
  }
  function reloadSaved() {
    if (!useLinks) {
      undo = null;
      saved = readKeys();
      paintSaved();
    }
  }
  for (const b of all('[data-save]'))
    b.addEventListener('click', () => {
      const id = b.dataset.save;
      if (b.closest('#saved')) {
        undo = new Set(saved);
        $('#restore span').textContent = home(id).address + ' removed.';
      }
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      syncSaved();
      if (undo) $('#restore button').focus({ preventScroll: true });
    });
  if ($('#saved')) {
    $('#export').onclick = () => download('shortlist', details(savedHomes()));
    $('#print').onclick = () => window.print();
    $('#remove-all').onclick = () => {
      undo = new Set(saved);
      saved.clear();
      $('#restore span').textContent = 'Shortlist cleared.';
      syncSaved();
      $('#restore button').focus();
    };
    $('#dismiss').onclick = () => {
      undo = null;
      $('#restore').hidden = true;
      ($('#saved article:not([hidden]) button') || $('#empty a')).focus();
    };
    $('#restore button').onclick = () => {
      saved = undo;
      undo = null;
      syncSaved();
      $('#saved article:not([hidden]) button').focus();
    };
  }
  paintSaved();
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key === storageKey) reloadSaved();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) reloadSaved();
  });

  const form = $('.search'),
    listings = $('#listings');
  if (form) {
    let layout = params.get('layout') === 'list' ? 'list' : 'grid';
    for (const field of form.elements) {
      if (!field.name) continue;
      const val = params.get(field.name);
      if (field.type === 'checkbox') field.checked = params.getAll(field.name).includes(field.value);
      else if (val && (field.name === 'term' || [...field.options].some((o) => o.value === val)))
        field.value = val.slice(0, 70);
    }
    const url = () => {
      const target = withKeys(new URL(form.action));
      for (const [key, v] of new FormData(form)) if (v.trim()) target.searchParams.append(key, v.trim());
      if (layout === 'list') target.searchParams.set('layout', layout);
      return target;
    };
    const filter = (write = true) => {
      const data = new FormData(form),
        { area, max, beds, baths, type, term, sort } = Object.fromEntries(data);
      const features = data.getAll('feature');
      const cards = all('#listings article');
      const results = [...homes];
      if (sort === 'low') results.sort((x, y) => x.price - y.price);
      if (sort === 'high') results.sort((x, y) => y.price - x.price);
      if (sort === 'large') results.sort((x, y) => y.feet - x.feet);
      let count = 0;
      for (const h of results) {
        const card = cards.find((c) => c.dataset.id === h.key);
        const haystack = [
          h.address,
          h.neighbourhood,
          h.type,
          ...h.features,
          ...h.facts.map(([, v]) => v),
          card.querySelector('.list-copy').textContent
        ]
          .join(' ')
          .toLowerCase();
        card.hidden = !!(
          (area && h.area !== area) ||
          (max && h.price > Number(max)) ||
          h.beds < Number(beds) ||
          h.baths < Number(baths) ||
          (type && h.type !== type) ||
          !features.every((item) => h.features.includes(item)) ||
          !term
            .trim()
            .toLowerCase()
            .split(/\s+/)
            .every((t) => haystack.includes(t))
        );
        if (!card.hidden) count++;
        listings.append(card);
      }
      $('#no-homes').hidden = !!count;
      $('#count').textContent = count + ' ' + (count === 1 ? 'home' : 'homes');
      listings.classList.toggle('rows', layout === 'list');
      for (const b of all('[data-layout]')) b.setAttribute('aria-pressed', String(b.dataset.layout === layout));
      if (write && !offline) history.replaceState(null, '', url());
    };
    if (listings) {
      const compact = matchMedia('(max-width:48rem)');
      const more = $('.more-search');
      more.open = !compact.matches || [...more.querySelectorAll('[name]')].some((el) => params.has(el.name));
      compact.addEventListener('change', () => {
        if (!compact.matches) more.open = true;
      });
      filter(false);
      form.addEventListener('input', () => filter());
      for (const b of all('[data-layout]'))
        b.onclick = () => {
          layout = b.dataset.layout;
          filter();
        };
      $('#reset').onclick = $('#show-all').onclick = () => {
        form.reset();
        filter();
        form.elements.area.focus();
      };
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      if (!listings) return location.assign(url());
      filter();
      $('.view-tools').scrollIntoView({ block: 'start' });
    };
  }
  if ($('#lightbox')) {
    const gallery = $('#lightbox'),
      frames = all('.photo-stage figure');
    let index = 0;
    function show(n) {
      index = (n + frames.length) % frames.length;
      frames.forEach((f, i) => (f.hidden = i !== index));
      $('#frame-number').textContent = index + 1 + ' / ' + frames.length;
    }
    for (const b of all('[data-image]'))
      b.onclick = () => {
        show(+b.dataset.image);
        gallery.showModal();
      };
    $('#previous').onclick = () => show(index - 1);
    $('#next').onclick = () => show(index + 1);
    let start;
    const stage = $('.photo-stage');
    stage.onpointerdown = (e) => {
      start = e.isPrimary && e.pointerType === 'touch' ? e : null;
    };
    stage.onpointercancel = () => {
      start = null;
    };
    stage.onpointerup = (e) => {
      if (start?.pointerId !== e.pointerId) return;
      const dx = e.clientX - start.clientX;
      const dy = e.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    };
    gallery.onkeydown = (e) => {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    };
    const id = $('[data-home]').dataset.home;
    $('#sheet').onclick = () =>
      download(id, details([home(id)]).concat('', ...all('.room-notes section').map((s) => s.innerText)));
  }
  for (const b of all('#walk-filters button'))
    b.onclick = () => {
      for (const x of all('#walk-filters button')) x.setAttribute('aria-pressed', String(x === b));
      const area = b.dataset.area;
      for (const card of all('[data-walk]')) card.hidden = !!area && area !== card.dataset.walk;
      const n = all('[data-walk]:not([hidden])').length;
      $('#walk-count').textContent = n + (n === 1 ? ' walk' : ' walks');
    };
  if ($('#route-download'))
    $('#route-download').onclick = () =>
      download('walk-' + $('.outing').dataset.route, [$('.outing header').innerText, '', $('.route-copy').innerText]);
  for (const list of all('[data-checklist]'))
    list.querySelector('button').onclick = () =>
      download(list.dataset.checklist, [
        office.name + ' / ' + list.parentNode.querySelector('h3').textContent,
        '',
        ...[...list.querySelectorAll('label')].map(
          (l) => (l.querySelector('input').checked ? '[x] ' : '[ ] ') + l.textContent.trim().replace(/\s+/g, ' ')
        )
      ]);

  // Review a draft locally, or send it to the first-party diary when served by server.mjs.
  const rules = hearthAppointments({ office, homes });
  async function api({ key, method = 'GET', body, date }) {
    const headers = {};
    if (key) headers.Authorization = 'Bearer ' + key;
    if (body) headers['Content-Type'] = 'application/json';
    let result;
    try {
      const response = await fetch('/api/enquiries' + (date ? '?date=' + date : ''), {
        method,
        headers,
        body: JSON.stringify(body),
        cache: 'no-store'
      });
      result = await response.json();
      if (!response.ok && !result.error) throw new Error();
    } catch {
      throw new Error('Could not reach the office. Please try again or call us.');
    }
    if (result.error) throw Object.assign(new Error(result.error), result);
    return result;
  }
  const schedule = $('.schedule');
  async function checkDay() {
    const date = schedule.querySelector('[name=date]'),
      time = schedule.querySelector('[name=time]'),
      hint = $('[data-times]');
    const value = date.value;
    Object.assign(date, rules.bounds());
    const valid = rules.validDate(value);
    const note = 'Choose a Tuesday through Sunday in the next ' + office.days + ' days.';
    date.setCustomValidity(!value || valid ? '' : note);
    time.disabled = !valid;
    time.value = '';
    for (const option of time.options) option.disabled = false;
    hint.textContent = note;
    if (!valid) return;
    if (!online) {
      hint.textContent = 'We’ll check your preferred time with the office.';
      return;
    }
    time.disabled = true;
    hint.textContent = 'Checking the diary…';
    try {
      const { taken } = await api({ date: value });
      if (date.value !== value) return;
      for (const option of time.options) option.disabled = taken.includes(option.value);
      const full = [...time.options].slice(1).every((o) => o.disabled);
      hint.textContent = full
        ? 'No times left on this date. Try another day.'
        : 'Available times are shown in Pacific time.';
      time.disabled = full;
      date.setCustomValidity(full ? hint.textContent : '');
    } catch (e) {
      if (date.value !== value) return;
      hint.textContent = e.message + ' Re-select your date to retry.';
      date.setCustomValidity(hint.textContent);
    }
  }
  if (schedule) {
    schedule.querySelector('input').onchange = checkDay;
    checkDay();
  }
  function fields(form) {
    return Object.fromEntries(new FormData(form));
  }
  const enquiry = $('#enquiry');
  if (enquiry) {
    const kind = enquiry.dataset.kind;
    const review = $('#review'),
      submit = $('#send');
    let record, key;
    function chooseHome() {
      const select = enquiry.elements.property;
      const current = homes.find((h) => h.address === select.value);
      $('#visit-home').hidden = !current;
      const img = $('.visit-info img');
      if (!current) {
        img.src = img.dataset.original;
        img.alt = img.dataset.description;
        return;
      }
      img.src = new URL(current.key + '.webp', img.dataset.original);
      img.alt = current.address;
      $('#visit-home small').textContent = current.neighbourhood + ' / ' + money(current.price);
      $('#visit-home h3').textContent = current.address;
      $('#visit-home a').href = withKeys(new URL(select.selectedOptions[0].dataset.listing, location.href));
    }
    if (enquiry.elements.property) {
      const img = $('.visit-info img');
      img.dataset.original = img.src;
      img.dataset.description = img.alt;
      const selected = home(params.get('home')) || homes.find((h) => h.address === params.get('property'));
      if (selected) enquiry.elements.property.value = selected.address;
      enquiry.elements.property.onchange = chooseHome;
      chooseHome();
    }
    if (online) {
      $('#email-request').hidden = true;
      submit.hidden = false;
      $('#process').textContent =
        'Review before sending. Save the private link on the next page to check progress or make changes.';
      $('#send-help').textContent =
        'Check these details before sending them to the office.' +
        (schedule ? ' We’ll confirm your time separately.' : '');
      if ($('#privacy-mode'))
        $('#privacy-mode').textContent =
          'The office stores direct requests and appointment times in its private diary. Only the status and any visit time are shown on your private link. Cancelling a visit does not erase its record.';
    }
    enquiry.onsubmit = (e) => {
      e.preventDefault();
      record = rules.validate({ ...fields(enquiry), kind });
      if (!record) {
        $('#invalid').textContent = schedule?.querySelector('select').disabled
          ? 'Choose an available day and start time.'
          : 'Check the required fields, email address and optional phone number (at least seven digits).';
        return;
      }
      $('#invalid').textContent = $('#send-error').textContent = '';
      const summary = rules.summary(record);
      $('#review textarea').value = summary;
      if (!online)
        $('#email-request').href =
          'mailto:' +
          office.email +
          '?subject=' +
          encodeURIComponent(rules.subjects[kind]) +
          '&body=' +
          encodeURIComponent(summary);
      review.showModal();
    };
    $('#save-request').onclick = () => download(kind, [rules.summary(record)]);
    function openLink() {
      const url = new URL(enquiry.dataset.manage, location.href);
      url.hash = 'manage=' + key;
      location.replace(url);
    }
    if (online)
      submit.onclick = async () => {
        if (submit.disabled) return;
        submit.disabled = true;
        $('#send-error').textContent = '';
        try {
          key ??= Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) => n.toString(16).padStart(2, '0')).join(
            ''
          );
          await api({ method: 'POST', key, body: record });
          openLink();
        } catch (e) {
          if (e.existing) return openLink();
          $('#send-error').textContent = e.message;
          if (e.busy) checkDay();
          submit.disabled = false;
        }
      };
  }
  const token = location.hash.match(/^#manage=([0-9a-f]{64})$/)?.[1];
  if ($('#receipt') && online && token) {
    let current;
    const status = $('#status'),
      error = $('#manage-error');
    function render(r) {
      current = r;
      $('#missing').hidden = true;
      $('#receipt').hidden = false;
      $('#reference').textContent = rules.subjects[r.kind] + ' / #' + r.id;
      status.textContent = {
        pending: 'Request received',
        confirmed: 'Visit confirmed',
        cancelled: 'Request cancelled',
        closed: 'Enquiry closed'
      }[r.status];
      const active = ['pending', 'confirmed'].includes(r.status);
      $('#booked').textContent =
        r.date && active
          ? new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeZone: 'UTC' }).format(
              new Date(r.date + 'T12:00Z')
            ) +
            ' · ' +
            r.slot +
            ' Pacific'
          : '';
      $('#outcome').textContent = !active
        ? 'Contact us if you need anything else.'
        : !r.editable
          ? 'Please call the office about a current or past appointment.'
          : r.status === 'confirmed'
            ? 'Contact the office if you need any help before your visit.'
            : 'We’ll respond ' + office.response + '.' + (r.date ? ' Wait for confirmation before travelling.' : '');
      $('#change').hidden = !r.editable || !r.date;
      $('#withdraw').hidden = !r.editable;
      $('#move').hidden = true;
    }
    async function update(action, data = {}) {
      error.textContent = '';
      for (const b of all('#receipt button')) b.disabled = true;
      try {
        render(
          await api({
            key: token,
            ...(action ? { method: 'PATCH', body: { ...data, version: current.version, action } } : {})
          })
        );
      } catch (e) {
        error.textContent = e.message;
        if (e.busy) checkDay();
      } finally {
        for (const b of all('#receipt button')) b.disabled = false;
      }
    }
    $('#save-link').onclick = () =>
      download('request-' + current.id, [
        office.name + ' / #' + current.id,
        'Keep your private link safe.',
        location.href,
        '',
        office.phone,
        office.email
      ]);
    $('#refresh').onclick = () => update();
    $('#change').onclick = () => {
      $('#move').hidden = !$('#move').hidden;
      if (!$('#move').hidden) {
        $('#move').reset();
        checkDay();
        $('#move input').focus();
      }
    };
    $('#move').onsubmit = (e) => {
      e.preventDefault();
      if (!$('#move select').disabled) update('move', fields($('#move')));
    };
    $('#withdraw').onclick = () => $('#cancel-window').showModal();
    $('#cancel').onclick = () => {
      $('#cancel-window').close();
      update('cancel');
    };
    update();
  }
})();
