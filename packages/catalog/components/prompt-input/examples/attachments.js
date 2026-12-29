const files = document.getElementById('prompt-files');
const message = document.getElementById('prompt-attachment');
const list = document.getElementById('prompt-file-list');
const status = document.getElementById('prompt-files-help');

function renderFiles() {
  message.required = files.files.length === 0;
  list.replaceChildren();
  list.hidden = !files.files.length;
  list.classList.toggle('d-flex', !list.hidden);
  const tooLarge = Array.from(files.files).some((file) => file.size > 5_000_000);
  const error = 'Remove files larger than 5 MB before sending.';
  files.setCustomValidity(tooLarge ? error : '');
  status.textContent = tooLarge ? error : 'Up to 5 MB per file.';
  for (const [index, file] of Array.from(files.files).entries()) {
    const chip = document.createElement('span');
    chip.className = 'chat-attachment';
    chip.dataset.size = 'xs';
    const title = document.createElement('span');
    title.className = 'chat-attachment-title';
    title.textContent = file.name;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'chat-attachment-action';
    remove.textContent = '×';
    remove.setAttribute('aria-label', 'Remove ' + file.name);
    remove.addEventListener('click', () => {
      const keep = new DataTransfer();
      Array.from(files.files).forEach((item, i) => {
        if (i !== index) keep.items.add(item);
      });
      files.files = keep.files;
      renderFiles();
      const buttons = list.querySelectorAll('button');
      (buttons[index] ?? buttons[index - 1] ?? files).focus();
    });
    chip.append(title, remove);
    list.append(chip);
  }
}

files.addEventListener('change', renderFiles);
files.form.addEventListener('reset', () => setTimeout(renderFiles, 0));
renderFiles();
