# Independent critical review

## The gate

Parity is not complete until a reviewer who did not implement the component has exercised it independently on the final build and signed off. A read-only audit can conclude with unresolved findings and unverified cases, without claiming overall parity.

- When the host permits independent delegation, use a reviewer. A fresh self-review is not independent.
- When delegation is unavailable or not permitted, perform a fresh self-review, label the result `self-reviewed (not independent)`, and do not claim verified parity.
- Report independently reviewed findings, including unresolved issues. For implementation, distinguish completed review from a parity sign-off and disclose remaining defects. Do not commit as parity-verified before sign-off; honor an explicit request for a checkpoint and report the review status.
- Record the reviewer session id, final commit/build and sign-off in the handoff.
- The reviewer is read-only: no product edits, no rebuilds of shared outputs and no launching another reviewer.
- If a reviewer was already assigned by the caller, that reviewer owns the gate; do not spawn a duplicate.

## Launch it in three stages

Review is a continuing conversation with the same reviewer.

1. **Baseline inventory — start now.** When the scope is set, give the reviewer the reference URL, local route, build/asset identity, environment, scratch directory and user evidence. Ask for an independent inventory and matrix of every reference example and local equivalent. Withhold your diagnosis, planned changes and case list until the inventory is published.
2. **Verification — for implementation work.** Send the reviewer the final build and ask them to execute the full matrix plus the [review checklist](review-checklist.md). Resolve in-scope findings and rebuild.
3. **Fix verification — after every fix.** Send the same reviewer the pre-fix failing probe, after evidence, fix diff and final build. The reviewer must replay the **full original matrix**, inspect the fix diff for scope and weakened tests, and verify every affected instance, variant, state transition, breakpoint, theme, RTL case and consumer fixture. Replaying only the failed row is insufficient.

When delegation is permitted, use one reviewer per family for a batch and cross-assign: reviewer A reviews B's family. If the change touches a global selector, token, mixin, docs CSS, runtime helper or shared behavior, add a second reviewer tasked with blast radius across consumers. If delegation is unavailable or not permitted, perform a separate self-check and report that the blast-radius review was not independent.

## Reviewer contract

Give the reviewer:

- the exact reference URL(s), local docs route(s), commit/build and running server;
- for uncommitted or concurrent builds, the tested preview HTML and loaded CSS and JS URLs with hashes, or a frozen copy of those responses; recheck identity after the run if the server was rebuilt;
- browser engine and version, viewports, DPR, themes, direction, motion and locale;
- a unique writable reviewer-owned scratch directory under `.cache/`; product files remain read-only;
- the user's evidence, if any;
- for a fix verification, the pre-fix failing probe/output, after evidence and fix diff. Preserve the prior build or fixture when practical; otherwise retain the pre-fix failure, asset identity and exact assertion so the reviewer can verify the assertion was not weakened. Hashes alone cannot reconstruct overwritten assets.

Withhold your diagnosis, case list, expected values and implementation summary until the reviewer publishes their inventory. Do not point the reviewer at your scratch directory or working notes. The reviewer must inspect the live reference, the local docs and the copied consumer code before reading your source or tests. Run relevant non-writing tests where permitted; if a test needs a shared rebuild, use an authorized isolated environment or report it unverified. Passing tests alone are not parity evidence. For fix verification, the reviewer starts from the pre-fix failure and the full original matrix, not from your summary of the fix.

### Launch pattern

Use the host's delegation tool with a fresh context and the request below. Record the reviewer identifier and reuse that reviewer for the post-fix replay. Follow the host's permissions and delegation rules; if independent delegation is unavailable, report a self-review as such instead of claiming independent verification.

### Reviewer request

```text
Use $strapcn-component-parity to independently review [component or family] at [commit/build].

Reference: [exact URLs]
Local docs: [routes] on [base URL]
Consumer fixture: [scratch path] using each supported shipped CSS/JS edition
Environment: [browser and version], [viewports], [themes], [motion], [RTL languages]
User evidence: [if any]

Read-only. Do not edit product files, rebuild shared outputs or launch another reviewer. Keep evidence in [unique scratch directory].

Phase 1 — inventory. Make your own list of every reference example and its local equivalent, including nested controls, open surfaces, variants, sizes, compositions and Bootstrap extras. Confirm a unique visible match on each side and mark missing examples. Publish the case matrix before reading implementer notes.

Phase 2 — verify. Execute every case and the review checklist. Test the reference, the docs preview and the copied `.strapcn` consumer result as three separate surfaces. Include rest, hover, focus-visible, active/pointer-down, selected/open, disabled, invalid, loading and empty states; first open, close, reopen and a second/third interaction; focus after transitions; reduced motion; light/dark contrast; 1440/1024/768/390/320; long unbroken content; popup edges and overlap; keyboard, pointer, touch/long-press and the Menu key; real RTL ar/he/en and a switch back to LTR; ARIA role/state/name correctness; docs CSS isolation and shared-file blast radius. Test every instance of the component, not just the first, and every transition from each initial state.

Read the source and tests after the UI evidence. Review the diff for unintended changes, weakened tests, unscoped selectors, shared-file impact or generated files. Audit the tests: identify assertions that lock local divergence instead of the reference, tests that pass without exercising the feature, proxy assertions that would pass while the rendered result is still wrong, and missing consumer-scope, theme, RTL, motion, variant, state or regression coverage.

Phase 3 — fix verification, when a fix was made. For each fix, replay the full original matrix, not only the failed row. Check the fix diff for selector scope and shared consumers, verify every affected instance/variant/initial state/transition, and confirm the new regression test fails on the previous build. Pair every computed-style assertion with rendered geometry, pixels, DOM/tab order or visible behavior.

For each finding give: case, severity (P0-P3), user impact, environment, exact steps, expected result, actual result, before/after evidence, measurements or paired screenshots, whether the regression test fails on the previous build, variants replayed, blast radius, and the regression test that should catch it. List verified matches, intentional differences, unresolved defects and unverified states. If you found no issues, return the completed matrix and the evidence behind that conclusion.
```

## Coverage matrix

Every case gets a row. Do not collapse examples that were not exercised.

| Case | Reference | Docs preview | Consumer copy | States | Environment | Result | Evidence |
| ---- | --------- | ------------ | ------------- | ------ | ----------- | ------ | -------- |

The reviewer must also fill the dimension checklist in [review-checklist.md](review-checklist.md). A missing dimension is an unverified area, not a pass.

## High-yield probes

These classes of defects survived earlier reviews. Run every applicable probe, not just the default demo.

- Verify the focused state as a composite: border, outline, box-shadow/ring, child outlines and offset. Capture a 2× crop; a matching ring plus a dark outline is still a defect.
- Measure the full control anatomy independently: wrapper, input, chevron/button, label, prefix/suffix and popup anchor gap. Do not stop at menu width and item padding.
- Match the reference's actual composition (input group with a separate chevron button, for example) or record the intentional divergence.
- Open and close with `prefers-reduced-motion: reduce` and any global transition reset; confirm focus and visibility.
- Render the copied example in a `.strapcn` consumer fixture; compare the rendered result and geometry with the docs preview.
- Inject a long unbroken token at 320/390; verify local scroll rather than mid-word splitting, and confirm every control inside the clipped state remains visible and clickable.
- Open popups near container and viewport edges; measure overlap, flip, clipping and whether the panel covers its own trigger.
- Check the initial state before scripts and after the first, second and third interaction; hidden values and status must stay in sync.
- Start each transition from every initial state: playing → hover, playing → focus, paused → hover, hover → leave, focus → blur, open → close → reopen.
- Switch RTL to English and open a second instance; check for leaked `dir`/`lang` and rendered text order, not only `unicode-bidi`.
- Verify role/state pairings and activation: `aria-pressed` only where valid, `aria-checked`, `aria-expanded`, `aria-selected`, `aria-disabled` versus `disabled`; a new `role="button"` must respond to Enter, Space and click.
- Touch long-press, Menu key, outside click, and auto-close with submenus.
- Contrast every semantic variant in both themes using rendered colors; measure touch target sizes.
- Find zero-size or invisible components; check `min-height`, `display`, clipping and whether the dismiss/action control is inside the visible box.
- Verify every documentation claim: "scales", "scrolls", "spacing changes", "names the value", "returns focus".
- Read the tests for assertions that lock local divergence, proxy assertions, tests that pass on the old build, and missing consumer, theme, RTL, motion, variant, state or stress coverage.
- If a shared or global selector/rule changed, retest every consumer, every sibling component and the final build.
- Inspect generated IDs for collisions with authored IDs and confirm every `aria-controls` resolves before the first open.

## Outcome evidence

A computed property, token, class name or code diff is not proof that the user-visible result changed. Pair it with at least one outcome:

- rendered pixels or a screenshot at the same state;
- bounding boxes, line boxes, visibility and clickability;
- DOM order and real Tab/Shift+Tab sequence;
- accessibility tree role/name/state and activation behavior;
- form values or hidden-field synchronization.

Specific traps: `unicode-bidi` can compute correctly while the text still renders reversed; a hover token can resolve to the same color; `gap`/`padding` can match while the card height is wrong; page overflow can be zero while the dismiss button is clipped. Test the visible result, not the declaration.

### Composite focus indicators

A focus treatment can be visually wrong even when one property matches. Enumerate every paint layer that contributes to the focused control:

- border color and width;
- `outline` (including a second outline inherited from docs or Bootstrap);
- `box-shadow`/ring layers and offset;
- outlines or rings on child controls (input, button, icon wrapper);
- text-shadow, filter and forced-colors overrides.

Compare the **composite** at 2× in the same focus-visible state. Remove or account for each layer explicitly. A matching 3px ring does not excuse a dark 3px outline painted underneath it.

### Full control anatomy

Measure every box in the composition, not just the root: wrapper, input, chevron/button, label, prefix/suffix, and the popup anchor gap. A matching menu width, padding and item height can still hide a 2px-vs-6px vertical gap or a 30px-vs-32px input. Match the reference's actual composition (for example an input group with a separate chevron button) or record the intentional divergence. Capture a focused 2× crop of the whole trigger, not only the open menu.

## Instances and state transitions

Enumerate every instance before testing, not just the first. Count and map each trigger, menu, grid, card, toggle group, popup side, example and consumer copy. For stateful components build a transition table:

| From      | Action           | To        | Expected visible/state result                  |
| --------- | ---------------- | --------- | ---------------------------------------------- |
| Playing   | Hover            | Paused    | Autoplay stops, `aria-pressed=true`, `.paused` |
| Paused    | Leave            | Playing   | Autoplay resumes, `aria-pressed=false`         |
| Prefilled | Reset            | Prefilled | Values restored, not empty                     |
| Open      | Activate trigger | Closed    | Menu toggles and `aria-expanded=false`         |

A pass on one instance does not cover its siblings. A pass on one initial state does not cover hover/leave, focus/blur, reset/prefilled or reopen.

## Severity and exit criteria

| Severity | Meaning                                                                                 | Implementation response                              |
| -------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| P0       | Unusable, data loss, security/privacy, keyboard or screen-reader blocker                | Resolve within the requested scope                   |
| P1       | Common-use interaction or visible parity failure; consumer regression; wrong form value | Resolve within the requested scope                   |
| P2       | Edge-case mismatch, minor visual, missing state, docs/consumer divergence               | Record impact and resolve within the requested scope |
| P3       | Cosmetic, copy or evidence nit                                                          | Record and decide                                    |

A **fix-induced regression** is P1 by default when it breaks a neighbouring component, a global selector, a shared consumer or public Bootstrap behavior. It may be P2 only when it is confined to the target component and cosmetic. A missed proxy test or a regression test that passes on the old build is at least P2.

No claim of "verified", "100%" or "pixel-perfect" without independent sign-off on the final build. Distinguish **measured match**, **intentional difference**, **unresolved defect** and **unverified**.

## Findings file

Keep a machine-readable findings file next to the evidence:

```json
{
  "component": "...",
  "commit": "...",
  "environment": {
    "browser": "...",
    "viewports": [],
    "themes": [],
    "motion": [],
    "rtl": []
  },
  "findings": [
    {
      "id": "F1",
      "severity": "P1",
      "case": "...",
      "steps": ["..."],
      "expected": "...",
      "actual": "...",
      "before_evidence": ["..."],
      "after_evidence": ["..."],
      "visible_result": "...",
      "test_fails_before": "...",
      "variants_replayed": [],
      "blast_radius": [],
      "proxy_assertion": false,
      "regression": "...",
      "status": "open"
    }
  ]
}
```

## Fix verification protocol

Every fix is a new change and gets a new review. Do not mark a finding fixed because the code changed.

### Before the fix

- Capture the failing probe, screenshot or test output.
- Write the regression assertion against the reference-visible outcome.
- Record the command and result proving the assertion fails on the current build.

### After the fix

- Re-run the same probe and the full original matrix.
- Capture after evidence for the same state, viewport, theme, direction and consumer.
- Re-run every instance, variant, initial state and transition, not only the failed row.
- Inspect the fix diff: selector scope, shared files, weakened tests, generated files and changed semantics.
- Test neighbouring components and every consumer of a shared selector/mixin/token/behavior.
- Re-run the regression test on a preserved previous build when available, then on the final build. Otherwise verify the recorded pre-fix failure against the same unchanged assertion and identified previous assets before accepting the final pass.
- If the fix adds a `role`, `aria-*`, `tabindex` or interactive class, test activation, focus, state and accessible name.

### Sign-off table

| Finding | Before evidence | After evidence | Visible outcome | Test fails on old build | Variants/states replayed | Blast radius |
| ------- | --------------- | -------------- | --------------- | ----------------------- | ------------------------ | ------------ |

A finding stays open if any cell is empty. A computed-style assertion without a visible outcome is a proxy, not proof.

## Resolve and re-review

- Reconcile the reviewer's inventory with yours. Investigate examples missing on either side and every untested open surface.
- Reproduce disputed findings in the same environment. Retain evidence when a suspected defect is explained by layout or rasterization.
- For implementation work, fix in-scope defects at the source, add a regression that fails on the old behavior, and rebuild affected outputs.
- Send the same reviewer the pre-fix probe, after evidence, fix diff and final build. The reviewer must re-run the **full original matrix**, not only the affected dimension, plus every shared consumer.
- A fix that changes a global selector, shared style, token or behavior requires a blast-radius review even if the original case now passes.
- A new role or interactive class requires an activation test. A new global selector requires a neighbouring-component test.
- Record who checked each case and the final verdict.

## Handoff

Summarize by component: measured matches with one or two concrete values, routes and exact commands, preserved Bootstrap behavior, intentional differences and their user-visible effect, unresolved defects, unverified states, and the reviewer sign-off. Scope pixel claims to the specific crops, states and environment that produced them. Report an outstanding finding even if all local tests pass.
