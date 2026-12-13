// Convert the source templates' local strapcn pair into versioned npm assets.
// Downloads also keep the matching files for file:// use and CDN outages.
export function templateAssets(html, { baseUrl, integrity, localWithoutJs = false }, download = false) {
  let loader;
  const tags = [];
  const localStyles = [];
  const output = html.replace(/<link\b[^>]*>|<script defer src="[^"]+"><\/script>/g, (tag) => {
    const asset = tag.match(/(?:href|src)="([^"]*\/)(strapcn(?:\.lite|\.components)?(?:\.rtl)?\.min\.(?:js|css))"/);
    if (asset) {
      if (tag.startsWith('<link')) localStyles.push(tag);
      const [, dir, file] = asset;
      if (!integrity[file]) throw new Error('Missing integrity for ' + file);
      loader = dir + 'load-bundle.js';
      const local = download ? ' data-local="' + dir + file + '"' : '';
      tag = tag.replace(
        '"' + dir + file + '"',
        '"' + baseUrl + '/' + file + '" integrity="' + integrity[file] + '" crossorigin="anonymous"' + local
      );
    }
    if (!download || (!asset && !tag.startsWith('<script defer'))) return tag;
    tags.push(tag);
    return tags.length === 1 ? '<!--bundle-->' : '';
  });
  if (!loader) throw new Error('Missing strapcn bundle');
  if (!download) return output;
  const styles = (localWithoutJs ? localStyles : tags.filter((tag) => tag.startsWith('<link'))).join('\n');
  return output.replace(
    '<!--bundle-->',
    [
      '<template data-bundle>',
      ...tags,
      '</template>',
      '<script src="' + loader + '"></script>',
      '<noscript>' + styles + '</noscript>'
    ].join('\n')
  );
}
