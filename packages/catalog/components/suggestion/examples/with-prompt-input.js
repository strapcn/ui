const prompt = document.querySelector('#suggestion-prompt');
for (const suggestion of prompt.form.querySelectorAll('.strapcn-suggestion')) {
  suggestion.addEventListener('click', () => {
    prompt.value = suggestion.textContent.trim();
    prompt.dispatchEvent(new Event('input', { bubbles: true }));
    prompt.focus();
  });
}
