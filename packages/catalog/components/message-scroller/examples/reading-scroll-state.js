const root = document.getElementById('thread-reading-scroll-state');
const host = root.querySelector('[data-bs-message-scroller]');
const scroller = StrapCN.MessageScroller.getOrCreateInstance(host);
const output = root.querySelector('output');
host.addEventListener('update.bs.message-scroller', (event) => {
  output.textContent = event.following ? 'Following' : event.atEnd ? 'At end' : 'Reading history';
});

root.querySelector('[data-action]').addEventListener('click', () => {
  output.textContent = 'First visible message: ' + scroller.getPosition().messageId;
});
