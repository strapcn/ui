const root = document.getElementById('thread-keeping-context-visible');
const host = root.querySelector('[data-bs-message-scroller]');
let scroller = strapcn.MessageScroller.getOrCreateInstance(host);
const output = root.querySelector('output');

const content = host.querySelector('[data-message-scroller-content]');
let count = 0;
const peek = root.querySelector('input');
peek.addEventListener('input', () => {
  root.querySelector('#peek-value').textContent = peek.value + ' px';
});

root.querySelector('[data-action]').addEventListener('click', () => {
  const row = document.createElement('div');
  row.className = 'chat-message';
  row.dataset.messageId = 'update-' + ++count;
  row.textContent = 'Follow-up ' + count;
  content.append(row);
  scroller.dispose();
  scroller = strapcn.MessageScroller.getOrCreateInstance(host, {
    previousItemPeek: Number(peek.value),
    initial: 'preserve'
  });
  scroller.anchorTurn(row);
  output.textContent = peek.value + ' px of context';
});
