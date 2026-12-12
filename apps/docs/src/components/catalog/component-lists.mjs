const byTitle = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

export function listComponents(components, group = 'general', title = (item) => item.title) {
  return components
    .filter(({ categories }) => {
      if (categories?.includes('ai')) return group === 'ai';
      if (categories?.includes('forms')) return group === 'forms';
      return group === 'general';
    })
    .sort((a, b) => byTitle.compare(title(a), title(b)));
}
