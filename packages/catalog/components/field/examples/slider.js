const range = document.getElementById('price-ceiling');
const output = document.querySelector('output[for="price-ceiling"]');
range.addEventListener('input', () => {
  output.value = '$' + range.value;
});
