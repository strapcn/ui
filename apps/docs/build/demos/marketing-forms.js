document.querySelectorAll('[data-marketing-demo-form]').forEach((form) => {
  if (form.dataset.marketingDemoBound) return;
  form.dataset.marketingDemoBound = 'true';
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const status = form.nextElementSibling;
    if (!status || !status.hasAttribute('data-marketing-demo-status')) return;
    status.hidden = false;
    if (form.dataset.marketingDemoForm === 'search') {
      const query = form.querySelector('input[type="search"]').value.trim().toLowerCase();
      const navigation = form.closest('nav');
      const matches = [...navigation.querySelectorAll('a.nav-link, a.menu-item')]
        .map((link) => link.textContent.trim())
        .filter((label) => label && label.toLowerCase().includes(query));
      const unique = [...new Set(matches)].slice(0, 5);
      status.textContent = unique.length
        ? 'Matching navigation: ' + unique.join(', ') + '.'
        : 'No navigation items match in this example.';
    } else {
      status.textContent =
        form.dataset.marketingDemoForm === 'contact'
          ? 'Demo only: your message was not sent.'
          : 'Demo only: no subscription was created.';
    }
  });
});
