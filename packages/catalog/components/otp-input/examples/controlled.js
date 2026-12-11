const wrapper = document.querySelector('#otp-controlled');
const output = document.querySelector('#otp-controlled-value');
const otp = StrapCN.OtpInput.getOrCreateInstance(wrapper);
const sync = () => {
  output.textContent = 'Value: ' + (otp.getValue() || 'empty');
};
wrapper.addEventListener('input.bs.otpInput', sync);
document.querySelector('[data-otp-set]').addEventListener('click', () => {
  otp.setValue('246810');
  sync();
});
document.querySelector('[data-otp-clear]').addEventListener('click', () => {
  otp.clear();
  sync();
});
