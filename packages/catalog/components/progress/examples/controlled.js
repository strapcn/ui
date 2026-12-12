const progress = document.querySelector('#controlled-progress');
const range = document.querySelector('#controlled-progress-range');
const status = document.querySelector('#controlled-progress-status');
const bar = progress.querySelector('.progress-bar');
range.addEventListener('input', () => {
  const value = Number(range.value);
  bar.style.width = value + '%';
  progress.setAttribute('aria-valuenow', String(value));
  status.textContent = value + '% complete.';
});
