const card = document.getElementById('report-card');
const status = card.querySelector('[role=status]');
card.querySelectorAll('button').forEach((button, index) =>
  button.addEventListener('click', () => {
    status.hidden = false;
    status.textContent =
      index === 0
        ? 'Preview of scheduled reports. No delivery was scheduled.'
        : 'The PDF includes totals and changes since the previous week.';
  })
);
