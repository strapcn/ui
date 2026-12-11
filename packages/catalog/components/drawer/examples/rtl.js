(() => {
  const panel = document.getElementById('rtl-drawer');
  const output = panel.querySelector('output');
  const decrease = panel.querySelector('[data-step="-10"]');
  const increase = panel.querySelector('[data-step="10"]');
  let savedGoal = Number(output.value);

  function setGoal(value) {
    output.value = String(value);
    decrease.disabled = value <= 200;
    increase.disabled = value >= 400;
  }

  decrease.addEventListener('click', () => setGoal(Number(output.value) - 10));
  increase.addEventListener('click', () => setGoal(Number(output.value) + 10));
  panel.addEventListener('show.bs.drawer', () => setGoal(savedGoal));
  panel.querySelector('[data-goal-text="save"]').addEventListener('click', () => {
    savedGoal = Number(output.value);
  });

  const root = document.querySelector('#drawer-rtl-example');
  const language = root.querySelector('#drawer-rtl-language');
  const translations = {
    en: {
      trigger: 'Open drawer',
      title: 'Move Goal',
      description: 'Choose your daily activity target.',
      unit: 'Calories/day',
      cancel: 'Cancel',
      save: 'Submit',
      less: 'Decrease goal',
      more: 'Increase goal',
      chart: 'Daily activity over thirteen days'
    },
    ar: {
      trigger: 'فتح الدرج',
      title: 'هدف الحركة',
      description: 'حدّد هدف نشاطك اليومي.',
      unit: 'سعرة حرارية في اليوم',
      cancel: 'إلغاء',
      save: 'حفظ',
      less: 'تقليل الهدف',
      more: 'زيادة الهدف',
      chart: 'النشاط اليومي على مدار ثلاثة عشر يومًا'
    },
    he: {
      trigger: 'פתיחת מגירה',
      title: 'יעד תנועה',
      description: 'בחרו את יעד הפעילות היומי.',
      unit: 'קלוריות ליום',
      cancel: 'ביטול',
      save: 'שמירה',
      less: 'הקטנת היעד',
      more: 'הגדלת היעד',
      chart: 'פעילות יומית במשך שלושה עשר ימים'
    }
  };

  function translateGoal() {
    const text = translations[language.value];
    panel.lang = language.value;
    panel.dir = language.value === 'en' ? 'ltr' : 'rtl';
    root.dir = panel.dir;
    root.lang = language.value;
    root.querySelectorAll('[data-goal-text]').forEach((element) => {
      element.textContent = text[element.dataset.goalText];
    });
    decrease.setAttribute('aria-label', text.less);
    increase.setAttribute('aria-label', text.more);
    panel.querySelector('svg').setAttribute('aria-label', text.chart);
  }
  language.addEventListener('change', translateGoal);
  language.disabled = false;
  translateGoal();
})();
