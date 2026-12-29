const tree = document.getElementById('project-files');
for (const file of tree.querySelectorAll('button')) {
  file.addEventListener('click', () => {
    tree.querySelector('[aria-current]')?.removeAttribute('aria-current');
    file.setAttribute('aria-current', 'true');
    const path = [file.textContent.trim()];
    for (let dir = file.closest('details'); dir; dir = dir.parentElement.closest('details'))
      path.unshift(dir.querySelector('summary').textContent.trim());
    tree.querySelector('output').textContent = path.join('/');
  });
}
