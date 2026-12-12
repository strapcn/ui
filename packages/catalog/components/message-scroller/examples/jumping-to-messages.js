const root = document.getElementById('thread-jumping-to-messages');
const host = root.querySelector('[data-bs-message-scroller]');
const scroller = strapcn.MessageScroller.getOrCreateInstance(host);
const output = root.querySelector('output');

root.querySelector('[data-action]').addEventListener('click', () => {
  scroller.scrollToMessage('2');
  output.textContent = 'Viewing message 2';
});
