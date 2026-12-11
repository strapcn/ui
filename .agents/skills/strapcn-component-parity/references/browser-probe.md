# Measuring a pair of visible parts with Playwright

Use [compare-parts.mjs](../scripts/compare-parts.mjs) when investigating a visual difference. It samples one locator on each page **in the state you put it in**. It uses the checkout's Playwright pages and Node's standard library. It supplies evidence for a case in the [comparison protocol](comparison.md).

For parity work, run the same comparison three ways: live reference, docs preview and the copied `.strapcn` consumer fixture. A reference-to-preview match does not prove that the copied example renders the same result.

## Run a real example

From the strapcn checkout with dependencies, Chromium and local docs available, run the [currency example](../scripts/example-currency.mjs).

```sh
node .agents/skills/strapcn-component-parity/scripts/example-currency.mjs
```

For an installed skill, use its actual script path in place of the project path. Keep the checkout as the working directory. In the monorepo, set `DOCS_BASE_URL` to the verified local server origin or pass an absolute local preview URL as the first argument. In the flat checkout the default is `http://localhost:9001`; `DOCS_BASE_URL` can override it. `CHROMIUM_PATH` overrides the Playwright browser.

The example opens the [Button Group reference](https://ui.shadcn.com/docs/components/base/button-group) and local Button Group in fresh contexts at 390 × 844, DPR 1, light. It resolves `playwright` from the checkout. In the monorepo its default local URL is the standalone preview document loaded by the guide iframe; in the flat checkout it uses the guide route. Check the embedded frame and a copied consumer separately. The script captures the closed trigger, open popup and hovered British Pound option. It asserts matching popup widths, single-line label bounds within the hovered option, selection and the local form value. It prints an evidence directory under `.cache/`. A zero exit code means these checks succeeded. Read the remaining visual results separately. If the live demo has changed, inspect the current DOM and update the example mapping.

## Adapt to a different case

Copy the example into a fresh scratch directory under the checkout's `.cache/` and update its import to point at the original helper. Or import the helper from an existing Playwright harness. For a script in `.cache/<run>/`, the following fragment compares a held pointer on already located controls. Here `reference` and `local` are unique Playwright locators on separate pages, `output` is your scratch directory, and `settle` is the function in the example for finite transitions.

```js
import { join } from 'node:path';
import { compareParts } from '../../.agents/skills/strapcn-component-parity/scripts/compare-parts.mjs';

try {
  for (const part of [reference, local]) {
    await part.hover();
    await part.page().mouse.down();
    await settle(part);
  }
  const report = await compareParts({ reference, local, directory: join(output, 'pressed'), padding: 12 });
  if (!report.reference.state.active || !report.local.state.active) throw new Error('Pressed state was not reached');
  console.log(report.diff.srgb8, report.pixels, report.warnings);
} finally {
  await Promise.all([reference, local].map((part) => part.page().mouse.up()));
}
```

The helper accepts main-frame locators only. To check the actual embedded guide, use Playwright frame locators and screenshots separately, measuring both the inner viewport and the iframe's position in the parent; opening the standalone frame URL cannot prove parent-frame clipping or focus behavior. Include `<!doctype html>` in synthetic fixtures to avoid quirks mode. Position the component before opening or focusing it. For a popup, locate the surface after opening it and capture the panel, option and indicator separately. Use enough padding for the entire shadow or ring. Pair meaningful children explicitly, including icon paths and label spans. Each call requires a new output directory. The probe avoids scrolling, changing focus or disabling motion. Use your own assertions for keyboard order, elapsed time, selection, accessibility and focus restoration. Use public examples and a trusted local page, where PNGs are decoded in memory.

## Test a documented CSS property

Use [probe-custom-property.mjs](../scripts/probe-custom-property.mjs) on an open example or a copied fixture. Keep the page in the foreground. Pick two valid values that should make a visible difference, and measure that difference on the same element. This diagnostic restores the original inline property, including its priority. Use `settle` to wait for an applicable transition before measuring.

```js
import { probeCustomProperty } from '<skill-directory>/scripts/probe-custom-property.mjs';

const result = await probeCustomProperty(card, {
  property: '--card-spacing',
  values: ['16px', '32px'],
  observe: (part) =>
    part.evaluate((element) => ({
      gap: getComputedStyle(element).gap,
      height: element.getBoundingClientRect().height
    }))
});
```

Compare `samples[*].resolved`, `samples[*].outcome` and the restored baseline. A custom property that resolves to both requested values may still have no reader in the shipped CSS. Check the winning declaration on the element that paints or resizes, then try the actual property name to confirm a suspected wiring error. Replay the public control or copied code separately.

## Selected text

Use public demo values. Position the field before opening the dialog and capture before moving focus. Compare the same user action on both pages. The probe records selection extent, document focus and the resolved `::selection` foreground and background in each part’s `selection` object. It omits field values. `unavailable` means the browser does not expose the selection range for that control. Check the resulting crop and use a disposable fixture for a replacement-typing test.

`diff.selection` compares full, partial and caret states without assuming identical example names. `pixels.selectionColors` lists the five most common colors inside each selected part, inset 3 CSS pixels to exclude the border. It works even for differently sized crops. A transparent computed background can still paint native blue. Inspect the filled region and the solid centers of letters against the live reference, then compare to a collapsed selection. Frequency alone cannot identify text, highlight or surface. Record forced colors separately. Capture an embedded example via its actual frame and a page screenshot.

## Interpret the files

Pass `anchors: { reference: referenceTrigger, local: localTrigger }` when comparing portaled panels. Each anchor is a locator on its part's page. `report.diff.placement` gives differences in edge offsets in CSS pixels, including the gap from each trigger's bottom to its panel's top. This can catch a misplaced popup even when its cropped pixels are identical. Pair an item with its panel to check internal offsets. Text fragments include the computed text color and typography of the immediate parent.

- `reference.png` and `local.png` preserve the rendered crops at device resolution. `diff.png` marks every different pixel in pink, including a one-level change in any 8-bit channel. Unequal crop sizes produce `different-dimensions` and null counts, with no diff image or resizing.
- `report.json` gives URLs and locators, environment, exact viewport rectangles, crop coordinates, scroll and client sizes, text fragment rectangles relative to the target, interaction flags, styling of the target and generated `::before`/`::after`, and ancestor styles. Inspect raw CSS for fractional values and shadow layers. `srgb8` samples supported individual colors on a transparent sRGB canvas, with quantization and possible low-alpha rounding. The crop shows the effective result on the actual background.
- Each text fragment’s `flatContrast` reports the effective text and background sRGB values and contrast ratio for an opaque stack of solid background colors. Test pointer-only hover separately from focus and record the ratio for both themes. Inspect the crop for pseudo-elements, borders or other overlapping paint. When the result is `null`, use a different visual measurement for the affected surface. [WCAG contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- `flatContrast` covers text fragments, not the effective color of an SVG, mask or pseudo-element icon. For a meaningful icon, inspect the actual painted glyph and adjacent background in an unscaled crop in each theme. Sample solid interior pixels and report the sampling method; antialiased edges and transparent colors can distort a single-pixel ratio. Compare with the reference and apply the relevant non-text contrast guidance to essential control graphics.
- Read warnings first. Check that both `state.hover` values match before treating a screenshot as a hover comparison. The probe warns when nonempty ancestor text decorations differ, but differing DOM structures and equivalent color formats can also produce a warning. For an underline, inspect the recorded text decoration on the fragment and each ancestor as well as the pixels. Different subpixel offsets can shift an entire row of pixels. Check edge truncation, theme, font face, actual state and motion. A stable snapshot can still show an occluded or incorrectly paired element. Inspect both images. A crop includes nearby content, and the fragment count can reflect nested spans on the same line. Compare fragment positions before concluding that text wraps.
- Pixel counts describe just those two crops. Zero changed pixels cannot establish interaction parity. A nonzero count calls for diagnosis. When the crop contains surrounding docs layout, use another crop of the specific part while retaining the original evidence. Keep before/after evidence for the same real state. Use explicit behavioral assertions for the regression suite.
