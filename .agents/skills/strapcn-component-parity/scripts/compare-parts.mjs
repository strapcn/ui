import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { capturePart } from './capture-part.mjs';

// Decode in the trusted local page. No PNG library or writes to the page DOM are needed.
async function pixelDiff({ encoded, parts }) {
  const decode = async (value) => {
    const bytes = Uint8Array.from(window.atob(value), (c) => c.charCodeAt(0));
    const image = await window.createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, 0, 0);
    image.close();
    return { canvas, ctx };
  };
  const [left, right] = await Promise.all(encoded.map(decode));
  // Report common colors inside each selected control, even when crop sizes differ.
  // The field surface and antialiasing can contribute, so retain the original PNGs.
  const sample = ({ canvas, ctx }, { rect, clip, selection }) => {
    if (!['full', 'partial', 'document', 'unavailable'].includes(selection.extent)) return null;
    const sx = canvas.width / clip.width;
    const sy = canvas.height / clip.height;
    const x = Math.max(0, Math.ceil((rect.x - clip.x + 3) * sx));
    const y = Math.max(0, Math.ceil((rect.y - clip.y + 3) * sy));
    const width = Math.min(canvas.width, Math.floor((rect.right - clip.x - 3) * sx)) - x;
    const height = Math.min(canvas.height, Math.floor((rect.bottom - clip.y - 3) * sy)) - y;
    if (width <= 0 || height <= 0) return null;
    const pixels = ctx.getImageData(x, y, width, height).data;
    const colors = new Map();
    for (let i = 0; i < pixels.length; i += 4) {
      const rgb = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
      colors.set(rgb, (colors.get(rgb) ?? 0) + 1);
    }
    return [...colors]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([rgb, count]) => ({ color: '#' + rgb.toString(16).padStart(6, '0'), count }));
  };
  const selectionColors = { reference: sample(left, parts[0]), local: sample(right, parts[1]) };
  const size = ({ canvas }) => ({ width: canvas.width, height: canvas.height });
  const sizes = { reference: size(left), local: size(right) };
  const { width, height } = sizes.reference;
  if (width !== right.canvas.width || height !== right.canvas.height) {
    return { status: 'different-dimensions', sizes, selectionColors, changedPixels: null, maxChannelDelta: null };
  }
  const read = ({ ctx }) => ctx.getImageData(0, 0, width, height).data;
  const a = read(left),
    b = read(right);
  const mask = left.ctx.createImageData(width, height);
  let changedPixels = 0,
    maxChannelDelta = 0;
  for (let i = 0; i < a.length; i += 4) {
    let delta = 0;
    for (let channel = 0; channel < 4; channel++) {
      delta = Math.max(delta, Math.abs(a[i + channel] - b[i + channel]));
    }
    if (delta !== 0) {
      changedPixels++;
      maxChannelDelta = Math.max(maxChannelDelta, delta);
      mask.data.set([232, 0, 108, 255], i);
    }
  }
  left.ctx.putImageData(mask, 0, 0);
  return {
    status: 'compared',
    sizes,
    selectionColors,
    changedPixels,
    totalPixels: width * height,
    maxChannelDelta,
    mask: left.canvas.toDataURL('image/png').split(',')[1]
  };
}

function differences(a, b) {
  const result = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) {
      result[key] = { reference: a[key] ?? null, local: b[key] ?? null };
    }
  }
  return result;
}

// Pass one unique locator on each page after positioning the component and exercising the action.
export async function compareParts({ reference, local, directory, padding = 8, anchors }) {
  if (typeof directory !== 'string' || !directory.trim()) throw new Error('Provide a new output directory');
  if (!Number.isSafeInteger(padding) || padding < 0) throw new Error('Padding must be a nonnegative integer');
  if (reference.page() === local.page()) throw new Error('Use separate reference and local pages');
  if (anchors && (!anchors.reference || !anchors.local)) throw new Error('Provide anchors for both sides');
  const [left, right] = await Promise.all(
    [reference, local].map(async (locator, index) => {
      try {
        return await capturePart(locator, padding, index ? anchors?.local : anchors?.reference);
      } catch (error) {
        throw new Error((index ? 'Local' : 'Reference') + ' capture failed (' + locator + '): ' + error.message, {
          cause: error
        });
      }
    })
  );
  const { mask, ...pixels } = await local.page().evaluate(pixelDiff, {
    encoded: [left.png, right.png].map((b) => b.toString('base64')),
    parts: [left.summary, right.summary].map(({ rect, clip, selection }) => ({ rect, clip, selection }))
  });
  const a = left.summary,
    b = right.summary;
  const offset = (target) => ({ x: target.rect.x - target.clip.x, y: target.rect.y - target.clip.y });
  const decorationProperties = [
    'text-decoration-line',
    'text-decoration-style',
    'text-decoration-color',
    'text-decoration-thickness',
    'text-decoration-skip-ink',
    'text-underline-offset'
  ];
  const ancestorDecorations = (target) =>
    target.ancestors
      .filter((ancestor) => ancestor['text-decoration-line'] && ancestor['text-decoration-line'] !== 'none')
      .map((ancestor) => Object.fromEntries(decorationProperties.map((key) => [key, ancestor[key]])));
  const diff = {
    dimensions: differences(a.dimensions, b.dimensions),
    placement: differences(a.placement, b.placement),
    cropOffset: differences(offset(a), offset(b)),
    environment: differences(a.environment, b.environment),
    state: differences(a.state, b.state),
    selection: differences(a.selection, b.selection),
    srgb8: differences(a.style.srgb8, b.style.srgb8),
    raw: differences(a.style.raw, b.style.raw),
    ancestorTextDecoration: differences({ styles: ancestorDecorations(a) }, { styles: ancestorDecorations(b) }),
    pseudos: differences(a.pseudos, b.pseudos),
    textFragments: differences(a.textFragments, b.textFragments)
  };
  const warnings = [];
  if (Object.keys(diff.selection).length)
    warnings.push(
      'Selection extent, document focus or highlight colors differ. Compare the selected glyphs and fill in both crops.'
    );
  if ([a, b].some((part) => part.selection.background?.[3] === 0))
    warnings.push(
      'A transparent ::selection value may hide native system paint. Check pixels.selectionColors and the actual crop.'
    );

  if (Object.keys(diff.placement).length) warnings.push('Positions relative to the supplied anchors differ.');
  if (Object.keys(diff.environment).length) warnings.push('Environment fields differ. Verify comparability.');
  if (Object.keys(diff.state).length) warnings.push('Interaction or semantic states differ. Check the intended state.');
  if (Object.keys(diff.ancestorTextDecoration).length)
    warnings.push(
      'Ancestor text decorations differ. Inspect the painted text and account for different DOM structures.'
    );
  if (Object.keys(diff.cropOffset).length)
    warnings.push('Targets have different offsets within their crops. Check fractional alignment.');
  if (pixels.status === 'different-dimensions') warnings.push('PNG dimensions differ. No pixel comparison was made.');
  for (const [side, info] of [
    ['Reference', a],
    ['Local', b]
  ]) {
    if (info.changedDuringCapture || info.moving || info.environment.fontStatus !== 'loaded') {
      warnings.push(side + ' may be unsettled. Check fonts, motion and state before recapturing.');
    }
    if (info.croppedAtEdge) warnings.push(side + ' crop was truncated by the viewport.');
    if (info.environment.compatMode === 'BackCompat')
      warnings.push(side + ' uses quirks mode. Check the page doctype.');
    if (info.transparent) warnings.push(side + ' target or ancestor has zero opacity. Check visibility.');
  }
  const output = resolve(directory);
  const report = { capturedAt: new Date().toISOString(), padding, pixels, warnings, diff, reference: a, local: b };
  await mkdir(dirname(output), { recursive: true });
  await mkdir(output); // refuse to mix evidence from different runs
  await writeFile(join(output, 'reference.png'), left.png);
  await writeFile(join(output, 'local.png'), right.png);
  if (mask) await writeFile(join(output, 'diff.png'), Buffer.from(mask, 'base64'));
  await writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  return report;
}
