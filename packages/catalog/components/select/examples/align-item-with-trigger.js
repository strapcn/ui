const wrapper = document.querySelector('#select-align');
const toggle = document.querySelector('#select-align-toggle');
const sync = () => {
  if (toggle.checked) wrapper.removeAttribute('data-strapcn-select-placement');
  else wrapper.setAttribute('data-strapcn-select-placement', 'edge');
};
toggle.addEventListener('change', sync);
sync();
