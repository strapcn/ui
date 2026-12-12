# Sheet

Open a side panel with the native Drawer and a complete footer.

## Usage

A sheet is a Drawer panel that enters from an edge:

```html
<button class="btn-outline theme-secondary" type="button" data-bs-toggle="drawer" data-bs-target="#filter-sheet">
  Open filters
</button>
<dialog class="drawer drawer-start" id="filter-sheet" aria-labelledby="filter-sheet-title">
  <div class="drawer-header">
    <h2 class="drawer-title" id="filter-sheet-title">Collection filters</h2>
    <button class="btn-close" type="button" data-bs-dismiss="drawer" aria-label="Close collection filters"></button>
  </div>
  <div class="drawer-body">...</div>
  <div class="drawer-footer">
    <button class="btn-solid theme-primary" type="button" data-bs-dismiss="drawer">Apply filters</button>
    <button class="btn-outline theme-secondary" type="button" data-bs-dismiss="drawer">Reset</button>
  </div>
</dialog>
```

Use `.drawer-start` or `.drawer-end` for the logical side. Only the body should scroll.

## Examples

- `basic`
- `filters`
- `side`
- `no-close-button`
- `rtl`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
