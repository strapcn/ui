const root = document.getElementById('thread-following-the-live-edge');
const host = root.querySelector('[data-bs-message-scroller]');
const scroller = StrapCN.MessageScroller.getOrCreateInstance(host);
const output = root.querySelector('output');

const content = host.querySelector('[data-message-scroller-content]');
let count = 0;
root.querySelector('[data-action]').addEventListener('click', () => {
  const row = document.createElement('div');
  row.className = 'chat-message';
  row.dataset.messageId = 'update-' + ++count;
  row.textContent = 'New reply ' + count;
  content.append(row);
  output.textContent = 'Added update ' + count;
});
