const button = document.getElementById('spinner-cancel');
const header = button.previousElementSibling;
const icon = header.querySelector('.strapcn-empty-icon');
const title = header.querySelector('h2');
const description = header.querySelector('p');
button.hidden = false;
button.addEventListener('click', () => {
  const cancelled = !icon.hidden;
  icon.hidden = cancelled;
  title.textContent = cancelled ? 'Loading cancelled' : 'Loading your projects';
  description.textContent = cancelled ? 'Try again when you are ready.' : 'Your projects will appear here.';
  button.textContent = cancelled ? 'Retry' : 'Cancel';
});
