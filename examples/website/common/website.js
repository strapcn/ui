(() => {
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)];
  const info = $('#common-info');
  const data = JSON.parse(info.textContent),
    { library, programme, books } = data;
  const rules = commonRoom(data),
    online = info.dataset.online === 'true';
  const offline = location.protocol === 'file:',
    params = new URLSearchParams(location.search);
  const book = (id) => books.find((b) => b.id === id),
    eventById = (id) => programme.find((p) => p.id === id);
  const money = (n) => '£' + n.toLocaleString('en-GB');
  function download(name, content, calendar = false) {
    const a = document.createElement('a');
    const text = content.join('\n').replace(/\r?\n/g, '\r\n');
    a.href = URL.createObjectURL(
      new Blob([text], { type: (calendar ? 'text/calendar' : 'text/plain') + ';charset=utf-8' })
    );
    a.download = 'common-room-' + name + (calendar ? '.ics' : '.txt');
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  function updateHours() {
    const day = rules.today(),
      hours = rules.hours(day),
      now = rules.nowHour();
    const hour = (n) => (n % 12 || 12) + (n >= 12 ? ' pm' : ' am');
    let label = 'Closed today';
    if (hours && now >= hours[0] && now < hours[1]) label = 'Open until ' + hour(hours[1]);
    else if (hours && now < hours[0]) label = 'Opens at ' + hour(hours[0]);
    else {
      for (let n = 1; n <= 14; n++) {
        const date = rules.addDays(day, n),
          next = rules.hours(date);
        if (next) {
          label =
            'Opens ' +
            (n === 1 ? 'tomorrow' : n < 7 ? rules.display(date).split(',')[0].split(' ')[0] : rules.display(date)) +
            ' at ' +
            hour(next[0]);
          break;
        }
      }
    }
    for (const el of all('[data-open]')) el.textContent = label;
    for (const item of all('[data-day]')) item.classList.toggle('today', +item.dataset.day === rules.weekday(day));
    const closed = $('[data-closures]');
    if (closed) {
      const upcoming = library.closed.filter((d) => d >= day).sort();
      closed.hidden = !upcoming.length;
      closed.textContent = 'Extra closures — ' + upcoming.map(rules.display).join(' · ');
    }
  }
  updateHours();
  setInterval(updateHours, 60000);
  if ($('#visit-notes'))
    $('#visit-notes').onclick = () =>
      download('visit', [
        library.name,
        library.address,
        library.email,
        library.phone,
        '',
        $('#hours').innerText.replace($('#visit-notes').innerText, '')
      ]);
  // Each calendar reminder is a single occurrence at its Leeds time, including daylight saving.
  const utc = (ms) =>
    new Date(ms)
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '');
  function timestamp(day, hour) {
    const noon = Date.parse(day + 'T12:00:00Z');
    return utc(noon + (hour - rules.nowHour(noon)) * 3600000);
  }
  function reminder(p, d) {
    const escape = (s) => s.replace(/([\\,;])/g, '\\$1').replace(/\r?\n/g, '\\n');
    const place = p.capacity ? p.where + ', ' + library.address : p.where + ', Leeds';
    download(
      p.id + '-' + d,
      [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Common Room//Events//EN',
        'BEGIN:VEVENT',
        'UID:' + p.id + '-' + d + '@' + library.email.split('@')[1],
        'DTSTAMP:' + utc(Date.now()),
        'DTSTART:' + timestamp(d, p.start),
        'DTEND:' + timestamp(d, p.end),
        'SUMMARY:' + escape(p.tag + ' / ' + library.name),
        'LOCATION:' + escape(place),
        'DESCRIPTION:' +
          (p.capacity ? 'Reminder only. Check your place with the desk.' : 'Drop in at the Saturday market.'),
        'END:VEVENT',
        'END:VCALENDAR',
        ''
      ],
      true
    );
  }
  for (const agenda of all('.agenda')) {
    const entries = [...agenda.children].map((el) => {
      const p = eventById(el.dataset.session);
      const date = rules.dates(p, undefined, !p.capacity)[0],
        time = el.querySelector('time');
      if (date) {
        time.dateTime = date;
        time.textContent = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'UTC',
          weekday: 'short',
          day: 'numeric',
          month: 'short'
        }).format(new Date(date + 'T12:00Z'));
      } else time.textContent = 'Ask the desk';
      return { el, date: date || '9999' };
    });
    for (const item of entries.sort((a, b) => a.date.localeCompare(b.date))) agenda.append(item.el);
  }
  function audience(active) {
    const group = active.dataset.group;
    for (const b of all('[data-group]')) b.setAttribute('aria-pressed', String(active === b));
    for (const el of all('[data-session]'))
      el.hidden = !!group && el.dataset.audience !== group && el.dataset.audience !== 'All ages';
    const count = all('[data-session]:not([hidden])').length;
    $('#session-count').textContent = count + (count === 1 ? ' group' : ' groups');
  }
  if ($('#audience')) {
    audience($('[data-group]'));
    for (const b of all('[data-group]')) b.onclick = () => audience(b);
  }
  const dates = $('[data-dates]');
  if (dates) {
    const p = eventById(dates.dataset.dates);
    for (const d of rules.dates(p, undefined, !p.capacity)) {
      const line = document.createElement('div'),
        time = document.createElement('time'),
        button = document.createElement('button');
      time.dateTime = d;
      time.textContent = rules.display(d);
      button.textContent = 'Add to calendar';
      button.className = 'under';
      button.onclick = () => reminder(p, d);
      button.setAttribute('aria-label', 'Add ' + time.textContent + ' to calendar');
      line.append(time, button);
      if (p.capacity) {
        const choose = document.createElement('button');
        choose.textContent = 'Choose date';
        choose.className = 'textlink';
        choose.setAttribute('aria-label', 'Choose ' + time.textContent);
        choose.onclick = () => {
          const select = $('[name=date]');
          select.value = d;
          select.dispatchEvent(new Event('change'));
          select.focus();
        };
        line.append(choose);
      }
      dates.append(line);
    }
    if (!dates.childElementCount) dates.textContent = 'Please contact the library for future dates.';
  }

  // Carry only public catalogue keys when local storage is unavailable.
  const shelf = $('#saved'),
    key = 'common-reading-list';
  let useLinks = offline,
    previous;
  function readSaved() {
    let value = params.get('list') || '';
    if (!useLinks)
      try {
        value = localStorage.getItem(key) ?? value;
      } catch {
        useLinks = true;
      }
    return new Set(value.split(',').filter(book));
  }
  let saved = readSaved();
  function renderList() {
    if (useLinks)
      for (const a of all('a[href]')) {
        if (
          a.target ||
          a.protocol !== location.protocol ||
          a.origin !== location.origin ||
          a.getAttribute('href').startsWith('#')
        )
          continue;
        const url = new URL(a.href);
        if (saved.size) url.searchParams.set('list', [...saved].join(','));
        else url.searchParams.delete('list');
        a.href = url.href;
      }
    for (const b of all('[data-save]')) {
      const id = b.dataset.save,
        selected = saved.has(id);
      b.setAttribute('aria-pressed', String(selected));
      b.title = selected ? 'Remove from reading list' : 'Add to reading list';
      b.setAttribute('aria-label', b.title + ' — ' + book(id).title);
      if (shelf) b.closest('article').hidden = !selected;
    }
    if (!shelf) return;
    $('#empty').hidden = !!saved.size;
    shelf.hidden = $('#list-tools').hidden = !saved.size;
    $('#total').textContent = saved.size + ' saved ' + (saved.size === 1 ? 'book' : 'books');
    $('#restore').hidden = !previous;
  }
  function saveList() {
    if (!useLinks)
      try {
        localStorage.setItem(key, [...saved].join(','));
      } catch {
        useLinks = true;
      }
    renderList();
  }
  function syncList() {
    if (!useLinks) {
      saved = readSaved();
      previous = null;
      renderList();
    }
  }
  for (const b of all('[data-save]'))
    b.onclick = () => {
      const id = b.dataset.save;
      if (shelf) {
        previous = new Set(saved);
        $('#restore span').textContent = book(id).title + ' removed.';
      }
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      saveList();
      if (shelf) ($('#saved .volume:not([hidden]) button') || $('#restore button')).focus();
    };
  if (shelf) {
    $('#save-list').onclick = () =>
      download('reading-list', [
        library.name + ' / Reading list',
        '',
        ...[...saved].map((key) => {
          const item = book(key);
          return item.title + ' — ' + item.author + ' · ' + item.shelf;
        }),
        '',
        library.address,
        library.email
      ]);
    $('#print').onclick = () => window.print();
    $('#remove').onclick = () => {
      previous = new Set(saved);
      saved.clear();
      $('#restore span').textContent = 'List cleared.';
      saveList();
      $('#restore button').focus();
    };
    $('#restore button').onclick = () => {
      saved = previous;
      previous = null;
      saveList();
      $('#saved .volume:not([hidden]) button').focus();
    };
  }
  renderList();
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key === key) syncList();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) syncList();
  });
  const find = $('#find');
  if (find) {
    for (const field of all('#find [name]')) {
      const value = params.get(field.name);
      if (value && (field.name === 'q' || [...field.options].some((o) => o.value === value)))
        field.value = value.slice(0, 90);
    }
    function match(write = true) {
      const { q, category, format } = Object.fromEntries(new FormData(find));
      const normal = (s) => s.trim().toLowerCase().replaceAll('’', "'");
      let n = 0;
      for (const el of all('#catalogue [data-book]')) {
        const item = book(el.dataset.book);
        el.hidden = !!(
          (category && el.dataset.category !== category) ||
          (format && el.dataset.format !== format) ||
          !normal(item.title + ' ' + item.author).includes(normal(q))
        );
        if (!el.hidden) n++;
      }
      $('#count').textContent = n + (n === 1 ? ' book' : ' books');
      $('#no-match').hidden = !!n;
      if (write && !offline) {
        const url = new URL(location.href);
        for (const [key, val] of new FormData(find))
          if (val) url.searchParams.set(key, val);
          else url.searchParams.delete(key);
        history.replaceState(null, '', url);
      }
    }
    match(false);
    find.oninput = () => match();
    find.onsubmit = (e) => {
      e.preventDefault();
      match();
      $('.counts').scrollIntoView({ block: 'start' });
    };
    $('#clear').onclick = $('#reset').onclick = () => {
      find.reset();
      match();
      find.elements.q.focus();
    };
  }

  async function api({ token, body, method = 'GET', url = '/api/enquiries' }) {
    const headers = {};
    if (token) headers.Authorization = 'Bearer ' + token;
    if (body) headers['Content-Type'] = 'application/json';
    let result;
    try {
      const response = await fetch(url, { headers, method, body: JSON.stringify(body), cache: 'no-store' });
      result = await response.json();
      if (!response.ok && !result.error) throw new Error();
    } catch {
      throw new Error('The desk is unavailable. Please try again or contact us by phone.');
    }
    if (result.error) throw Object.assign(new Error(result.error), result);
    return result;
  }
  const form = $('#enquiry');
  if (form) {
    const fields = form.elements,
      kind = form.dataset.kind,
      dialog = $('#review'),
      send = $('#send');
    const payload = () => ({ ...Object.fromEntries(new FormData(form)), kind });
    let record,
      secret,
      busy = {};
    for (const el of all('select[name=topic], select[name=shift]')) {
      const v = params.get(el.name);
      if ([...el.options].some((o) => o.value === v)) el.value = v;
    }
    if (fields.amount) {
      function estimate() {
        const { amount, frequency } = fields;
        for (const b of all('[data-sum]')) b.setAttribute('aria-pressed', String(b.dataset.sum === amount.value));
        const out = $('#impact');
        if (!amount.validity.valid) {
          out.textContent = 'Enter a whole amount between £1 and £10,000.';
          return;
        }
        const monthly = frequency.value === 'Monthly';
        const total = amount.valueAsNumber * (monthly ? 12 : 1),
          books = Math.floor(total / library.paperback);
        out.textContent =
          money(total) +
          (monthly ? ' in a year' : '') +
          (books
            ? ' could buy ' + books.toLocaleString('en-GB') + ' paperback' + (books === 1 ? '' : 's') + '.'
            : ' would go towards a paperback.');
      }
      fields.amount.oninput = fields.frequency.onchange = estimate;
      for (const b of all('[data-sum]'))
        b.onclick = () => {
          fields.amount.value = b.dataset.sum;
          estimate();
        };
      estimate();
    }
    const current = () =>
      kind === 'event' ? eventById(fields.event.value) : programme.find((p) => p.shift === fields.shift.value);
    const availability = $('.availability');
    const review = $('#enquiry [type=submit]');
    function check() {
      if (!online || (!fields.date && !fields.book)) return;
      const { resource, units, limit } = rules.allocation({
        ...payload(),
        ...(fields.date ? { event: current().id } : {})
      });
      const free = Math.max(0, limit - (busy[resource] ?? 0));
      availability.hidden = false;
      review.disabled = free < units;
      availability.textContent =
        kind === 'hold'
          ? free
            ? free + (free === 1 ? ' copy available.' : ' copies available.')
            : 'All copies are on hold or on loan. Ask the desk about the next return.'
          : !free
            ? 'Full on this date. Choose another day.'
            : free < units
              ? 'Only ' + free + ' left. Choose fewer places or another date.'
              : free + (free === 1 ? ' place left.' : ' places left.');
    }
    async function refresh() {
      try {
        busy = await api({ url: '/api/availability' });
        check();
      } catch {
        availability.hidden = false;
        availability.textContent = 'We’ll check availability when you send your request.';
      }
    }
    if (fields.date) {
      function datesForShift() {
        const event = current(),
          date = fields.date;
        date.replaceChildren();
        for (const d of rules.dates(event)) date.add(new Option(rules.display(d), d));
        const none = !date.options.length;
        if (none) date.add(new Option('Ask the desk for dates', ''));
        for (const [i, el] of all('#when span').entries()) el.hidden = i !== programme.indexOf(event);
        review.disabled = none;
        if (none) {
          availability.hidden = false;
          availability.textContent = 'No upcoming dates. Please contact us.';
        } else check();
      }
      datesForShift();
      fields.date.onchange = check;
      if (fields.places) fields.places.onchange = check;
      if (fields.shift) {
        fields.shift.onchange = datesForShift;
        for (const b of all('[data-role]'))
          b.onclick = () => {
            fields.shift.value = eventById(b.dataset.role).shift;
            datesForShift();
            fields.shift.focus();
          };
      }
    }
    if (online) {
      $('#email').hidden = true;
      send.hidden = false;
      $('[data-method]').textContent =
        'Review before sending to our desk. Save your private link on the next page to check progress.';
      $('#instructions').textContent =
        'Check these details before sending. ' +
        (kind === 'pledge' ? 'No money is taken.' : 'The desk will follow up by email.');
      if ($('#privacy-mode'))
        $('#privacy-mode').textContent =
          'The desk stores direct requests in its private records. Only a reference, the type of request, status, any session date and available actions appear on the private link. Cancelling releases any booking and leaves a record at the desk.';
      if (fields.date || fields.book) refresh();
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      record = rules.validate(payload());
      if (!record) {
        $('#invalid').textContent = 'Please check the name, email, required fields and any chosen date.';
        return;
      }
      $('#invalid').textContent = $('#send-error').textContent = '';
      const text = rules.summary(record);
      $('#review textarea').value = text;
      if (!online)
        $('#email').href =
          'mailto:' +
          (kind === 'pledge' ? library.support : library.email) +
          '?subject=' +
          encodeURIComponent(rules.subjects[kind]) +
          '&body=' +
          encodeURIComponent(text);
      dialog.showModal();
    };
    $('#draft').onclick = () => download(kind, [rules.summary(record)]);
    function openRequest() {
      const url = new URL(form.dataset.receipt, location.href);
      url.hash = 'manage=' + secret;
      location.replace(url);
    }
    if (online)
      send.onclick = async () => {
        if (send.disabled) return;
        send.disabled = true;
        try {
          secret ??= Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) =>
            n.toString(16).padStart(2, '0')
          ).join('');
          await api({ token: secret, method: 'POST', body: record });
          openRequest();
        } catch (error) {
          if (error.existing) return openRequest();
          $('#send-error').textContent = error.message;
          if (error.full) refresh();
          send.disabled = false;
        }
      };
  }
  const token = location.hash.match(/^#manage=([a-f0-9]{64})$/)?.[1];
  if (online && token && $('#receipt')) {
    let current;
    const status = {
      pending: 'Request received',
      confirmed: 'Confirmed',
      ready: 'Ready to collect',
      loan: 'On loan',
      returned: 'Returned',
      cancelled: 'Request cancelled',
      closed: 'Request closed'
    };
    async function update(cancel = false) {
      $('#manage-error').textContent = '';
      for (const b of all('#receipt button')) b.disabled = true;
      try {
        const r = await api({
          token,
          ...(cancel ? { method: 'PATCH', body: { action: 'cancel', version: current.version } } : {})
        });
        current = r;
        $('#receipt').hidden = false;
        $('#missing').hidden = true;
        $('#reference').textContent = rules.subjects[r.kind] + ' / #' + r.id;
        $('#status').textContent = status[r.status];
        $('#booking').textContent = r.date ? rules.display(r.date) : '';
        $('#withdraw').hidden = !r.editable;
        $('#outcome').textContent = {
          pending:
            r.kind === 'pledge'
              ? 'Thank you. We’ll follow up about your offer. No payment has been made.'
              : 'The desk will reply within two opening days. Please wait for confirmation before travelling.',
          ready:
            'Collect your book from the desk at ' + library.address + '. Bring your card or join when you collect.',
          loan: 'Check the return date stamped inside your book and contact the desk for a renewal.',
          returned: 'Thank you for bringing the book back.',
          confirmed:
            'The desk has confirmed your request. Check the details in your email or contact us if your plans change.',
          cancelled: 'Any book or place held for you has been released. You can submit another request.',
          closed: 'The desk has completed this request. Get in touch if you need more help.'
        }[r.status];
      } catch (e) {
        $('#manage-error').textContent = e.message;
      } finally {
        for (const b of all('#receipt button')) b.disabled = false;
      }
    }
    $('#save-link').onclick = () =>
      download('request-' + current.id, [
        library.name + ' / #' + current.id,
        'Private request link',
        location.href,
        library.email,
        library.phone
      ]);
    $('#refresh').onclick = () => update();
    $('#withdraw').onclick = () => $('#cancel-window').showModal();
    $('#cancel').onclick = () => {
      $('#cancel-window').close();
      update(true);
    };
    update();
  }
})();
