const root = document.getElementById('thread-opening-saved-threads');
const host = root.querySelector('[data-bs-message-scroller]');
const scroller = strapcn.MessageScroller.getOrCreateInstance(host);
const choice = root.querySelector('select');
const output = root.querySelector('output');

function restoreView() {
  if (choice.value === 'end') scroller.scrollToEnd();
  else if (choice.value === 'start') scroller.restorePosition({ scrollTop: 0 });
  else scroller.restorePosition({ messageId: '3', offset: 0, scrollTop: 0 });
  output.textContent = 'Opened at ' + choice.selectedOptions[0].textContent.toLowerCase();
}
choice.addEventListener('change', restoreView);
root.querySelector('[data-action]').addEventListener('click', restoreView);
restoreView();
