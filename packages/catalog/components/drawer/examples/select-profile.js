document.getElementById('responsive-editor').addEventListener('show.bs.dialog', (event) => {
  const field = event.currentTarget.querySelector('input[autofocus]');
  // Let the browser finish autofocus, without waiting for the opening animation.
  queueMicrotask(() => {
    if (document.activeElement === field) field.select();
  });
});
