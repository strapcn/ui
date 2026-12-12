// Keep sample messages and Studio input in this page. Only an explicit walkthrough
// submission can call the optional inbox service.
(() => {
  const one = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const click = (selector, fn) => one(selector)?.addEventListener('click', fn);
  const show = (selector, value) => {
    one(selector).textContent = value;
  };
  const params = new URLSearchParams(location.search);
  const read = (id) => JSON.parse(one(id).textContent);
  const routes = one('#routes') ? read('#routes') : [];
  const json = (value) => JSON.stringify(value, null, 2);
  const node = (tag, label, style) => {
    const el = document.createElement(tag);
    if (label !== undefined) el.textContent = label;
    if (style) el.className = style;
    return el;
  };
  function choices(selector, choose) {
    const items = all(selector);
    for (const button of items)
      button.addEventListener('click', () => {
        for (const b of items) b.setAttribute('aria-pressed', String(b === button));
        choose(button);
      });
  }
  function save(name, value, type = 'application/json') {
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([value], { type: type + ';charset=utf-8' }));
    a.download = name;
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  async function copy(button, value) {
    if (button.dataset.busy) return;
    button.dataset.busy = 'true';
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      const temp = node('textarea');
      temp.value = value;
      temp.style.cssText = 'position:fixed;inset:0 auto auto 0;opacity:0';
      (button.closest('dialog') || document.body).append(temp);
      temp.select();
      try {
        ok = document.execCommand('copy');
      } catch {}
      temp.remove();
      button.focus();
    }
    const original = button.innerHTML;
    button.textContent = ok ? 'Copied' : 'Select text to copy';
    setTimeout(() => {
      delete button.dataset.busy;
      button.innerHTML = original;
    }, 2000);
  }
  for (const button of all('[data-copy]'))
    button.addEventListener('click', () => copy(button, button.closest('.snippet').querySelector('code').textContent));
  const library = one('[data-library]');
  if (library) {
    const cards = all('[data-topic]'),
      search = one('#search');
    let topic = '';
    function filter() {
      const needle = search.value.trim().toLowerCase();
      let total = 0;
      for (const card of cards) {
        card.hidden = !!(topic && card.dataset.topic !== topic) || !card.textContent.toLowerCase().includes(needle);
        if (!card.hidden) total++;
      }
      const name = library.dataset.library;
      show(
        '#results',
        total ? total + ' ' + name + (total === 1 ? '' : 's') : 'No matching ' + name + 's. Try a different search.'
      );
      one('#reset-search').hidden = !needle && !topic;
      if (one('.feature-guide')) one('.feature-guide').hidden = !!(needle || topic);
    }
    choices('[data-category]', (b) => {
      topic = b.dataset.category;
      filter();
    });
    search.addEventListener('input', filter);
    click('#reset-search', () => {
      search.value = '';
      one('[data-category=""]').click();
      search.focus();
    });
    filter();
  }

  // This pure function also ships in every downloaded mapper. Keep it independent of the DOM.
  function transform(rule, event) {
    const reject = (message) => ({ state: 'Invalid', message });
    if (!event || typeof event !== 'object' || Array.isArray(event))
      return reject('Use one JSON object for this event.');
    if (typeof event.id !== 'string' || !event.id.trim() || event.id.length > 128)
      return reject('Use a non-empty event ID of up to 128 characters.');
    if (event.type !== rule.type) return reject('This route expects ' + rule.type + '.');
    if (!event.data || typeof event.data !== 'object' || Array.isArray(event.data))
      return reject('Provide a data object with the required fields.');
    const output = {};
    for (const [key, out, example] of rule.fields) {
      const value = event.data[key];
      if (typeof example === 'string') {
        if (typeof value !== 'string' || !value.trim())
          return reject('Provide a non-empty string for data.' + key + '.');
      } else {
        const min = key === 'available' ? 0 : 1;
        if (!Number.isSafeInteger(value) || value < min)
          return reject('Use a whole number of at least ' + min + ' for data.' + key + '.');
      }
      output[out] = value;
    }
    if (rule.match && event.data[rule.match[0]] !== rule.match[1]) {
      return {
        state: 'Filtered',
        message: 'The route needs ' + rule.match[0] + ' equal to ' + rule.match[1] + '. No delivery attempted.'
      };
    }
    return {
      state: 'Mapped',
      message: 'Ready for ' + rule.to + '.',
      payload: { id: event.id, type: event.type, data: output }
    };
  }

  const monitor = one('#monitor');
  if (monitor) {
    const samples = [0, 1, 2, 3].map((i) => ({
      route: routes[i],
      event: routes[i].sample,
      attempts: [{ status: i === 2 ? 503 : 200, ms: [79, 118, 175, 96][i] }]
    }));
    let active = 'Deliveries',
      selected;
    const last = (entry) => entry.attempts.at(-1);
    const list = one('#events');
    const steps = [
      [
        'Received',
        'The shop creates an order.',
        routes[0].sample,
        'The event ID identifies this change. The order reference follows the purchase through the other systems.'
      ],
      [
        'Filtered',
        'The payment is pending.',
        routes[1].alt,
        'The update is valid. The payment filter keeps it out of the dispatch queue until the provider reports settlement.'
      ],
      [
        'Mapped',
        'Dispatch gets a paid order.',
        transform(routes[1], routes[1].sample).payload,
        'Only the order reference, payment ID and settlement state are mapped to the dispatch record.'
      ]
    ];
    function trace(i) {
      const [state, heading, payload, message] = steps[i];
      show('#trace-state', state);
      show('#trace-heading', heading);
      show('#trace', json(payload));
      show('#trace-note', message);
    }
    choices('[data-step]', (button) => trace(Number(button.dataset.step)));
    trace(0);
    function detail() {
      const latest = last(selected);
      show('#event-title', selected.event.type);
      show('#event-dest', selected.route.from + ' → ' + selected.route.to);
      one('#history').replaceChildren(
        ...selected.attempts.map((attempt, i) =>
          node(
            'li',
            'Attempt ' +
              (i + 1) +
              ' · ' +
              (attempt.status === 200 ? '200 OK' : '503 Unavailable') +
              ' · ' +
              attempt.ms +
              ' ms'
          )
        )
      );
      show('#event-json', json(selected.event));
      one('#retry').hidden = latest.status === 200;
      show(
        '#replay-result',
        latest.status === 200
          ? 'Accepted by the local receiver.'
          : 'The local receiver is ready again. Replay to retry this message.'
      );
    }
    // A rolling window shows recent attempts against example response times.
    const timings = [
      42, 58, 48, 63, 75, 52, 46, 83, 118, 99, 137, 92, 69, 77, 54, 62, 96, 82, 132, 144, 171, 131, 105, 98, 74, 55, 63,
      47, 83, 65, 111, 119, 90, 106, 78, 52
    ].map((ms) => ({ ms }));
    for (const sample of [...samples].reverse()) timings.push(last(sample));
    function render() {
      const recent = samples.slice(0, 8);
      show('#panel-name', active === 'Deliveries' ? 'Event deliveries' : active);
      show('#count', samples.length + ' events');
      const chart = one('#chart');
      chart.replaceChildren();
      for (const attempt of timings.slice(-40)) {
        const column = node('i');
        column.title = attempt.ms + ' ms' + (attempt.status ? ' · ' + attempt.status : '');
        column.classList.toggle('failed', attempt.status === 503);
        column.style.height = attempt.ms / 2 + '%';
        chart.append(column);
      }
      list.replaceChildren();
      if (active === 'Overview') {
        const failed = samples.filter((s) => last(s).status !== 200).length;
        for (const [label, value] of [
          ['Delivered', samples.length - failed],
          ['Needs a replay', failed],
          ['All attempts', samples.reduce((n, s) => n + s.attempts.length, 0)]
        ]) {
          const row = node('div', undefined, 'between');
          row.append(node('b', label), node('code', value));
          list.append(row);
        }
      } else if (active === 'Destinations') {
        for (const r of routes) {
          const group = samples.filter((entry) => entry.route === r);
          if (!group.length) continue;
          const count = group.filter((entry) => last(entry).status === 200).length;
          const row = node('div', undefined, 'between');
          row.append(node('b', r.to), node('span', count + ' of ' + group.length + ' accepted'));
          list.append(row);
        }
      } else {
        for (const entry of active === 'Logs' ? samples : recent) {
          const attempt = last(entry);
          const button = node('button', undefined, 'log-item');
          button.type = 'button';
          button.append(
            node('span', attempt.status === 200 ? '200 OK' : '503 Retry', attempt.status === 200 ? 'good' : 'warn'),
            node('code', active === 'Logs' ? entry.event.id : entry.event.type),
            node(
              'small',
              active === 'Logs'
                ? entry.attempts.length + (entry.attempts.length === 1 ? ' try' : ' tries')
                : attempt.ms + ' ms'
            )
          );
          button.addEventListener('click', () => {
            selected = entry;
            detail();
            one('#inspector').showModal();
          });
          list.append(button);
        }
      }
      show(
        '#feedback',
        active === 'Overview'
          ? 'Summary of the current session.'
          : active === 'Destinations'
            ? 'Successful events by destination.'
            : active === 'Logs'
              ? 'All events in this session.'
              : recent.length < samples.length
                ? 'Showing the latest eight. Open Logs for all events.'
                : 'Select a delivery to inspect its attempts.'
      );
    }
    choices('[data-panel]', (button) => {
      active = button.dataset.panel;
      render();
    });
    click('#retry', () => {
      if (last(selected).status === 200) return;
      selected.attempts.push({ status: 200, ms: 81 });
      timings.push(last(selected));
      detail();
      render();
      one('#inspector [data-close]').focus();
      show('#replay-result', 'Delivered on attempt 2. The event ID is unchanged.');
    });
    click('#send', () => {
      const n = samples.length + 1;
      const route = routes[(n - 1) % routes.length];
      const status = n % 4 === 3 ? 503 : 200;
      samples.unshift({
        route,
        event: { ...route.sample, id: 'evt_test_' + n },
        attempts: [{ status, ms: 55 + ((n * 37) % 125) }]
      });
      timings.push(last(samples[0]));
      one('[data-panel=Deliveries]').click();
      list.scrollTop = 0;
      show(
        '#feedback',
        'Test ' +
          n +
          ' · ' +
          route.to +
          (status === 200 ? ' accepted the event.' : ' is unavailable. Open the row to replay.')
      );
    });
    render();
  }

  const editor = one('#payload');
  if (editor) {
    const recipe = one('#recipe');
    const inspect = one('#mapping');
    let route = routes[0];
    function explain(message, state = 'Ready', payload) {
      show('#reply', message);
      if (recipe) {
        show('#state', state);
        one('#state').dataset.state = state;
        one('#key-map').hidden = !!payload;
      }
      inspect.hidden = !payload;
      show('#mapping code', payload ? json(payload) : '');
    }
    function invalid(message) {
      if (recipe) show('#invalid', message);
      explain(
        message
          ? 'Check the input before continuing. ' + (recipe ? '' : message)
          : recipe && one('#receiver').value === 'down'
            ? 'Run an event to record a failed attempt. Then switch to Ready and replay it from the log.'
            : 'Run the local check to see the result.',
        message ? 'Invalid' : 'Ready'
      );
    }
    function load(value) {
      editor.value = json(value);
      invalid('');
    }
    function parse() {
      try {
        return { event: JSON.parse(editor.value) };
      } catch {
        invalid('Enter valid JSON. Check commas, quotes and braces.');
        return null;
      }
    }
    function select() {
      route = routes.find((r) => r.id === recipe.value) || routes[0];
      load(route.sample);
      one('#key-map').replaceChildren(
        ...route.fields.map(([key, out]) => {
          const row = node('div');
          row.append(node('code', key), node('span', '→'), node('code', out));
          return row;
        })
      );
      show('#rule', route.type + ' → ' + route.to + (route.match ? ' when ' + route.match.join(' = ') : ''));
    }
    editor.addEventListener('input', () => invalid(''));
    click('#reset-json', () => load(route.sample));
    click('#alternate', () => load(route.alt));
    click('#format', () => {
      const input = parse();
      if (input) load(input.event);
    });
    click('#save-json', () => {
      const input = parse();
      if (input) save(route.id + '.json', json(input.event));
    });
    click('#run', () => {
      const input = parse();
      if (!input) return;
      const result = transform(route, input.event);
      const message = result.payload ? route.type + ' · ' + result.message : result.state + ' · ' + result.message;
      explain(message, result.state, result.payload);
    });
    if (recipe) {
      if (params.get('receiver') === 'down') one('#receiver').value = 'down';
      one('#receiver').addEventListener('change', () => {
        if (one('#state').dataset.state === 'Ready') invalid('');
      });
      const compact = matchMedia('(max-width:48rem)');
      const placeRun = () =>
        compact.matches ? one('.editor').after(one('#deliver')) : one('.console-tools').append(one('#deliver'));
      compact.addEventListener('change', placeRun);
      placeRun();
      if (routes.some((r) => r.id === params.get('route'))) recipe.value = params.get('route');
      select();
      recipe.addEventListener('change', select);
      one('#import').addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        if (file.size > 32768) {
          invalid('Choose a JSON file up to 32 KB.');
          return;
        }
        try {
          editor.value = await file.text();
          invalid('');
          parse();
        } catch {
          invalid('The selected file could not be read.');
        }
      });
      click('#mapper', () => {
        const { type, to, match, fields } = route;
        const rule = {
          type,
          to,
          match,
          fields: fields.map(([key, out, value]) => [key, out, typeof value === 'string' ? '' : 0])
        };
        const code = [
          '// Local field transformation. No network or storage access.',
          'const rule = ' + json(rule) + ';',
          transform.toString(),
          'export function mapEvent(event) { return transform(rule, event); }',
          ''
        ].join('\n\n');
        save(route.id + '.mjs', code, 'text/javascript');
      });

      const records = [];
      const receipts = new Set(),
        versions = new Map();
      let filter = 'All';
      function attempt(record) {
        const { input, stream } = record;
        const output = transform(stream, input);
        const key = JSON.stringify([stream.id, input.id]);
        const sku = stream.revision && input.data[stream.revision[0]];
        const revision = stream.revision && input.data[stream.revision[1]];
        let { state, message, payload } = output;
        if (receipts.has(key)) {
          state = 'Duplicate';
          message = 'This event ID already has a successful receipt for this route. No new attempt was made.';
        } else if (stream.revision && versions.has(sku) && revision <= versions.get(sku)) {
          state = 'Stale';
          message = 'Revision ' + versions.get(sku) + ' is already recorded for ' + sku + '. No update was applied.';
        } else if (payload) {
          const accepted = one('#receiver').value === 'ready';
          record.attempts.push({ status: accepted ? 200 : 503, at: new Date().toISOString() });
          if (accepted) {
            receipts.add(key);
            if (stream.revision) versions.set(sku, revision);
            state = 'Delivered';
            message = '200 OK · ' + stream.to + ' accepted ' + input.id + ' on attempt ' + record.attempts.length + '.';
          } else {
            state = 'Failed';
            message = '503 Unavailable · Set the local receiver to Ready, then replay this record below.';
          }
        }
        record.state = state;
        record.message = message;
        record.payload = record.attempts.length ? payload : undefined;
        explain(message, state, record.payload);
      }
      function draw() {
        const list = one('#records');
        list.replaceChildren();
        for (const item of records) {
          const skipped = !['Delivered', 'Failed'].includes(item.state);
          if (filter !== 'All' && filter !== item.state && !(filter === 'Skipped' && skipped)) continue;
          const row = node('details', undefined, 'record');
          const title = node('summary');
          const flag = node('span', item.state, 'flag');
          flag.dataset.state = item.state;
          title.append(
            node('code', item.input.id),
            node('span', item.stream.to),
            flag,
            node('small', item.attempts.length + ' attempt' + (item.attempts.length === 1 ? '' : 's'))
          );
          row.append(title, node('p', item.message));
          if (item.attempts.length)
            row.append(
              node(
                'p',
                item.attempts
                  .map((a, i) => 'Attempt ' + (i + 1) + ' · ' + a.status + ' · ' + new Date(a.at).toLocaleTimeString())
                  .join(' / '),
                'fine'
              )
            );
          row.append(node('pre', json(item.input)));
          const buttons = node('div', undefined, 'cluster');
          const restore = node('button', 'Load original', 'textlink');
          restore.type = 'button';
          restore.addEventListener('click', () => {
            recipe.value = item.stream.id;
            select();
            load(item.input);
            editor.focus();
          });
          buttons.append(restore);
          if (item.state === 'Failed') {
            const retry = node('button', 'Replay event', 'action');
            retry.type = 'button';
            retry.addEventListener('click', () => {
              recipe.value = item.stream.id;
              select();
              load(item.input);
              attempt(item);
              one('[data-status=All]').click();
              const current = list.children[records.indexOf(item)];
              current.open = true;
              current.querySelector('summary').focus();
            });
            buttons.prepend(retry);
          }
          row.append(buttons);
          list.append(row);
        }
        for (const btn of all('#save-history,#clear-history')) btn.disabled = !records.length;
        show(
          '#log-note',
          records.length
            ? list.children.length + ' of ' + records.length + ' records. Open a row to inspect the original message.'
            : 'Each run adds a decision here. A replay adds an attempt to the original record.'
        );
      }
      choices('[data-status]', (button) => {
        filter = button.dataset.status;
        draw();
      });
      click('#deliver', () => {
        const input = parse();
        if (!input) return;
        const result = transform(route, input.event);
        if (result.state === 'Invalid') {
          invalid(result.message);
          return;
        }
        if (records.length >= 100) {
          invalid('This session has 100 records. Save and clear the log before starting another.');
          return;
        }
        show('#invalid', '');
        const record = { stream: route, input: input.event, attempts: [] };
        attempt(record);
        records.unshift(record);
        one('[data-status=All]').click();
        if (record.state === 'Failed') one('#records details').open = true;
      });
      click('#save-history', () =>
        save('delivery-log.json', json(records.map(({ stream, ...rest }) => ({ route: stream.id, ...rest }))))
      );
      click('#clear-history', () => one('#clear-dialog').showModal());
      click('#confirm-clear', () => {
        receipts.clear();
        versions.clear();
        records.length = 0;
        one('#clear-dialog').close();
        one('[data-status=All]').click();
        load(route.sample);
        explain('Session cleared. Run an event to begin again.');
      });
      draw();
    }
  }

  if (one('#plans')) {
    const plans = read('#plans');
    const period = one('#period'),
      volume = one('#volume'),
      targets = one('#targets'),
      days = one('#history-days'),
      quote = one('#quote');
    const url = new URL(quote.href);
    const dollars = (value) => '$' + value.toLocaleString('en-US', { maximumFractionDigits: 2 });
    const billing = () => (period.value === '12' ? 'Yearly' : 'Monthly');
    function estimate() {
      const quantities = [volume, targets, days].map((input) => input.valueAsNumber);
      if (quantities.some((x) => !Number.isSafeInteger(x) || x < 1)) {
        show('#suggestion', 'Check your usage');
        show('#amount', '');
        show('#reason', 'Use positive whole numbers in all three fields.');
        quote.hidden = true;
        return;
      }
      const [events, endpoints, history] = quantities;
      const p = plans.find(
        (plan) =>
          plan.events >= events && (plan.endpoints === null || plan.endpoints >= endpoints) && plan.days >= history
      );
      const annual = period.value === '12';
      show('#suggestion', p ? p.name : 'Custom');
      show(
        '#amount',
        p ? (annual ? dollars(p.price * 10) + ' per year' : dollars(p.price) + ' per month') : 'Request an estimate'
      );
      show(
        '#reason',
        p
          ? 'Includes ' +
              p.events.toLocaleString('en-US') +
              ' events a month, ' +
              (p.endpoints === null
                ? 'unlimited endpoints'
                : p.endpoints + (p.endpoints === 1 ? ' endpoint' : ' endpoints')) +
              ' and ' +
              p.days +
              (p.days === 1 ? ' day' : ' days') +
              ' of history.'
          : 'Your volume, destinations or history exceed the published allowances. Share your requirements with the team.'
      );
      url.searchParams.set('plan', p?.name || 'Custom');
      url.searchParams.set('billing', billing());
      url.searchParams.set('topic', 'Plan estimate');
      url.searchParams.set('events', events);
      url.searchParams.set('endpoints', endpoints);
      url.searchParams.set('days', history);
      quote.href = url.href;
      quote.hidden = false;
    }
    function price() {
      const annual = period.value === '12';
      for (const cost of all('[data-cost]')) {
        const value = Number(cost.dataset.cost);
        cost.textContent = dollars(annual ? (value * 10) / 12 : value);
        const plan = cost.closest('.plan');
        plan.querySelector('.billing').textContent = !value
          ? 'No charge'
          : annual
            ? dollars(value * 10) + ' billed yearly'
            : 'Billed monthly';
        const link = plan.querySelector('a'),
          dest = new URL(link.href);
        dest.searchParams.set('billing', billing());
        link.href = dest.href;
      }
      estimate();
    }
    choices('[data-term]', (b) => {
      period.value = b.dataset.term;
      price();
    });
    period.addEventListener('change', () => one('[data-term="' + period.value + '"]').click());
    for (const input of [volume, targets, days]) input.addEventListener('input', estimate);
    price();
  }
  const note = one('#incident');
  note?.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(note);
    save(
      'incident-note.txt',
      ['Delivery incident', new Date().toISOString(), data.get('event'), data.get('route'), data.get('details')].join(
        '\n\n'
      ),
      'text/plain'
    );
  });
  const form = one('form.request');
  if (form) {
    const controls = form.elements;
    const sizes = ['events', 'endpoints', 'days'].map((key) => Number(params.get(key)));
    if (sizes.every((n) => Number.isSafeInteger(n) && n > 0)) {
      const [events, targets, days] = sizes;
      controls.capacity.value =
        events.toLocaleString('en-US') + ' events per month, ' + targets + ' endpoints, ' + days + ' days of history';
    }
    const dialog = one('.draft'),
      draft = one('.draft textarea');
    const details = controls.details;
    const topic = controls.topic;
    function change() {
      const support = topic.value === 'Support';
      form.dataset.subject = topic.value + ' · ' + controls.plan.value;
      details.placeholder = support
        ? 'What was the last recorded decision? Please omit customer data.'
        : 'Which apps are involved and where does the handoff break down?';
      show('#review-title', support ? 'Review your support request' : 'Review your request');
    }
    change();
    topic.addEventListener('change', change);
    controls.plan.addEventListener('change', change);
    details.addEventListener('input', () =>
      details.setCustomValidity(details.value.trim() ? '' : 'Please add a few details.')
    );
    click('#copy-brief', () => copy(one('#copy-brief'), draft.value));
    click('#download-brief', () => save('request.txt', draft.value, 'text/plain'));
    click('#edit', () => {
      dialog.close();
      details.focus();
    });
    const submit = one('#submit-request');
    if (form.dataset.online === 'true' && location.protocol !== 'file:') {
      submit.hidden = false;
      one('[data-mail]').className = 'textlink';
      let token,
        previous,
        received = false;
      function done() {
        const confirmation = node('div', undefined, 'stack');
        confirmation.append(node('h2', 'Request received'), node('p', one('#request-status').textContent));
        form.replaceChildren(confirmation);
        confirmation.tabIndex = -1;
        confirmation.focus();
      }
      dialog.addEventListener('cancel', (e) => {
        if (submit.disabled) e.preventDefault();
      });
      dialog.addEventListener('close', () => {
        if (received) done();
        else show('#request-status', '');
      });
      click('#submit-request', async () => {
        const close = dialog.querySelector('[data-close]');
        close.disabled = true;
        one('#edit').disabled = true;
        submit.disabled = true;
        show('#request-status', 'Sending request…');
        try {
          const brief = Object.fromEntries(new FormData(form));
          const body = JSON.stringify(brief);
          if (previous !== body) {
            token = crypto.randomUUID();
            previous = body;
          }
          const response = await fetch('/requests', {
            method: 'POST',
            redirect: 'error',
            signal: AbortSignal.timeout(15000),
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...brief, key: token })
          });
          if (response.status === 422) {
            show('#request-status', 'Check your contact details, company and brief.');
            return;
          }
          if (response.status === 429) {
            show('#request-status', 'Please wait a minute before trying again.');
            return;
          }
          if (!response.ok || !(await response.json()).received) throw new Error();
          received = true;
          one('#delivery').hidden = true;
          show('#review-title', 'Request received');
          show(
            '#request-status',
            'We’ll follow up at ' +
              controls.email.value +
              '.' +
              (topic.value === 'Support' ? '' : ' A meeting time has not been confirmed yet.')
          );
        } catch {
          show('#request-status', 'Delivery could not be confirmed. Retry or save the request for email.');
        } finally {
          submit.disabled = false;
          close.disabled = false;
          one('#edit').disabled = false;
          if (received) close.focus();
        }
      });
    }
  }
})();
