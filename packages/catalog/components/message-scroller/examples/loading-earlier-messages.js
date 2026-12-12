const root = document.getElementById('thread-loading-earlier-messages');
const host = root.querySelector('[data-bs-message-scroller]');
const scroller = strapcn.MessageScroller.getOrCreateInstance(host);
const output = root.querySelector('output');

const content = host.querySelector('[data-message-scroller-content]');
let count = 0;
root.querySelector('[data-action]').addEventListener('click', () => {
  const row = document.createElement('div');
  row.className = 'chat-message';
  row.dataset.messageId = 'update-' + ++count;
  row.textContent = 'Earlier message ' + count;
  scroller.preservePosition(() => content.prepend(row));
  output.textContent = count + ' earlier messages loaded';
});
