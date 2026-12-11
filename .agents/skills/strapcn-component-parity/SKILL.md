---
name: strapcn-component-parity
description: Build, refine, or audit strapcn components and blocks against live shadcn/ui examples while preserving Bootstrap behavior. Use for a named component or block, or an explicit batch, including the homepage showcase, nested controls, text selection, RTL examples and independent reviews.
---

# strapcn component parity

Match the appearance and behavior of the requested shadcn/ui components or blocks in strapcn's Bootstrap implementation. A user should be able to copy the example out of the guide and get the same result.

## Set the scope

Accept a component or block name or a shadcn/ui URL, plus an optional local route. Follow the supplied reference family. With a name alone, locate and verify the appropriate official component page or Blocks catalog example; if there is no direct counterpart, record the mapping. Use screenshots to identify the example and state of concern. If the live example has changed, describe the difference and honor an explicitly requested screenshot target.

Default to one component or block. For a batch, list its members and keep evidence and a verdict for each. Stop at the requested boundary. Implement when asked to build or fix. For a review or a question, investigate and report within the requested scope. Leave product files untouched during a read-only review. Preserve unrelated edits. Commit, push, publish, or change remotes only when requested.

If an explicit user preference differs from the measured live reference, report the observed difference. For implementation work, honor that preference and preserve a lasting component-specific decision in the repository guide and tests. When the reference conflicts with applicable web standards or accessibility requirements, verify the relevant guidance, distinguish requirements from recommendations, and document the difference; follow the requirements when implementing. A read-only audit reports these decisions without changing product files.

Before measuring, use the [regression cases](references/regression-cases.md) to add relevant states to the inventory. Include visible text selection, nested actions and the actual embedding page when present. Record unpaired examples separately from working local previews.

## Work in four passes

1. **Establish the baseline.** Read the [repository guide](references/repository.md) to find the local equivalent, consumers and build outputs. Open the reference and local guide in a browser. Follow the [comparison protocol](references/comparison.md) to inventory every example in scope, including nested controls, open surfaces and Bootstrap extras. Reproduce a reported defect first. Record paired measurements before editing. For a missing component, capture the reference and mark the local baseline as missing. For a batch or shared-file change, start the independent reviewer now when delegation is permitted, before you share any diagnosis, and reuse that reviewer in pass 3.
2. **Implement and repeat the comparison.** Reuse the mapped Bootstrap feature or add the missing component using strapcn conventions. Keep useful variants, events and form semantics. Make changes in the owning component. Use native HTML and CSS where sufficient. Keep scripts for meaningful behavior and remove simulated results. Write original guide text, comparable examples and a working RTL preview. Test the copied code in a consumer page. Before changing code for a fix, capture a failing probe and write a regression assertion against the visible outcome. Preserve either the prior build or the failure, asset identity and exact assertion so the pre-fix evidence remains verifiable. After the change, revisit the same cases and the full variant/state matrix.
3. **Independent review gate.** Before reporting completion, use the baseline reviewer if one exists; otherwise use a fresh, read-only reviewer when the host permits delegation and follow the [independent review contract](references/review.md). A fresh self-review is not independent. If delegation is unavailable or not permitted, perform a self-review, label the result `self-reviewed (not independent)` and do not claim verified parity. Give the reviewer the target, reference URL, local route, build and asset identity, environment, writable scratch path and user evidence; withhold your diagnosis and case list until they publish their own inventory. Require the [review checklist](references/review-checklist.md), a findings file with severity and evidence, and a pass/fail verdict per case. For a read-only audit, report findings and coverage gaps without changing product files. For implementation, resolve P0/P1 findings and report any remaining findings; have the same reviewer replay the original matrix on the final build. Do not commit the work as reviewed until sign-off; if the user explicitly asks for a checkpoint commit before review, commit it and report the review as pending. If a shared file changed, add a second reviewer for blast radius when permitted; otherwise perform and label a non-independent blast-radius check. If a reviewer was already assigned by the caller, that reviewer owns the gate; do not spawn a duplicate.
4. **Fix verification gate.** Every fix is a new change and gets its own review over the full original matrix, not only the failed row. Preserve the pre-fix failing probe; capture after evidence; inspect the fix diff for selector scope, shared-file impact and weakened tests; re-run every instance, variant, initial state, transition, breakpoint, theme, RTL case and consumer fixture. Prove the new regression test fails on the previous build. A computed property, token or class name alone is not evidence: pair it with rendered pixels, geometry, DOM/tab order, accessible state or visible behavior. Any new `role`, `aria-*`, `tabindex` or interactive class must be tested for activation, focus and state. Check the blast radius of a shared or global change independently when permitted, and disclose when that check is not independent. Replaying only the original finding is insufficient.

For precise measurements, use the optional [Playwright probes](references/browser-probe.md). They capture paired crops, flat-background text contrast and the effect of changing a documented CSS property. Use the applicable [state checks](references/comparison.md#targeted-state-checks) alongside the visual comparison. Record the preview and asset versions that were actually loaded when freezing a baseline or handing a rebuild to a reviewer.

## Definition of done

- [ ] The inventory covers every reference example and every local extra.
- [ ] Reference, docs preview and copied consumer code were compared as three separate surfaces.
- [ ] An independent reviewer ran in a fresh context and the session id is recorded, or the self-review limitation is stated.
- [ ] The coverage matrix and findings file are complete.
- [ ] Audit findings and unverified cases are reported with evidence; implementation handoff identifies resolved and outstanding findings.
- [ ] Every fixed finding has before/after visible evidence and a regression test proven to fail on the previous build.
- [ ] The full matrix was replayed after the fix, including every instance, variant, initial state and transition.
- [ ] The fix diff was inspected for selector scope, shared-file impact and weakened tests.
- [ ] Neighbouring components and the consumer fixture still pass.
- [ ] Any new role or attribute was tested for activation, focus and state.
- [ ] No proxy-only assertion (computed token, class name, page-overflow alone) is accepted as proof.
- [ ] The focused state was compared as a composite (border, outline, shadow/ring, child outlines) at 2×, and the full trigger anatomy was measured.
- [ ] Selected text, nested controls and embedded examples have matching state and paint evidence where applicable.
- [ ] A shared/global change passed a blast-radius review.
- [ ] The handoff distinguishes measured match, intentional difference, unresolved defect and unverified.
- [ ] No claim of "verified", "100%" or "pixel-perfect" appears without independent sign-off.

## Hand off a verifiable result

Link the local guide and the reference. Summarize the fix with a concrete before/after observation, the cases exercised, preserved Bootstrap behavior, checks run, and the review outcome. If the user requests an image, show labeled before/after browser captures of matching real states and retain the originals; describe behavioral fixes that a still image cannot show. Distinguish measured matches, intentional differences, unresolved defects and unverified states. Identify the browser and environment behind any exact pixel claim. When a reference or test is unavailable, finish the independent work that is possible and state what remains unverified. Give separate results for separate components.
