(() => {
  const $ = (q, root = document) => root.querySelector(q);
  const all = (q, root = document) => [...root.querySelectorAll(q)];
  const data = $('#fern-info');
  const info = JSON.parse(data.textContent);
  const { district, availability, summary, validate } = fernBrief(info);
  const online = data.dataset.online === 'true';
  const query = new URLSearchParams(location.search);
  function download(name, text) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    link.download = 'fern-' + name + '.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1500);
  }
  const slider = $('.compare input');
  if (slider) {
    function compare() {
      slider.parentElement.style.setProperty('--position', slider.value + '%');
      slider.setAttribute('aria-valuetext', slider.value + '% before, ' + (100 - Number(slider.value)) + '% after');
      for (const b of all('[data-view]')) b.setAttribute('aria-pressed', String(b.dataset.view === slider.value));
      const labels = all('.compare span');
      labels[0].hidden = +slider.value < 20;
      labels[1].hidden = +slider.value > 80;
    }
    slider.addEventListener('input', compare);
    compare();
    for (const b of all('[data-view]'))
      b.onclick = () => {
        slider.value = b.dataset.view;
        compare();
      };
  }
  if ($('[data-plants]'))
    $('[data-plants]').onclick = () => {
      const plants = all('.feature-text aside div').map(
        (el) => $('strong', el).textContent + ' — ' + $('p', el).textContent
      );
      download('planting-list', [$('h1').textContent, '', ...plants].join('\n'));
    };
  for (const group of all('[data-list]')) {
    const save = $('[data-download]', group);
    save.onclick = () =>
      download(
        group.dataset.list,
        [
          $('h1').textContent,
          '',
          ...all('label', group).map((el) => ($('input', el).checked ? '[x] ' : '[ ] ') + el.textContent.trim())
        ].join('\n')
      );
  }
  function picker(parent, activate) {
    const buttons = all(parent + ' [data-pick]');
    for (const b of buttons)
      b.onclick = () => {
        for (const other of buttons) other.setAttribute('aria-pressed', String(b === other));
        activate(b.dataset.pick);
      };
  }
  if ($('#calendar')) {
    picker('#calendar', (season) => {
      for (const el of all('[data-season]')) el.hidden = el.dataset.season !== season;
    });
    const month = new Date().getMonth();
    const now = ['winter', 'spring', 'summer', 'autumn'][Math.floor(((month + 1) % 12) / 3)];
    $('#calendar [data-pick=' + now + ']').click();
  }
  if ($('#priority')) {
    const choose = () => {
      for (const el of all('[data-match]')) el.hidden = el.dataset.match !== $('#priority').value;
    };
    $('#priority').onchange = choose;
    choose();
  }
  if ($('#gardens')) {
    const size = $('#garden-size');
    function show() {
      const light = $('#gardens [aria-pressed=true]').dataset.pick;
      let visible = 0;
      for (const row of all('.story')) {
        row.hidden = !!((light && row.dataset.light !== light) || (size.value && row.dataset.size !== size.value));
        if (!row.hidden) visible++;
      }
      $('#garden-count').textContent = visible + (visible === 1 ? ' garden' : ' gardens');
      $('#empty-gardens').hidden = visible > 0;
    }
    $('#reset-gardens').onclick = () => {
      size.value = '';
      $('#gardens [data-pick]').click();
    };
    size.onchange = show;
    picker('#gardens', show);
    show();
  }
  const checker = $('.area-check');
  if (checker) {
    const field = checker.elements.district,
      out = $('output', checker),
      link = $('[data-enquire]', checker);
    field.oninput = () => {
      out.textContent = '';
      link.hidden = true;
      field.setCustomValidity('');
    };
    checker.onsubmit = (e) => {
      e.preventDefault();
      const code = district(field.value);
      if (!code) {
        field.setCustomValidity('Enter the first part of a UK postcode, for example BS6.');
        field.reportValidity();
        return;
      }
      field.value = code;
      out.textContent = availability(code);
      const target = new URL(link.href);
      target.searchParams.set('area', code);
      link.href = target.href;
      link.hidden = false;
    };
  }
  async function send(token, method, body) {
    const response = await fetch('/api/enquiries', {
      method,
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(15000)
    });
    const result = await response.json();
    if (!response.ok)
      throw Object.assign(new Error(result.error), { status: response.status, existing: result.existing });
    return result;
  }
  const brief = $('#brief');
  if (brief) {
    const { area, service, budget } = brief.elements;
    for (const label of ['service', 'project']) {
      const el = brief.elements[label];
      if ([...el.options].some((o) => o.value === query.get(label))) el.value = query.get(label);
    }
    area.value = district(query.get('area'));
    function update() {
      const code = district(area.value);
      area.setCustomValidity('');
      $('#coverage').textContent = code ? availability(code) : 'We only need the first part of your postcode.';
      const fee = info.fees.find((m) => m.title === service.value);
      $('#fee h3').textContent = fee ? fee.title : 'Let’s choose together';
      $('#fee p').textContent = fee
        ? 'From £' + fee.from.toLocaleString('en-GB') + ' · ' + fee.time
        : 'Tell us where you’re stuck. We’ll suggest a starting point when we reply.';
      const below = fee && fee.from >= [Infinity, 1000, 5001, 15001, Infinity][budget.selectedIndex];
      $('#budget-note').textContent = below
        ? 'Your budget is below our starting price. We can discuss a smaller first stage.'
        : 'We confirm the full cost in writing before work starts.';
    }
    update();
    brief.addEventListener('input', () => {
      $('#brief-error').hidden = true;
      update();
    });
    const dialog = $('#review'),
      open = $('[data-mail]', brief),
      submit = $('#send'),
      recovery = $('#recovery'),
      text = $('textarea', dialog);
    let record, token;
    if (online) {
      $('#method').textContent =
        'Review your details before sending them to the studio. We’ll agree any visit separately.';
      $('#send-note').textContent =
        'Send to the studio for review. Save your private link on the next page to follow the request and manage a visit.';
      open.hidden = true;
      submit.hidden = false;
    }
    brief.onsubmit = (e) => {
      e.preventDefault();
      record = validate(Object.fromEntries(new FormData(brief)));
      if (!record) {
        if (!district(area.value)) {
          area.setCustomValidity('Enter a UK postcode district, for example BS6.');
          area.reportValidity();
        } else {
          $('#brief-error').hidden = false;
          $('#brief-error').textContent = 'Check your name and email address and try again.';
        }
        return;
      }
      area.value = record.area;
      text.value = summary(record);
      if (!online)
        open.href = 'mailto:' + info.studio.email + '?subject=Garden%20enquiry&body=' + encodeURIComponent(text.value);
      $('#send-error').textContent = '';
      dialog.showModal();
    };
    $('#download-brief').onclick = () => download('enquiry', text.value);
    submit.onclick = async () => {
      if (!online || submit.disabled) return;
      submit.disabled = true;
      $('[data-close]', dialog).disabled = true;
      dialog.oncancel = (e) => e.preventDefault();
      $('#send-error').textContent = 'Sending your enquiry…';
      try {
        token ??= Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) => n.toString(16).padStart(2, '0')).join(
          ''
        );
        const target = new URL(recovery.href);
        target.hash = 'manage=' + token;
        recovery.href = target.href;
        await send(token, 'POST', record);
        location.replace(recovery.href);
      } catch (error) {
        recovery.hidden = !!error.status && !error.existing;
        $('#send-error').textContent = error.status
          ? error.message
          : 'We couldn’t check the result. Follow the link to check your request or retry here.';
        submit.disabled = false;
        $('[data-close]', dialog).disabled = false;
        dialog.oncancel = null;
      }
    };
  }
  const key = location.hash.match(/^#manage=([a-f0-9]{64})$/)?.[1];
  if (online && $('#status-panel') && key) {
    const details = $('#visit-details'),
      message = $('#status'),
      confirm = $('#confirm-action');
    let version, action;
    const describe = {
      received: 'Brief received. Save your private link now. The studio will contact you ' + info.studio.reply + '.',
      proposed: 'The studio has suggested a visit. Confirm the time or ask for another one.',
      confirmed: 'Visit confirmed. Send your address to the studio directly if you haven’t already.',
      withdrawn: 'Your enquiry has been withdrawn. Any visit time has been released.',
      closed: 'The studio has closed this enquiry. Please email us if you have any questions.'
    };
    async function refresh(change) {
      message.textContent = 'Checking enquiry…';
      details.hidden = true;
      try {
        const row = await send(key, change ? 'PATCH' : 'GET', change ? { action: change, version } : undefined);
        version = row.version;
        $('#reference').textContent = 'Enquiry #' + row.id;
        message.textContent = describe[row.status];
        $('#slot').textContent =
          row.date && ['confirmed', 'proposed'].includes(row.status)
            ? new Date(row.date + 'T12:00:00Z').toLocaleDateString('en-GB', {
                dateStyle: 'full',
                timeZone: 'Europe/London'
              }) + (row.slot === 'am' ? ' · 10am' : ' · 2pm')
            : '';
        $('#slot').hidden = !$('#slot').textContent;
        $('#accept').hidden = row.status !== 'proposed';
        $('#withdraw').hidden = !row.editable;
        $('#change').hidden = !row.editable || !row.date;
        details.hidden = false;
      } catch (e) {
        message.textContent = e.status
          ? e.message
          : 'Couldn’t check your request. Refresh to try again or contact the studio.';
      }
    }
    $('#save-link').onclick = () =>
      download('private-link', [$('#reference').textContent, 'Keep this link private.', location.href].join('\n'));
    for (const button of ['accept', 'change', 'withdraw']) {
      $('#' + button).onclick = () => {
        action = button;
        $('#confirm-title').textContent = {
          accept: 'Confirm this visit?',
          change: 'Release this time?',
          withdraw: 'Withdraw your enquiry?'
        }[button];
        $('#confirm-text').textContent = {
          accept: $('#slot').textContent + ' · Bristol time',
          change: 'We’ll release this time and review your request again.',
          withdraw: 'This releases any visit time and ends your request. You can’t undo this.'
        }[button];
        confirm.showModal();
      };
    }
    $('#proceed').onclick = () => {
      confirm.close();
      refresh(action);
    };
    refresh();
  }
})();
