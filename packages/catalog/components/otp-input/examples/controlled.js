const wrapper = document.querySelector('#otp-controlled');
const output = document.querySelector('#otp-controlled-value');
const otp = strapcn.OtpInput.getOrCreateInstance(wrapper);
const sync = () => {
  output.textContent = 'Value: ' + (otp.getValue() || 'empty');
};
wrapper.addEventListener('input.bs.otpInput', sync);
document.addEventListener(
  'reset',
  (event) => {
    if (event.target !== wrapper.querySelector('input').form) return;
    setTimeout(() => {
      if (!event.defaultPrevented) sync();
    }, 0);
  },
  { capture: true }
);
document.querySelector('[data-otp-set]').addEventListener('click', () => {
  otp.setValue('246810');
  sync();
});
document.querySelector('[data-otp-clear]').addEventListener('click', () => {
  otp.clear();
  sync();
});
