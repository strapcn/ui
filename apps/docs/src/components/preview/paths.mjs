// Keep the standalone demo URLs separate from the pages that frame them.
export function previewPath(source) {
  const route = source.replace(/^\/previews\/blocks\/(.+)\.html$/, '/blocks/$1/');
  return '/preview' + route;
}
