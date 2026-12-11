const trigger = document.querySelector('#bubble-tooltip-example [data-bs-toggle="tooltip"]');
const configureTooltip = () => {
  const Tooltip = window.StrapCN?.Tooltip;
  if (!Tooltip) return;
  Tooltip.getInstance(trigger)?.dispose();
  Tooltip.getOrCreateInstance(trigger, {
    floatingConfig(config) {
      const shift = config.middleware.find((item) => item.name === 'shift');
      if (shift?.options) shift.options.padding = 5;
      return config;
    }
  });
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', configureTooltip, { once: true });
else configureTooltip();
