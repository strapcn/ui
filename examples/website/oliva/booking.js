// Classic script for local files and CommonJS for the standalone server. All dates use the restaurant's clock.
function olivaService(venue, now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: venue.zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    })
      .formatToParts(now)
      .map((x) => [x.type, x.value])
  );
  const today = parts.year + '-' + parts.month + '-' + parts.day;
  const minute = Number(parts.hour) * 60 + Number(parts.minute);
  const mins = (v) => Number(v.slice(0, 2)) * 60 + Number(v.slice(3));
  const dateAt = (n) => new Date(Date.parse(today) + n * 86400000).toISOString().slice(0, 10);
  const last = dateAt(venue.window);
  const closed = (date) => venue.closedDays.includes(new Date(date).getUTCDay()) || venue.closures.includes(date);
  function choices(date, room, feast) {
    const limit = venue.rooms[room];
    if (
      !limit ||
      !date ||
      !/^\d{4}-\d\d-\d\d$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date
    )
      return { error: 'Choose a valid date.' };
    if (date < today || date > last)
      return { error: 'Choose a date within our ' + venue.window + '-day booking window.' };
    if (closed(date)) return { error: 'We’re closed on this date. Please choose another day.' };
    if (date < dateAt(limit.lead)) return { error: 'Allow at least ' + limit.lead + ' days for the garden room.' };
    const only = room === 'Private' && venue.feasts.find((f) => f.name === feast)?.service;
    const times = venue.services.flatMap((s) =>
      only && s.name !== only ? [] : s.times.filter((t) => date > today || mins(t) >= minute + venue.notice)
    );
    return times.length ? { times } : { error: 'No advance sittings remain today. Please try another date.' };
  }
  function price(guests, feast, drinks) {
    const meal = venue.feasts.find((m) => m.name === feast);
    const drinksPlan = venue.drinks.find((d) => d.name === drinks);
    if (!meal || !drinksPlan) return;
    const each = meal.price + drinksPlan.price;
    return { each, total: each * guests };
  }
  function validate(data) {
    const { guests, room, date, time, feast, drinks } = data;
    if (!Object.hasOwn(venue.rooms, room)) return 'Choose a dining room.';
    const { min, max } = venue.rooms[room];
    if (!Number.isInteger(guests) || guests < min || guests > max)
      return 'Choose between ' + min + ' and ' + max + ' guests.';
    if (room === 'Private' && !price(guests, feast, drinks)) return 'Choose a menu and drinks option.';
    const { times, error } = choices(date, room, feast);
    if (error) return error;
    if (!times.includes(time)) return 'Choose a time during the selected service.';
  }
  function status() {
    const open = !closed(today) && venue.services.find((s) => mins(s.open) <= minute && minute < mins(s.end));
    if (open) return 'Open for ' + open.name.toLowerCase() + ' until ' + open.end;
    for (let n = 0; n <= venue.window; n++) {
      const day = dateAt(n);
      if (closed(day)) continue;
      const service = venue.services.find((s) => n > 0 || mins(s.open) > minute);
      if (service) {
        const when =
          n === 0
            ? 'today'
            : n === 1
              ? 'tomorrow'
              : new Date(day).toLocaleDateString('en-GB', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'short',
                  timeZone: 'UTC'
                });
        return 'Opens ' + when + ' at ' + service.open;
      }
    }
    return 'Contact us for opening times';
  }
  return { today, last, closed, dateAt, choices, validate, price, status };
}
if (typeof module !== 'undefined' && module.exports) module.exports = olivaService;
