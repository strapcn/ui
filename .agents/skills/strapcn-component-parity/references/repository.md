# Finding the implementation in strapcn

Confirm that the current checkout contains `packages/catalog`, `packages/strapcn`, and `apps/docs`. Read [Contributing](../../../../CONTRIBUTING.md) for the supported build and test commands. The pinned Bootstrap release determines which component APIs are available.

| Concern           | Where to look                                                                                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Catalog and route | Find the manifest under `packages/catalog/components/` or `packages/catalog/blocks/`. Search by the strapcn name and upstream counterpart.                                      |
| Example and guide | Edit the catalog item's `examples/` or `page.mdx`. The docs generator builds the iframe previews and the public guide from those files.                                         |
| Sass              | Start with the component's stylesheet and manifest. Check shared rules in `packages/catalog/shared/` and the foundation in `packages/strapcn/src/scss/`.                        |
| Behavior          | Check the manifest's runtime declarations and the catalog item's behavior. Preserve the public attributes, keyboard support, native form values, and repeatable initialization. |
| Tests             | Review `scripts/check-parity-overlays.mjs`, `scripts/check-collapsible.mjs`, and `scripts/check-launch-parity.mjs` for the relevant regression states.                          |

Run `bun run dev --host 127.0.0.1 --port 4387` from the root or use an existing server for this checkout. Keep screenshots and scratch scripts in the ignored `.cache/` directory. Verify the embedded guide and standalone preview, then exercise the copied HTML with its documented CSS and JavaScript edition. Check RTL, keyboard and focus states, and repeated initialization when the component supports them.

Accordion headings keep their underline-free treatment on hover. When updating the documentation shell, preserve the mobile drawer, article layout, and table of contents.

## Known parity traps

- The docs shell uses unlayered prose and example CSS that can override layered component CSS. Measure the docs preview and a `.strapcn` consumer separately; if they differ, fix the isolation, not only the preview.
- Global docs resets such as `transition-duration: 0.01ms !important` under reduced motion can change computed visibility and transition timing. Re-test focus and open/close synchronization with motion reduced.
- `overflow-wrap: anywhere` on shared table cells splits identifiers and can prevent the documented local scroll. Prefer a scroll container; test at 320/390 with a long token.
- `min-height: 0` on placeholders, skeletons or other components can collapse them. Preserve the baseline floor unless the reference explicitly removes it.
- Direction overrides (`dir="rtl"`) can leak into later instances or language switches. Restore `dir` and `lang`, and retest LTR after RTL.
- Tests can lock a divergence: for example, asserting a local 12px value where the reference is 16px. Derive expectations from reference measurements, not from the current implementation.
- Shared style changes have a blast radius across families. Search consumers before editing and re-test them after.
- Fixes can introduce regressions of the same class they resolved. Re-measure the component after the fix, including the consumer build and any shared rule it touched.
- A new selector such as `.btn-group:has(> .btn-check)` can match unrelated Button Group radio examples. Scope it to a component class/attribute and test a neighbouring component in docs and consumer builds.
- Computed properties are proxies: `unicode-bidi` can compute correctly while text renders reversed; a hover token can resolve to the same color; gap/padding can match while the card height is wrong; page overflow can be zero while a dismiss button is clipped. Pair each with rendered pixels, geometry, DOM/tab order, visibility/clickability or form state.
- Focus is a composite. A wrapper can have the correct 3px ring and still paint a second dark `outline`; the input can paint its own docs focus outline. Enumerate border, outline, box-shadow/ring, child outlines and offset, and compare a 2× crop.
- Documentation and consumer can share the same wrong geometry. Three-way agreement only proves isolation, not parity with the reference. Measure wrapper, input, chevron/button and popup anchor gap independently against the reference.
- Menu width, padding and item rows can match while the vertical anchor gap is wrong (for example 2px vs 6px). Measure the trigger-to-popup gap explicitly.
- Match the reference composition, not just the root class: an input group with a separate 24px chevron button is not the same anatomy as a single wrapper with a decorative SVG.
- A new `role`, `aria-*` or `tabindex` is a promise of behavior. A `role="button"` must respond to Enter, Space and click; an `aria-controls` value must resolve before first open.
- Test every instance and every state transition. Hover from a playing carousel, not only after a focus pause; single-month grids as well as range grids; every menu/context trigger and popup side.
- Prefilled and reset states need their own checks. A date range initialized with dates must not be captured as an empty placeholder.
- A regression test that passes on the old build is a test gap. Record the pre-fix failure and verify the fix against the old build.
