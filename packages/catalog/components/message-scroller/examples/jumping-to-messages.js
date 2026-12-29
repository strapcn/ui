const root = document.getElementById('thread-jumping-to-messages');
const host = root.querySelector('[data-bs-message-scroller]');
const scroller = strapcn.MessageScroller.getOrCreateInstance(host);
const choice = root.querySelector('select');
const output = root.querySelector('output');

root.querySelector('[data-action]').addEventListener('click', () => {
  scroller.scrollToMessage(choice.value);
  output.textContent = 'Viewing message ' + choice.value;
});
