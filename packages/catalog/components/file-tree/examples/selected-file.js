const files = document.querySelectorAll('#selected-file-tree button');
for (const file of files) {
  file.addEventListener('click', () => {
    for (const item of files) {
      if (item === file) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
      item.classList.toggle('bg-1', item === file);
      item.classList.toggle('rounded-3', item === file);
    }
  });
}
