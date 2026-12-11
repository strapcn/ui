export async function probeCustomProperty(locator, { property, values, observe, settle = waitForLayout }) {
  if (typeof property !== 'string' || !property.startsWith('--')) {
    throw new TypeError('Provide a CSS custom property starting with --');
  }
  if (!Array.isArray(values) || values.some((value) => typeof value !== 'string') || new Set(values).size < 2) {
    throw new TypeError('Provide at least two distinct CSS values');
  }
  if (typeof observe !== 'function') throw new TypeError('Provide a callback that measures the visible outcome');

  const handle = await locator.elementHandle({ timeout: 3000 });
  const read = async () => ({
    resolved: await handle.evaluate((element, name) => {
      if (!element.isConnected) throw new Error('The measured element detached during the probe');
      return getComputedStyle(element).getPropertyValue(name).trim();
    }, property),
    outcome: await observe(handle)
  });

  try {
    const original = await handle.evaluate(
      (element, name) => ({
        inline: Array.from(element.style).includes(name),
        value: element.style.getPropertyValue(name),
        priority: element.style.getPropertyPriority(name),
        styleAttribute: element.hasAttribute('style')
      }),
      property
    );
    const baseline = await read();
    const samples = [];
    try {
      for (const value of values) {
        await handle.evaluate(
          (element, setting) => {
            element.style.setProperty(setting.property, setting.value, setting.priority);
          },
          { property, value, priority: original.priority }
        );
        await settle(handle);
        samples.push({ requested: value, ...(await read()) });
      }
    } finally {
      await handle.evaluate(
        (element, { name, original }) => {
          if (original.inline) element.style.setProperty(name, original.value, original.priority);
          else element.style.removeProperty(name);
          if (!original.styleAttribute && !element.style.length) element.removeAttribute('style');
        },
        { name: property, original }
      );
    }

    await settle(handle);
    return { property, baseline, samples, restored: await read() };
  } finally {
    await handle.dispose();
  }
}

function waitForLayout(handle) {
  return handle.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
