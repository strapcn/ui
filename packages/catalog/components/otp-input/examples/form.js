(() => {
  const form = document.getElementById('form-otp-input');
  // Validate locally. Install the handler before allowing a code to be submitted.
  form.addEventListener('submit', (event) => {
    event.preventDefault();
  });
  form.querySelector('[type="submit"]').disabled = false;
})();
