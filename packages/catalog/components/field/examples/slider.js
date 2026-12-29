const track = document.getElementById('price-range');
const [low, high] = track.querySelectorAll('input');
const output = document.getElementById('price-limit');
const sync = () => {
  output.value = '$' + low.value + ' and $' + high.value;
};
strapcn.Range.getOrCreateInstance(track);
track.addEventListener('changed.bs.range', sync);
document.addEventListener(
  'reset',
  (event) => {
    if (event.target === low.form)
      setTimeout(() => {
        if (!event.defaultPrevented) sync();
      }, 0);
  },
  { capture: true }
);
