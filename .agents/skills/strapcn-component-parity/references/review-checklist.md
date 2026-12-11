# Parity review checklist

Use this with [review.md](review.md). Fill every row; "not applicable" needs a reason. A missing row is unverified, not a pass.

## 1. Inventory

- [ ] Every reference heading, example and section is listed; missing local examples are named.
- [ ] Every local extra (Bootstrap compatibility case, guide-only example) is listed.
- [ ] Each case has a stable ID reused in the baseline, implementation and review notes.
- [ ] Nested controls, open surfaces, variants, sizes and compositions are included.
- [ ] Applicable [regression cases](regression-cases.md) are mapped to real examples. Unpaired variants and initial-render-only checks have separate verdicts.

## 2. Three-way rendering

For every example:

- [ ] The live reference is measured.
- [ ] The docs preview is measured.
- [ ] The copied example is rendered in a `.strapcn` consumer fixture with the shipped full CSS and JS.
- [ ] Full, Components and Lite bundles are checked where supported; the loaded asset identities are recorded.
- [ ] The RTL stylesheet is checked where supported.
- [ ] Preview and consumer agree on font size, line height, padding, gap, border, radius, color, background, shadow, target size and alignment.
- [ ] Wrapper, input, chevron/button, label, prefix/suffix and popup anchor gap are measured independently.
- [ ] Every changed property has before, reference and after values recorded.
- [ ] Every changed visual property has a rendered outcome (pixels, geometry, visibility) in addition to computed values.
- [ ] A focused 2× crop of the whole trigger is captured, not only the open menu.
- [ ] View Code output matches the rendered example and runs with the documented prerequisites.
- [ ] An uncommitted or rebuilt site is identified by the actual preview response and shipped CSS and JS, so before and after runs use the intended assets.

## 3. State and lifecycle

- [ ] Initial render before scripts run.
- [ ] Rest, hover (text and icon separately), focus-visible, active/pointer-down and release.
- [ ] Focus indicator compared as a composite: border, outline, box-shadow/ring, child outlines, offset and forced-colors override.
- [ ] The control's outer dimensions and box sizing are measured at rest and focus after adding or changing a border.
- [ ] The reference composition is matched (for example input group with separate chevron button) or the difference is documented.
- [ ] Selected/open/checked/pressed and disabled/invalid/loading/empty.
- [ ] First open, close (Escape, outside, action) and reopen.
- [ ] Second and third interaction; state-machine transitions; hidden fields and status stay in sync.
- [ ] Focus after transitions with normal and reduced motion.
- [ ] Rapid input and key sequences; focus after the settle.
- [ ] Re-initialization, multiple instances, insert/remove/replace.
- [ ] Automatic and explicit initialization expose the expected methods and visible behavior with the documented script order.
- [ ] Every instance in the scope is enumerated and exercised, not only the first.
- [ ] Every transition from each initial state is exercised (playing/paused, focused/unfocused, hovered/unhovered, prefilled/reset, open/closed, empty/selected/cleared).
- [ ] Every sibling variant is exercised (checkbox/radio/switch, all popup sides, menu/menubar/nav, single/multi-month grids).

## 4. Layout and stress

- [ ] 1440, 1024, 768, 390 and 320; both sides of composition breakpoints.
- [ ] 200% zoom and text-spacing overrides where layout-sensitive.
- [ ] Long unbroken tokens, long labels and narrow triggers; correct wrap versus local scroll.
- [ ] Popups near container and viewport edges; flip, clamp and collision; no clipping.
- [ ] Page overflow and internal scroll.
- [ ] In embedded galleries, first and last rows, borders, popup edges and tab stops survive parent scrolling, responsive changes and the host fade. Verify the actual card inventory in each consumer.
- [ ] Each open panel fits its own frame viewport and clipping ancestors; controls promised usable behind non-modal panels remain hit-testable.
- [ ] Target sizes for touch controls.

## 5. Theme, contrast and motion

- [ ] Light and dark.
- [ ] On focus or selection, the active range, solid glyphs and highlight match the intended state in the crops. Check native selection, nested themes, forced colors and collapsed selection separately.
- [ ] Focused and hovered first, last, disabled and destructive menu items remain legible over the composited row fill. Check the open menu after keyboard entry.
- [ ] Chart samples include axis alignment, individual series colors and bar heights after reserving the label row. Inspect the complete heatmap, chart or QR bounds where relevant.
- [ ] Every semantic variant contrast-checked with the effective computed colors, including alpha and backdrop (normal text at least 4.5:1; large text at least 3:1).
- [ ] Action icons are visible against their actual painted background in both themes, including SVG, masks and pseudo-elements.
- [ ] Reduced motion: no required motion, state still updates, focus still moves.
- [ ] Forced colors in light and dark: selected, active and disabled states remain distinguishable; icon and fallback paint form one visible glyph and focus remains visible.
- [ ] Animation timing and enter/exit behavior compared where it affects interaction.
- [ ] Filled buttons retain their intended effective contrast on pointer-only hover and while held; invalid and destructive variants paint the expected border, ring, label and highlight.
- [ ] Broken computed values are traced through the winning declaration and the custom property on the painted node in the shipped stylesheet.

## 6. RTL and i18n

- [ ] Real Arabic, Hebrew and English examples, not only `dir="rtl"`.
- [ ] Switch RTL to LTR in the same page; no leaked direction.
- [ ] `dir`, `lang`, accessible names and `aria-label` values translated.
- [ ] Logical spacing, icon direction, popup placement, reading order and keyboard order.
- [ ] Numerals, percentages and dates localized where the reference does.
- [ ] Physical arrow keys produce the expected selected item in both directions, measured against the reference or the documented keyboard contract.

## 7. Input and accessibility

- [ ] Tab/Shift+Tab, Enter, Space, arrows, Home/End, typeahead and Escape.
- [ ] Focus entry, containment, return and focus after close.
- [ ] Embedded and top-level modals wrap Tab/Shift+Tab at both ends; browser-chrome focus, disabled/hidden controls, radio groups and dynamic content are checked where relevant.
- [ ] Embedded non-modal overlays can hand focus to the parent according to their contract; dismissal does not steal it back.
- [ ] Accessibility tree: role, name, state and description.
- [ ] Role/state/name pairings (`aria-pressed` only where valid, `aria-checked`, `aria-expanded`, `aria-selected`, `aria-disabled` versus `disabled`).
- [ ] Any new `role`, `aria-*`, `tabindex` or interactive class has an activation, focus and state test.
- [ ] A `role="button"` responds to Enter, Space and click; an `aria-controls` value resolves before first open.
- [ ] Touch long-press lifecycle; pointer down/up; Menu key and native context menu.
- [ ] A toggled overlay opens, closes and reopens on successive real or emulated touch taps. Verify the visible panel and the trigger state after each tap.
- [ ] Native form value, reset, validation and submission.
- [ ] Verification examples keep codes out of URLs before and after initialization. Recovery, disabled actions and hidden OTP input paint are checked.
- [ ] Mobile modals contain focus across repeated Tab and Shift+Tab, lock an initially scrollable background during wheel and touch, and restore focus on close.
- [ ] Drag checks record position while held, on release and after settling through real pointer or touch input; short gestures, cancellation and completed gestures are exercised.
- [ ] Advertised spacing, series selection and resize controls produce measured geometry or data changes through their supported input methods.
- [ ] Documented CSS overrides change the rendered outcome, including inherited values and precedence against a lower-level consumer override.
- [ ] Hover-only Escape and pointer travel onto supplemental content work with focus elsewhere and preserve the intended item until dismissal.
- [ ] Nested-menu Escape is tested immediately after opening and after settling, including inside dialogs and context menus where supported; parent/submenu state and focus stay correct.
- [ ] Pointer travel between open menubar triggers leaves the correct surface and focus active.
- [ ] Supported range variants paint the expected fill and thumb alignment for user and programmatic value changes.
- [ ] Filtered grouped pickers hide empty groups and separators, and preserve supported native group visibility behavior.

## 8. Isolation and blast radius

- [ ] Docs CSS does not override the component (unlayered prose or example rules).
- [ ] Consumer-scope CSS (`.strapcn`) reproduces the preview.
- [ ] Shared token, mixin, style or behavior change: every consumer re-tested.
- [ ] Every new or changed selector is scoped to a component class/attribute where possible.
- [ ] A neighbouring component that could match the selector is tested in docs and consumer builds.
- [ ] Independently copied example and block scripts coexist in both inclusion orders, including when a companion is absent.
- [ ] A global selector, shared token, mixin, docs stylesheet or runtime change has an independent blast-radius review when permitted; otherwise its non-independent review is disclosed.
- [ ] Local asset loading; offline build checked when authorized without rewriting shared outputs, otherwise marked unverified.
- [ ] JS-disabled and restrictive-CSP behavior where supported.
- [ ] No console errors, duplicate ids or broken ARIA references.
- [ ] The diff contains only intended product, test and docs changes; no scratch evidence or generated files.
- [ ] `git diff --check` passes.

## 9. Documentation claims

- [ ] Every "supports", "scales", "scrolls", "returns" or "names" claim is checked against the rendered result.
- [ ] Directional and language instructions match the real examples.
- [ ] Limitations are stated where the component intentionally differs.

## 10. Tests

- [ ] Relevant authorized tests run without altering shared outputs during a read-only audit; skips and reasons are recorded.
- [ ] Edition coverage and compressed-size budgets are checked for the built release; any budget change is explained.
- [ ] Tests read, not just run.
- [ ] No test locks local divergence instead of reference behavior.
- [ ] Each finding identifies useful regression coverage; any implemented fix has a test that fails before the fix.
- [ ] The pre-fix failure is recorded with the command and output.
- [ ] No proxy assertion (computed token, class name, page overflow alone) is accepted without an outcome assertion.
- [ ] Consumer-scope, theme, RTL, motion, variant and state coverage exists where relevant.
- [ ] Passing tests are not used as parity evidence.

## 11. Fix verification

- [ ] The pre-fix failing probe/screenshot/test output is preserved.
- [ ] After-fix evidence shows the same state, viewport, theme, direction and consumer.
- [ ] The full original matrix was replayed, not only the failed row.
- [ ] Every affected instance, variant, initial state and transition was replayed.
- [ ] The fix diff was inspected for selector scope, shared-file impact, weakened tests and generated files.
- [ ] The regression test fails on the previous build and passes on the final build.
- [ ] Neighbouring components and the consumer fixture still pass.
- [ ] Any new role/attribute was tested for activation, focus and state.
- [ ] No finding is marked fixed with an empty before/after/visible/test-fails-before cell.

## Exit

- [ ] Audit: findings and coverage gaps are reported without changing product files.
- [ ] Implementation: in-scope P0/P1 findings are resolved; remaining findings and their user-visible effect are reported.
- [ ] Re-review on the final build is signed off.
- [ ] The handoff labels measured match, intentional difference, unresolved defect and unverified.
- [ ] No proxy-only or fix-untested finding is presented as verified.
