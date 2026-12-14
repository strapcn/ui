const host = document.getElementById('calendar-weeks');

function labelWeeks() {
  for (const row of host.querySelectorAll('[data-vc-dates="row"]')) {
    const first = row.querySelector('[data-vc-date]');
    if (!first) continue;
    // The week containing January 1 ends on the year's first Saturday.
    const saturday = new Date(first.dataset.vcDate + 'T00:00:00Z');
    saturday.setUTCDate(saturday.getUTCDate() + 6);
    const yearStart = Date.UTC(saturday.getUTCFullYear(), 0, 1);
    const week = String(1 + Math.floor((saturday - yearStart) / 604800000)).padStart(2, '0');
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
