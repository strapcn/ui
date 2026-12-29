const root = document.getElementById('thread-anchoring-turns');
const host = root.querySelector('[data-bs-message-scroller]');
const scroller = strapcn.MessageScroller.getOrCreateInstance(host);
const choice = root.querySelector('select');
const output = root.querySelector('output');

const content = host.querySelector('[data-message-scroller-content]');
let count = 0;
root.querySelector('[data-action]').addEventListener('click', () => {
  const row = document.createElement('div');
  row.className = 'chat-message';
  row.dataset.messageId = 'update-' + ++count;
  row.textContent = 'Review request ' + count;
  content.append(row);
  row.dataset.align = 'end';
  const reply = document.createElement('div');
  reply.className = 'chat-message';
  reply.dataset.messageId = 'reply-' + count;
  reply.textContent = 'Reply ' + count + ' · The review is ready.';
  content.append(reply);
  scroller.anchorTurn(choice.value === 'assistant' ? reply : row);
  output.textContent = 'Turn ' + count;
});
