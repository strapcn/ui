for (const button of document.querySelectorAll('[data-remove-chip]')) {
  button.addEventListener('click', () => button.closest('.chip')?.remove(), { once: true });
}
