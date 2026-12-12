const root = document.getElementById('thread-opening-saved-threads');
const host = root.querySelector('[data-bs-message-scroller]');
const scroller = strapcn.MessageScroller.getOrCreateInstance(host);
const output = root.querySelector('output');

root.querySelector('[data-action]').addEventListener('click', () => {
  scroller.restorePosition({ messageId: '3', offset: 0, scrollTop: 0 });
  output.textContent = 'Returned to message 3';
});
