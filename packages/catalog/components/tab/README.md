# Tab

Switch related panels with keyboard-accessible tabs.

## Usage

Copy an example from `examples/`. The compact treatment uses `.nav.nav-pills.strapcn-tabs-list`:

```html
<div class="nav nav-pills strapcn-tabs-list" role="tablist" aria-label="Project information">
  <button
    class="nav-link active"
    type="button"
    id="overview-tab"
    role="tab"
    data-bs-toggle="tab"
    data-bs-target="#overview-panel"
    aria-controls="overview-panel"
    aria-selected="true"
  >
    Overview
  </button>
  <button
    class="nav-link"
    type="button"
    id="reports-tab"
    role="tab"
    data-bs-toggle="tab"
    data-bs-target="#reports-panel"
    aria-controls="reports-panel"
    aria-selected="false"
    tabindex="-1"
  >
    Reports
  </button>
</div>
<div class="tab-content mt-3">
  <section class="tab-pane active show" id="overview-panel" role="tabpanel" aria-labelledby="overview-tab" tabindex="0">
    ...
  </section>
  <section class="tab-pane" id="reports-panel" role="tabpanel" aria-labelledby="reports-tab" tabindex="0">...</section>
</div>
```

Add `data-strapcn-tab-activation="manual"` to move focus with arrow keys without changing the panel until Space or Enter is pressed.

## Examples

- `reference`
- `vertical`
- `disabled`
- `line`
- `icons`
- `rtl`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
