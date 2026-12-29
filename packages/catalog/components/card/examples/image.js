const trigger = document.querySelector('#event-card button');
const description = document.getElementById('event-details');
trigger.addEventListener('click', () => {
  description.hidden = !description.hidden;
  trigger.setAttribute('aria-expanded', String(!description.hidden));
  trigger.textContent = description.hidden ? 'View event' : 'Hide details';
});
