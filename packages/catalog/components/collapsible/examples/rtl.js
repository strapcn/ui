(() => {
  const root = document.getElementById('collapsible-rtl-example');
  if (!root) return;
  const language = root.querySelector('select');
  const order = root.querySelector('[data-rtl-collapsible]');
  const toggle = order.querySelector('button');
  const messages = {
    en: {
      title: 'Order #4189',
      toggle: 'Toggle details',
      status: 'Status',
      shipped: 'Shipped',
      address: 'Shipping address',
      items: 'Items',
      product: '2x Studio Headphones'
    },
    ar: {
      title: 'الطلب #4189',
      toggle: 'تبديل التفاصيل',
      status: 'الحالة',
      shipped: 'تم الشحن',
      address: 'عنوان الشحن',
      items: 'العناصر',
      product: '2x سماعات الاستوديو'
    },
    he: {
      title: 'הזמנה #4189',
      toggle: 'הצג פרטים',
      status: 'סטטוס',
      shipped: 'נשלח',
      address: 'כתובת משלוח',
      items: 'פריטים',
      product: '2x אוזניות סטודיו'
    }
  };
  function translate() {
    const copy = messages[language.value];
    order.dir = language.value === 'en' ? 'ltr' : 'rtl';
    order.lang = language.value;
    toggle.setAttribute('aria-label', copy.toggle);
    for (const element of order.querySelectorAll('[data-rtl-text]')) {
      element.textContent = copy[element.dataset.rtlText];
    }
  }
  language.addEventListener('change', translate);
  translate();
  language.disabled = false;
})();
