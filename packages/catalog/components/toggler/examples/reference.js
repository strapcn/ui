const action = document.querySelector('#compact-action');
action.addEventListener('toggled.bs.toggler', () => {
  action.setAttribute('aria-pressed', String(action.hasAttribute('data-density')));
});
