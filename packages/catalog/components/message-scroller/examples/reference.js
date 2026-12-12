const root = document.querySelector('#chat-demo-scroller');
const content = root.querySelector('[data-message-scroller-content]');
const status = document.querySelector('#chat-demo-status');
const scroller = strapcn.MessageScroller.getOrCreateInstance(root);
let count = 0;
let messageId = 0;
let savedPosition = null;
function makeMessage(text) {
  const row = document.createElement('div');
  row.className = 'chat-message';
  row.dataset.messageId = 'update-' + ++messageId;
  const wrapper = document.createElement('div');
  wrapper.className = 'chat-message-content';
  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble';
  bubble.dataset.variant = 'muted';
  const body = document.createElement('div');
  body.className = 'chat-bubble-content';
  body.textContent = text;
  bubble.append(body);
  wrapper.append(bubble);
  row.append(wrapper);
  return row;
}
document.querySelector('#chat-demo-add').addEventListener('click', () => {
  count += 1;
  content.append(makeMessage('Update ' + count + ': the preview is ready.'));
  status.textContent = 'A new preview message was added.';
});
document.querySelector('#chat-demo-older').addEventListener('click', () => {
  scroller.preservePosition(() => content.prepend(makeMessage('Earlier: the review has started.')));
  status.textContent = 'An earlier preview message was loaded.';
});
document.querySelector('#chat-demo-turn').addEventListener('click', () => {
  count += 1;
  const row = makeMessage('New turn ' + count + ': review the next update.');
  row.dataset.messageId = 'turn-' + count;
  row.dataset.scrollAnchor = 'true';
  content.append(row);
  scroller.anchorTurn(row);
  status.textContent = 'A new preview turn was started.';
});
document.querySelector('#chat-demo-remember').addEventListener('click', () => {
  savedPosition = scroller.getPosition();
  document.querySelector('#chat-demo-restore').disabled = !savedPosition;
  status.textContent = 'The current view was remembered for this preview.';
});
document.querySelector('#chat-demo-restore').addEventListener('click', () => {
  if (scroller.restorePosition(savedPosition)) status.textContent = 'The remembered view was restored.';
});
