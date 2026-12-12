import { bindBlocks } from '../mount.js';
export default function init(root = document) {
  bindBlocks(root, '[data-signup-preview-form]', (form) => {
    const password = form.querySelector('[autocomplete="new-password"]');
    const confirmation = form.querySelector('[name="password_confirmation"]');
    if (!password || !confirmation) return;
    const validate = () =>
      confirmation.setCustomValidity(
        confirmation.value && password.value !== confirmation.value ? 'Passwords do not match.' : ''
      );
    form.addEventListener('input', validate);
    validate();
  });
}
