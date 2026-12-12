for (const row of document.querySelectorAll('[data-scrolling-suggestions]')) {
  row.addEventListener('focusin', (event) => {
    if (event.target.matches('button:focus-visible')) {
      event.target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  });
}
