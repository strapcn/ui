# Resizable

Let people rebalance two panes with a drag or the keyboard.

## Usage

```html
<div class="resizable" data-bs-resizable data-bs-min="25" data-bs-max="75">
  <div class="resizable-pane">Manifest</div>
  <div
    class="resizable-handle"
    data-bs-resize-handle
    role="separator"
    aria-orientation="vertical"
    tabindex="0"
    aria-label="Resize panes"
  ></div>
  <div class="resizable-pane">Preview</div>
</div>
```

The first pane keeps a percentage-based flex basis. Drag the handle or focus it and use the arrow keys to move the split by five percentage points. Home and End jump to the configured minimum and maximum. Double-click to reset the split to 50%.

Each change dispatches `resize.bs.resizable` with the current `event.percent`. Add `data-bs-direction="horizontal"` to stack the panes as rows.

## Examples

- `a-route-manifest-beside-its-preview`
- `nested`
- `vertical`
- `handle`
- `rtl`

## Requirements

- Strapcn base CSS
- Strapcn base JavaScript
