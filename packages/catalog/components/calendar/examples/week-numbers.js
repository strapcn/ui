const host = document.getElementById('calendar-weeks');
StrapCN.Datepicker.getOrCreateInstance(host, { inline: true, firstWeekday: 1 });
host.setAttribute('data-strapcn-calendar', '');
StrapCN.CalendarPresentation.getOrCreateInstance(host);

function labelWeeks() {
  for (const row of host.querySelectorAll('[data-vc-dates="row"]')) {
    const first = row.querySelector('[data-vc-date]');
    if (!first) continue;
    // Thursday determines the ISO week year, including at the year boundary.
    const day = new Date(first.dataset.vcDate + 'T00:00:00Z');
    day.setUTCDate(day.getUTCDate() + 3 - ((day.getUTCDay() + 6) % 7));
    const yearStart = Date.UTC(day.getUTCFullYear(), 0, 1);
    const week = 1 + Math.floor((day.getTime() - yearStart) / 604800000);
    row.dataset.weekNumber = week;
    row.setAttribute('aria-label', 'Week ' + week);
  }
}
labelWeeks();
new MutationObserver(labelWeeks).observe(host, {
  childList: true,
  subtree: true,
  attributeFilter: ['data-vc-date']
});
