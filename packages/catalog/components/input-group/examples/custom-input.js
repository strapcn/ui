const title = document.getElementById('group-title');
const count = document.getElementById('group-counter');
title.addEventListener('input', () => {
  count.value = title.value.length + '/' + title.maxLength;
});
