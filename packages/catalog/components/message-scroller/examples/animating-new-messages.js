const root = document.getElementById('thread-animating-new-messages');
const host = root.querySelector('[data-bs-message-scroller]');
const scroller = strapcn.MessageScroller.getOrCreateInstance(host);
const output = root.querySelector('output');

const content = host.querySelector('[data-message-scroller-content]');
let count = 0;
root.querySelector('[data-action]').addEventListener('click', () => {
  const row = document.createElement('div');
  row.className = 'chat-message';
  row.dataset.messageId = 'update-' + ++count;
  row.textContent = 'Draft revision ' + count;
  content.append(row);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    row.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
  output.textContent = 'Reply ' + count;
});
