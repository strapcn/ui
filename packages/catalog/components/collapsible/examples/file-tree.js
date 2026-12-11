(() => {
  const panel = document.getElementById('tree-files');
  if (!panel) return;

  // Both views share the tree so changing tabs preserves the open folders.
  const tree = panel.closest('.collapsible-tree');
  tree.addEventListener('shown.bs.tab', (event) => {
    panel.setAttribute('aria-labelledby', event.target.id);
  });

  panel.addEventListener('click', (event) => {
    const file = event.target.closest('button[aria-pressed]');
    if (!file) return;
    const selected = panel.querySelector('[aria-pressed="true"]');
    selected?.setAttribute('aria-pressed', 'false');
    file.setAttribute('aria-pressed', String(file !== selected));
  });
})();
