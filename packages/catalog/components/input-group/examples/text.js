const bio = document.getElementById('text-bio');
bio.addEventListener('input', () => {
  document.getElementById('bio-limit').textContent = bio.maxLength - bio.value.length + ' left';
});
