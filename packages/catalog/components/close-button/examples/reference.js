document.querySelector('#close-preview').addEventListener(
  'closed.bs.alert',
  () => {
    document.querySelector('#close-next-guide').focus();
  },
  { once: true }
);
