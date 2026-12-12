// The calendar and validation rules run in the browser and in the optional Node service.
function commonRoom({ library, programme, books }) {
  const london = new Intl.DateTimeFormat('sv-SE', {
    timeZone: library.zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  const localHour = new Intl.DateTimeFormat('en-GB', { timeZone: library.zone, hour: '2-digit', hourCycle: 'h23' });
  const today = (now = Date.now()) => london.format(now);
  const weekday = (d) => new Date(d + 'T12:00Z').getUTCDay();
  const display = (d) =>
    new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(new Date(d + 'T12:00Z'));
  const addDays = (date, n) => new Date(Date.parse(date + 'T12:00Z') + n * 86400000).toISOString().slice(0, 10);
  const hours = (d) => (library.closed.includes(d) ? null : library.hours[weekday(d)]);
  const nowHour = (now = Date.now()) => Number(localHour.format(now));
  function dates(event, now = Date.now(), dropIn = false) {
    const result = [],
      start = today(now);
    for (let i = dropIn ? 0 : 1; i <= library.horizon; i++) {
      const d = addDays(start, i);
      if (weekday(d) === event.day && hours(d) && (i || nowHour(now) < event.end)) result.push(d);
    }
    return result;
  }
  const subjects = {
    join: 'Library membership',
    hold: 'Book request',
    event: 'Session booking',
    volunteer: 'Volunteer introduction',
    pledge: 'Support pledge',
    donate: 'Book donation',
    contact: 'Library enquiry'
  };
  const { options } = library;
  const labels = {
    title: 'Title',
    session: 'Session',
    shift: 'Shift',
    date: 'Date',
    when: 'Hours',
    where: 'Meeting point',
    places: 'Places',
    availability: 'Availability',
    frequency: 'Frequency',
    amount: 'Amount',
    quantity: 'Number of books',
    topic: 'Topic',
    name: 'Name',
    email: 'Email',
    message: 'Message'
  };
  function validate(raw, now = Date.now()) {
    if (!raw || typeof raw.kind !== 'string' || !Object.hasOwn(subjects, raw.kind)) return null;
    const text = (key) => (typeof raw[key] === 'string' ? raw[key].trim() : '');
    const { kind } = raw,
      name = text('name'),
      email = text('email'),
      message = text('message');
    if (
      !name ||
      name.length > 80 ||
      /[\u0000-\u001f\u007f]/.test(name + email) ||
      email.length > 160 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      message.length > 800 ||
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(message)
    )
      return null;
    const record = { kind, name, email, message };
    if (kind === 'hold') {
      const b = books.find((item) => item.id === raw.book);
      if (!b) return null;
      Object.assign(record, { book: b.id, title: b.title + ' by ' + b.author });
    }
    if (kind === 'event' || kind === 'volunteer') {
      const p = programme.find((item) => (kind === 'volunteer' ? item.shift === raw.shift : item.id === raw.event));
      if (!p || !dates(p, now).includes(raw.date)) return null;
      Object.assign(record, { event: p.id, session: p.tag, when: p.when, where: p.where, date: raw.date });
      if (kind === 'event') {
        if (!/^[1-4]$/.test(text('places')) || Number(raw.places) > p.capacity) return null;
        record.places = raw.places;
      } else record.shift = p.shift;
    }
    const choice = { volunteer: 'availability', pledge: 'frequency', donate: 'quantity', contact: 'topic' }[kind];
    if (choice) {
      if (!options[choice].includes(raw[choice])) return null;
      record[choice] = raw[choice];
    }
    if (kind === 'pledge') {
      const amount = text('amount');
      if (!/^[1-9]\d{0,4}$/.test(amount) || Number(amount) > 10000) return null;
      record.amount = amount;
    }
    if (['contact', 'donate'].includes(kind) && !message) return null;
    return record;
  }
  function summary(r) {
    return [
      library.name + ' / ' + subjects[r.kind],
      '',
      ...Object.entries(labels)
        .filter(([k]) => r[k])
        .map(([k, label]) => label + ' — ' + (k === 'date' ? display(r[k]) : k === 'amount' ? '£' + r[k] : r[k])),
      ...(r.kind === 'pledge' ? ['', 'This is a pledge of interest. No payment has been made.'] : [])
    ].join('\n');
  }
  function allocation(r) {
    if (r.kind === 'hold')
      return { resource: 'book/' + r.book, units: 1, limit: books.find((b) => b.id === r.book)?.copies ?? 0 };
    if (r.date) {
      const event = programme.find((p) => p.id === r.event);
      return {
        resource: r.kind + '/' + r.event + '/' + r.date,
        units: Number(r.places ?? 1),
        limit: (r.kind === 'event' ? event?.capacity : event?.helpers) ?? 0
      };
    }
    return { resource: null, units: 0, limit: 0 };
  }
  return { today, nowHour, hours, display, weekday, addDays, dates, subjects, options, validate, summary, allocation };
}
if (typeof module !== 'undefined' && module.exports) module.exports = commonRoom;
