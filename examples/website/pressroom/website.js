// Screen exercises and course discovery.
(() => {
  const one = (selector) => document.querySelector(selector);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const now = Date.now();
  const adjust = one('#adjust');
  if (adjust) {
    const show = () => {
      const { unit, prop } = adjust.dataset;
      one('#sample').style.setProperty(prop, adjust.value + unit);
      one('output[for=adjust]').value = adjust.value + (unit === 'deg' ? '°' : unit);
      adjust.setAttribute('aria-valuetext', adjust.value + (unit === 'deg' ? ' degrees' : ' pixels'));
    };
    adjust.addEventListener('input', show);
    one('#restore')?.addEventListener('click', () => {
      adjust.value = adjust.defaultValue;
      show();
      adjust.focus();
    });
    show();
  }
  one('.quiz')?.addEventListener('change', (event) => {
    const right = event.target.value === 'yes';
    one('#result').textContent = right
      ? 'That’s right. You’re ready for the paper exercise.'
      : 'Try another answer. Move the slider and watch what changes.';
    one('#reason').hidden = !right;
  });
  one('#print')?.addEventListener('click', () => window.print());
  const sheet = one('[data-sheet]');
  if (sheet) {
    const checks = all('.checks input');
    const key = 'pressroom.sheet.' + sheet.dataset.sheet;
    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem(key) || '[]');
    } catch {}
    function mark() {
      const state = checks.map((input) => input.checked);
      one('.checks [role=status]').textContent = state.every(Boolean)
        ? 'Review complete. Keep both drafts for comparison.'
        : '';
      try {
        localStorage.setItem(key, JSON.stringify(state));
      } catch {}
    }
    checks.forEach((input, i) => {
      input.checked = saved?.[i] === true;
      input.addEventListener('change', mark);
    });
    mark();
  }
  function filters(attribute, onChange) {
    const options = all('[' + attribute + ']');
    for (const option of options)
      option.addEventListener('click', () => {
        for (const button of options) button.setAttribute('aria-pressed', String(option === button));
        onChange(option.getAttribute(attribute));
      });
  }
  const search = one('#find');
  if (search) {
    const sheets = all('.sheet');
    let subject = '';
    function filter() {
      const needle = search.value.trim().toLowerCase();
      let count = 0;
      for (const entry of sheets) {
        entry.hidden =
          (subject !== '' && subject !== entry.dataset.topic) || !entry.textContent.toLowerCase().includes(needle);
        if (!entry.hidden) count++;
      }
      one('#matches').textContent = count
        ? count + (count === 1 ? ' exercise' : ' exercises')
        : 'No matching exercises. Try another subject or a shorter search.';
      one('#clear-search').hidden = !needle && !subject;
    }
    filters('data-subject', (value) => {
      subject = value;
      filter();
    });
    search.addEventListener('input', filter);
    one('#clear-search').addEventListener('click', () => {
      search.value = '';
      one('[data-subject=""]').click();
      search.focus();
    });
    filter();
  }
  for (const label of all('[data-next]')) {
    const start = label.dataset.next.split(',').find((date) => Date.parse(date) > now);
    label.textContent = start
      ? 'Starts ' +
        new Date(start).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          timeZone: 'Europe/London'
        })
      : 'Dates to follow';
  }
  const timetable = one('.schedule');
  if (timetable) {
    const more = one('[data-more]');
    let expanded = !more,
      level = '';
    function renderSchedule() {
      let count = 0;
      for (const row of all('[data-start]')) {
        const available = Date.parse(row.dataset.start) > now && (!level || row.dataset.level === level);
        if (available) count++;
        row.hidden = !available || (!expanded && count > 4);
      }
      one('.no-dates').hidden = count !== 0;
      if (more) {
        more.hidden = count <= 4;
        more.setAttribute('aria-expanded', String(expanded));
        more.textContent = expanded ? 'Show fewer dates' : 'Show later dates';
      }
    }
    more?.addEventListener('click', () => {
      expanded = !expanded;
      renderSchedule();
    });
    filters('data-experience', (choice) => {
      level = choice;
      for (const card of all('.course-card')) card.hidden = !!choice && card.dataset.level !== choice;
      const count = all('.course-card:not([hidden])').length;
      one('#course-count').textContent = count === 1 ? '1 class' : count + ' classes';
      renderSchedule();
    });
    renderSchedule();
  }
})();

// Enrolment. The server enables online requests in the delivered HTML.
// The static download can prepare a portable application without a network connection.
(() => {
  const container = document.querySelector('[data-api]');
  if (!container) return;
  const one = (selector) => container.querySelector(selector);
  const groups = JSON.parse(one('#groups').textContent);
  const params = new URLSearchParams(location.search);
  const form = one('#application');
  const api = new URL(container.dataset.api, location.href);
  const online = location.protocol !== 'file:' && container.dataset.online === 'true';
  const error = one('#issue');
  const rawKey = () =>
    [...crypto.getRandomValues(new Uint8Array(32))].map((x) => x.toString(16).padStart(2, '0')).join('');
  const say = (message) => {
    error.textContent = message;
    error.hidden = !message;
  };
  function save(filename, content, type) {
    const anchor = document.createElement('a');
    const url = URL.createObjectURL(new Blob([content], { type }));
    anchor.download = filename;
    anchor.href = url;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function calendar(group) {
    const stamp = (date) =>
      new Date(date)
        .toISOString()
        .replace(/[-:]/g, '')
        .replace(/\.\d+Z$/, 'Z');
    const safe = (text) => text.replace(/([\\,;])/g, '\\$1').replace(/\r?\n/g, '\\n');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pressroom//Class timetable//EN', 'CALSCALE:GREGORIAN'];
    group.dates.forEach((date, i) => {
      lines.push(
        'BEGIN:VEVENT',
        'UID:' + group.id + '-' + i + '@pressroom',
        'DTSTAMP:' + stamp(Date.now()),
        'DTSTART:' + stamp(date),
        'DTEND:' + stamp(Date.parse(date) + 3600000),
        'SUMMARY:Pressroom - ' + safe(group.name) + ' / Week ' + (i + 1),
        'DESCRIPTION:' + safe(group.topics[i]),
        'LOCATION:Online',
        'STATUS:TENTATIVE',
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR', '');
    save(group.id + '.ics', lines.join('\r\n'), 'text/calendar;charset=utf-8');
  }
  function details(data) {
    const group = groups.find((g) => g.id === data.group);
    const rows = [
      ['Course', group?.name || data.group],
      ['Dates', group?.label],
      ['Total fee', group ? '£' + group.fee : ''],
      ['Name', data.name],
      ['Email', data.email],
      ['Project note', data.note]
    ].filter(([, text]) => text);
    const list = one('#details');
    list.replaceChildren();
    for (const [label, text] of rows) {
      const term = document.createElement('dt'),
        value = document.createElement('dd');
      term.textContent = label;
      value.textContent = text;
      list.append(term, value);
    }
    return rows.map(([label, text]) => label + ': ' + text).join('\n');
  }
  async function send(method, key, body) {
    const response = await fetch(api, {
      method,
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Please check your request and try again.');
    return data;
  }
  async function perform(button, action) {
    say('');
    button.disabled = true;
    try {
      await action();
    } catch (e) {
      say(
        e instanceof TypeError || e instanceof SyntaxError || e.name === 'TimeoutError'
          ? 'Unable to reach the school. Check your connection and try again.'
          : e.message
      );
    } finally {
      button.disabled = false;
    }
  }
  if (form) {
    const { course, group } = form.elements;
    const chosen = () => groups.find((item) => item.id === group.value);
    const review = one('#review'),
      confirmation = one('#confirmation');
    const key = rawKey();
    const mobile = matchMedia('(max-width:57rem)');
    const summary = one('#summary');
    function placeSummary() {
      if (mobile.matches && !form.hidden) one('#student').before(summary);
      else one('.duo').append(summary);
    }
    mobile.addEventListener('change', placeSummary);
    placeSummary();
    let pending;
    if ([...course.options].some((o) => o.value === params.get('course'))) course.value = params.get('course');
    function draw() {
      const current = chosen();
      one('#student').disabled = !current;
      one('#summary').hidden = !current;
      one('#group-state').textContent = current
        ? ''
        : 'No upcoming groups. Choose a different course or check back for new dates.';
      if (!current) return;
      one('#course-title').textContent = current.name;
      one('#course-meta').textContent = current.tutor + ' · ' + current.dates.length + ' live sessions';
      one('#fee').textContent = '£' + current.fee;
      one('#zone').textContent = 'Your time · ' + Intl.DateTimeFormat().resolvedOptions().timeZone + ' · 60 min each';
      const format = new Intl.DateTimeFormat(undefined, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit'
      });
      one('#meetings').replaceChildren(
        ...current.dates.map((date, i) => {
          const li = document.createElement('li'),
            time = document.createElement('time');
          time.dateTime = date;
          time.textContent = format.format(new Date(date));
          li.append(time, current.topics[i]);
          return li;
        })
      );
    }
    function populate(preselect) {
      const options = groups.filter((c) => c.name === course.value && Date.parse(c.dates[0]) > Date.now());
      group.replaceChildren(...options.map((c) => new Option(c.option, c.id)));
      if (options.some((c) => c.id === preselect)) group.value = preselect;
      draw();
    }
    course.addEventListener('change', () => populate());
    group.addEventListener('change', draw);
    populate(params.get('group'));
    one('#calendar').addEventListener('click', () => calendar(chosen()));
    if (!online)
      one('#intro').textContent =
        'Choose your group and save a class request to share with the school. Your details stay on this device.';
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!chosen()) return;
      pending = Object.fromEntries(new FormData(form));
      details(pending);
      say('');
      one('#delivery').textContent = online
        ? 'The school will receive these details. Save your private receipt to review, update or withdraw this request.'
        : 'Download a copy to share with the school. Saving a file does not reserve a place.';
      one('#confirm').textContent = online ? 'Submit request' : 'Save request (.txt)';
      form.hidden = true;
      placeSummary();
      review.hidden = false;
      review.querySelector('h2').focus();
    });
    one('#edit').addEventListener('click', () => {
      say('');
      review.hidden = true;
      form.hidden = false;
      placeSummary();
      course.focus();
    });
    one('#confirm').addEventListener('click', (event) =>
      perform(event.currentTarget, async () => {
        const edit = one('#edit');
        edit.disabled = true;
        let result;
        try {
          if (online) {
            result = await send('POST', key, pending);
            if (!result.id) throw new Error('No receipt was returned. Please retry.');
            one('#receipt').hash = key;
            one('#save-link').hidden = false;
            one('#save-link').onclick = () =>
              save(
                'pressroom-receipt-' + result.id + '.txt',
                'Pressroom · Request #' +
                  result.id +
                  '\n\nKeep this link private. Open it to check the status, edit or withdraw your request.\n' +
                  one('#receipt').href +
                  '\n',
                'text/plain;charset=utf-8'
              );
          } else {
            save(
              'pressroom-' + pending.group + '.txt',
              'Pressroom · Class request\n\n' + details(pending) + '\n',
              'text/plain;charset=utf-8'
            );
            one('#receipt').hidden = true;
            const email = one('#send-file');
            if (email) {
              email.hidden = false;
              email.href += '&body=' + encodeURIComponent(details(pending));
            }
          }
        } finally {
          edit.disabled = false;
        }
        review.hidden = true;
        confirmation.hidden = false;
        const title = confirmation.querySelector('h2');
        title.textContent = online ? 'Request received.' : 'Your file is ready.';
        confirmation.querySelector('p').textContent = online
          ? 'Request #' +
            result.id +
            ' is awaiting confirmation. Save the private link below. We’ll contact you at ' +
            result.email +
            '.'
          : one('#send-file')
            ? 'Email your request to the school or share the downloaded file. Nothing has been sent.'
            : 'Share the downloaded file with your school to request a place. Nothing has been sent.';
        title.focus();
      })
    );
    return;
  }
  const key = location.hash.slice(1);
  if (!online || !/^[a-f0-9]{64}$/.test(key)) return;
  let existing;
  const record = one('#record'),
    update = one('#update'),
    dialog = one('#withdraw');
  function display(data) {
    existing = data;
    one('#lookup').textContent =
      'Request #' + data.id + ' · ' + (data.confirmed ? 'Confirmed' : 'Awaiting confirmation');
    details(data);
    for (const field of ['name', 'email', 'note']) update.elements[field].value = data[field];
    update.hidden = true;
    record.hidden = false;
  }
  perform(one('#revise'), async () => display(await send('GET', key)));
  one('#revise').addEventListener('click', () => {
    record.hidden = true;
    update.hidden = false;
    update.elements.name.focus();
  });
  one('#keep').addEventListener('click', () => {
    say('');
    display(existing);
    one('#revise').focus();
  });
  update.addEventListener('submit', (e) => {
    e.preventDefault();
    perform(one('#save'), async () => display(await send('PATCH', key, Object.fromEntries(new FormData(update)))));
  });
  one('#cancel').addEventListener('click', () => dialog.showModal());
  one('#remove').addEventListener('click', () =>
    perform(one('#remove'), async () => {
      dialog.close();
      await send('DELETE', key);
      record.hidden = true;
      one('#details').replaceChildren();
      update.reset();
      history.replaceState(null, '', location.pathname);
      one('#lookup').textContent = 'Request withdrawn. Your details have been removed.';
    })
  );
})();
