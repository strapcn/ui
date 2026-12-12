const field = document.getElementById('relative-date');
const picker = StrapCN.Datepicker.getOrCreateInstance(document.getElementById('picker-resolved'));
const result = document.getElementById('relative-result');
document.getElementById('resolve-date').addEventListener('click', () => {
  const value = field.value.trim().toLowerCase();
  if (!['today', 'tomorrow'].includes(value)) {
    picker.setSelectedDates([]);
    result.textContent = 'Enter today or tomorrow.';
    return;
  }
  const day = new Date();
  if (value === 'tomorrow') day.setDate(day.getDate() + 1);
  const iso = [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, '0'),
    String(day.getDate()).padStart(2, '0')
  ].join('-');
  picker.setSelectedDates([iso]);
  result.textContent = 'Selected ' + iso;
});
