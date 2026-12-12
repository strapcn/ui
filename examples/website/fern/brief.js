// Shared by the extracted site and the optional service. Keep the district only.
function fernBrief({ studio, choices, projects }) {
  const district = (value) => {
    const m = String(value ?? '')
      .trim()
      .toUpperCase()
      .match(/^([A-Z]{1,2}[0-9][0-9A-Z]?)(?:\s?[0-9][A-Z]{2})?$/);
    return m?.[1] || '';
  };
  const region = (code) => studio.districts.find((row) => row[2].includes(code))?.[0];
  const availability = (code) =>
    region(code)
      ? code + ' is on our ' + region(code) + ' route. We’ll check dates when you enquire.'
      : code + ' is outside our regular routes. Send a brief and we’ll check whether we can visit before you commit.';
  function validate(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return;
    const r = {};
    for (const [key, options] of Object.entries(choices)) {
      if (!options.includes(input[key])) return;
      r[key] = input[key];
    }
    for (const [key, limit] of Object.entries({ name: 80, email: 140, message: 900, project: 50, area: 8 })) {
      const field = input[key] ?? '';
      if (
        typeof field !== 'string' ||
        field.length > limit ||
        /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(field) ||
        (key !== 'message' && /[\r\n]/.test(field))
      )
        return;
      r[key] = field.trim();
    }
    r.area = district(r.area);
    if (!r.name || !r.area || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) return;
    if (r.project && !projects.some((p) => p.id === r.project)) return;
    return r;
  }
  function summary(r) {
    const project = projects.find((p) => p.id === r.project);
    return [
      'Garden enquiry for ' + studio.name,
      '',
      'Service: ' + r.service,
      'Postcode district: ' + r.area,
      'Garden size: ' + r.size,
      'Budget: ' + r.budget,
      'Access: ' + r.access,
      'Timing: ' + r.timing,
      'Visit preference: ' + r.preference,
      ...(project ? ['Inspiration: ' + project.title] : []),
      '',
      r.message,
      '',
      r.name,
      r.email
    ].join('\n');
  }
  return { district, region, availability, validate, summary };
}
if (typeof module !== 'undefined' && module.exports) module.exports = fernBrief;
