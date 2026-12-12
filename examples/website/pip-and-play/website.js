(() => {
  const mode = document.querySelector('#mode');
  const key = 'pip-and-play-mode';
  const designer = window.frameElement?.closest('iframe[data-theme-frame]');
  function setMode(dark) {
    document.documentElement.dataset.bsTheme = dark ? 'dark' : 'light';
    mode.setAttribute('aria-pressed', String(dark));
  }
  if (designer) {
    document.addEventListener('designer-mode', () => setMode(document.documentElement.dataset.bsTheme === 'dark'));
    setMode(false);
    designer.dispatchEvent(new Event('template-ready'));
  } else {
    let dark = matchMedia('(prefers-color-scheme: dark)').matches;
    try {
      const saved = localStorage.getItem(key);
      if (saved) dark = saved === 'dark';
    } catch {}
    setMode(dark);
  }
  mode.addEventListener('click', () => {
    setMode(document.documentElement.dataset.bsTheme !== 'dark');
    if (designer) {
      document.dispatchEvent(new Event('template-mode'));
      return;
    }
    try {
      localStorage.setItem(key, document.documentElement.dataset.bsTheme);
    } catch {}
  });

  const menu = document.querySelector('#menu');
  const navigation = document.querySelector('#navigation');
  menu.addEventListener('click', () => {
    navigation.showModal();
    menu.setAttribute('aria-expanded', 'true');
  });
  navigation.addEventListener('close', () => menu.setAttribute('aria-expanded', 'false'));
  for (const button of document.querySelectorAll('[data-close]')) {
    button.addEventListener('click', () => button.closest('dialog').close());
  }
  for (const group of document.querySelectorAll('.filters')) {
    group.addEventListener('click', (event) => {
      const choice = event.target.closest('button');
      if (!choice) return;
      for (const button of group.querySelectorAll('button'))
        button.setAttribute('aria-pressed', String(choice === button));
      if (choice.dataset.day) {
        for (const day of document.querySelectorAll('[data-schedule]'))
          day.hidden = choice.dataset.day !== day.dataset.schedule;
      } else {
        const age = Number(choice.dataset.age);
        let count = 0;
        for (const item of document.querySelectorAll('[data-ages]')) {
          const [min, max] = item.dataset.ages.split('-').map(Number);
          item.hidden = age !== 0 && (age < min || age > max);
          if (!item.hidden) count++;
        }
        document.querySelector('#matches').textContent = count === 1 ? '1 result shown' : count + ' results shown';
      }
    });
  }
  const form = document.querySelector('#enquiry');
  if (!form) return;
  const { session, date, time, adult, email, total } = form.elements;
  const children = form.elements.namedItem('children');
  const draft = document.querySelector('#draft');
  const query = new URLSearchParams(location.search);
  if ([...session.options].some((option) => option.value === query.get('session')))
    session.value = query.get('session');
  const iso = (day) =>
    [day.getFullYear(), String(day.getMonth() + 1).padStart(2, '0'), String(day.getDate()).padStart(2, '0')].join('-');
  const today = new Date();
  date.min = iso(today);
  let allowed = [];
  function validateDate() {
    const day = new Date(date.value + 'T12:00:00');
    date.setCustomValidity(
      !date.value || allowed.includes(day.getDay()) ? '' : 'Choose one of the days listed for this session.'
    );
  }
  function quote() {
    const rate = Number(session.selectedOptions[0].dataset.price);
    total.value = '£' + rate * (session.value === 'party' ? 1 : Number(children.value));
  }
  function selectSession(preferred) {
    const { days, times } = session.selectedOptions[0].dataset;
    allowed = days.split(',').map(Number);
    const available = allowed.map((day) => new Date(2023, 0, 1 + day).toLocaleDateString('en-GB', { weekday: 'long' }));
    document.querySelector('#availability').textContent =
      allowed.length === 6 ? 'Tuesday to Sunday' : available.join(' or ');
    const next = new Date(today);
    const target = allowed.includes(preferred) ? [preferred] : allowed;
    while (!target.includes(next.getDay())) next.setDate(next.getDate() + 1);
    date.value = iso(next);
    validateDate();
    time.replaceChildren(...times.split(/, | or /).map((value) => new Option(value, value)));
    const limit = session.value === 'party' ? 12 : 8;
    const amount = Math.min(limit, Number(children.value) || 1);
    children.replaceChildren(...Array.from({ length: limit }, (_, index) => new Option(index + 1, index + 1)));
    children.value = amount;
    quote();
  }
  selectSession(query.has('day') ? Number(query.get('day')) : undefined);
  session.addEventListener('change', () => selectSession());
  date.addEventListener('input', validateDate);
  children.addEventListener('change', quote);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const subject = 'Visit enquiry – ' + session.selectedOptions[0].textContent.trim();
    const message = [
      'Hello Pip & Play,',
      '',
      'Could you confirm availability for this visit?',
      subject,
      date.value + ' at ' + time.value,
      'Children: ' + children.value,
      'Estimated total: ' + total.value,
      '',
      adult.value.trim(),
      email.value
    ].join('\n');
    draft.querySelector('textarea').value = message;
    draft.querySelector('[data-mail]').href =
      'mailto:' +
      form.dataset.email +
      '?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(message);
    draft.showModal();
  });
})();
