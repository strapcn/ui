const root = document.getElementById('thread-tracking-the-readers-position');
const host = root.querySelector('[data-bs-message-scroller]');
const scroller = strapcn.MessageScroller.getOrCreateInstance(host);
const output = root.querySelector('output');
let saved;
const restore = root.querySelector('[data-restore]');
restore.addEventListener('click', () => {
  scroller.restorePosition(saved);
  output.textContent = 'View restored';
});

root.querySelector('[data-action]').addEventListener('click', () => {
  saved = scroller.getPosition();
  restore.disabled = !saved;
  output.textContent = 'View saved';
});
