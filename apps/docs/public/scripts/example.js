// Only catalog examples load this script. Keep their markup and event handlers intact.
if (window.self !== window.top) {
  const keepPreview = (event) => {
    const link = event.target.closest('a[href], area[href]');
    if (!link) return;

    // Allow in-page controls such as Scrollspy and local file exports.
    const plainClick = event.type === 'click' && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
    if (plainClick && !link.target) {
      const href = link.getAttribute('href');
      if (href.startsWith('#') && document.getElementById(href.slice(1))) return;
      if (link.hasAttribute('download') && /^(blob|data):/.test(href)) return;
    }
    event.preventDefault();
  };
  window.addEventListener('click', keepPreview, true);
  window.addEventListener('auxclick', keepPreview, true);
  window.addEventListener('submit', (event) => {
    const method = event.submitter?.getAttribute('formmethod') ?? event.target.method;
    if (method !== 'dialog') event.preventDefault();
  });
}
