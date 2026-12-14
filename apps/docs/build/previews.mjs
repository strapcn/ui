import { pageTitle } from '../src/site.mjs';

export const previewCss = `html {
  min-height: 100%;
}
body {
  margin: 0;
  font-family: 'Geist', system-ui, -apple-system, 'Segoe UI', sans-serif;
  color: var(--bs-fg-body);
  background-color: var(--bs-bg-body);
}
.preview-stage {
  padding: 2rem;
}
.preview-stage--center {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  min-height: 100%;
  padding-inline: clamp(0.5rem, (100vw - 16.25rem) / 2, 2rem);
}
:where(.preview-stage--center > :not(dialog, .menu)) {
  min-inline-size: 0;
  max-inline-size: 100%;
}
.preview-stage--block {
  padding: 0;
}
html.preview-fixed,
html.preview-fixed body {
  height: 100%;
}
`;

const themeScript = `(() => {
  let theme = 'light';
  try {
    const stored = localStorage.getItem('starlight-theme');
    theme = stored === 'dark' || stored === 'light'
      ? stored
      : matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
  } catch {}
  document.documentElement.dataset.bsTheme = theme;
})();`;

function indent(value, spaces) {
  return value
    .split('\n')
    .map((line) => `${' '.repeat(spaces)}${line}`)
    .join('\n');
}

export function previewHtml(item, example, { previewUrl: baseUrl, integrity, coverage, demoScripts }) {
  const isBlock = item.type === 'block';
  const fixed = Boolean(example.previewHeight ?? example.preview?.height);
  const centered = !isBlock && (example.previewAlign === 'center' || example.preview?.align === 'center');
  const stageClass = ['preview-stage', centered ? 'preview-stage--center' : '', isBlock ? 'preview-stage--block' : '']
    .filter(Boolean)
    .join(' ');
  const { stem } = coverage.editions[example.edition];
  const script = [example.js, demoScripts[example.demo]].filter(Boolean).join('\n');
  const exampleCss = example.css ? `\n    <style>\n${indent(example.css, 6)}\n    </style>` : '';
  const previewId = item.id + '/' + example.id;
  const title = pageTitle(`${item.title} · ${example.title} preview`)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
  const autoHeight = fixed
    ? ''
    : `
    <script>
      (() => {
        const id = ${JSON.stringify(previewId)};
        const send = () => {
          const height = Math.ceil(document.body.scrollHeight);
          parent.postMessage({ type: 'strapcn:preview-height', id, height }, '*');
        };
        if ('ResizeObserver' in window) new ResizeObserver(send).observe(document.body);
        addEventListener('load', send);
        send();
      })();
    </script>`;

  return `<!doctype html>
<html${fixed ? ' class="preview-fixed"' : ''} lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <title>${title}</title>
    <script>${themeScript}</script>
    <script src="/scripts/example.js" defer></script>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Geist:wght@100..900&display=swap" rel="stylesheet" />${
      example.id === 'rtl'
        ? `
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;500;600;700&family=Noto+Sans+Hebrew:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <style>
      [lang="ar"] { font-family: 'Noto Sans Arabic', 'Geist', system-ui, sans-serif; }
      [lang="he"] { font-family: 'Noto Sans Hebrew', 'Geist', system-ui, sans-serif; }
    </style>`
        : ''
    }
    <link rel="stylesheet" href="${baseUrl}/${stem}.min.css" integrity="${integrity[stem + '.min.css']}" crossorigin="anonymous" />${exampleCss}
    <link rel="stylesheet" href="/previews/preview.css" />
  </head>
  <body>
    <main class="${stageClass}">
${example.html}
    </main>
    <script src="${baseUrl}/${stem}.min.js" integrity="${integrity[stem + '.min.js']}" crossorigin="anonymous"></script>
    ${script ? `<script>\n${script}\n    </script>` : ''}${autoHeight}
  </body>
</html>
`;
}
