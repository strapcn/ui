const editor = document.getElementById('chips-route');
const chips = StrapCN.Chips.getOrCreateInstance(editor);
editor.closest('form').addEventListener('formdata', ({ formData }) => {
  if (editor.querySelector('input:disabled')) return;
  for (const tag of chips.getValues()) formData.append(editor.dataset.strapcnName, tag);
});
