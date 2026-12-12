// Shared by the browser, the optional booking server and the operator tools.
function hearthAppointments({ office, homes }) {
  const localDay = new Intl.DateTimeFormat('sv-SE', {
    timeZone: office.zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  const today = (ms) => localDay.format(ms);
  function bounds(now = Date.now()) {
    const start = Date.parse(today(now) + 'T12:00:00Z');
    const day = (n) => new Date(start + 86400000 * n).toISOString().slice(0, 10);
    return { min: day(1), max: day(office.days) };
  }
  function validDate(date, now) {
    if (typeof date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(date)) return false;
    const { min, max } = bounds(now);
    const d = new Date(date + 'T12:00Z');
    return (
      date >= min &&
      date <= max &&
      Number.isFinite(+d) &&
      d.toISOString().slice(0, 10) === date &&
      !office.closed.includes(d.getUTCDay())
    );
  }
  const validSlot = (date, time, now) => validDate(date, now) && office.times.some(([, t]) => t === time);
  const { choices } = office;
  const subjects = { viewing: 'Viewing request', valuation: 'Valuation request', contact: 'Property enquiry' };
  function validate(input, now = Date.now()) {
    if (!input || typeof input.kind !== 'string' || !Object.hasOwn(subjects, input.kind)) return null;
    const { kind } = input;
    const text = (key) => (typeof input[key] === 'string' ? input[key].trim() : '');
    const clean = (value, max) => value.length <= max && !/[\u0000-\u001f\u007f]/.test(value);
    const name = text('name'),
      email = text('email'),
      phone = text('phone'),
      message = text('message');
    if (
      !name ||
      !clean(name, 80) ||
      !clean(email, 160) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      (phone && !/^(?=(?:\D*\d){7})[+\d(). -]{7,28}$/.test(phone)) ||
      message.length > 800 ||
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(message)
    )
      return null;
    const record = { kind, name, email, phone, message };
    if (kind === 'valuation') {
      const address = text('address');
      if (
        !address ||
        !clean(address, 150) ||
        !choices.type.includes(input.type) ||
        !choices.timeline.includes(input.timeline)
      )
        return null;
      Object.assign(record, { address, type: input.type, timeline: input.timeline });
    } else {
      const property = text('property');
      if ((property || kind === 'viewing') && !homes.some((h) => h.address === property)) return null;
      record.property = property;
    }
    if (kind === 'contact') return message ? record : null;
    if (kind === 'viewing') {
      if (!choices.format.includes(input.format)) return null;
      record.format = input.format;
    }
    if (!validSlot(input.date, input.time, now)) return null;
    return { ...record, date: input.date, time: input.time };
  }
  function summary(r) {
    const labels = {
      property: 'Property',
      format: 'Visit',
      address: 'Home address',
      type: 'Home type',
      timeline: 'Selling timeline',
      date: 'Preferred day',
      time: 'Time (Pacific)',
      name: 'Name',
      email: 'Email',
      phone: 'Phone',
      message: 'Notes'
    };
    return [
      office.name + ' / ' + subjects[r.kind],
      '',
      ...Object.entries(labels)
        .filter(([key]) => r[key])
        .map(([key, label]) => label + ' — ' + r[key])
    ].join('\n');
  }
  return { today, bounds, validDate, validSlot, choices, subjects, validate, summary };
}
if (typeof module !== 'undefined' && module.exports) module.exports = hearthAppointments;
