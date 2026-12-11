const wrapper = document.querySelector('#range-temperature');
const output = document.querySelector('#range-temperature-value');
const range = StrapCN.Range.getOrCreateInstance(wrapper);
const sync = () => {
  output.textContent = range.getValues().join(', ');
};
wrapper.addEventListener('changed.bs.range', sync);
sync();
