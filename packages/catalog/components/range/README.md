# Range

Use the enhanced native range wrapper with single or multiple thumbs.

## Usage

```html
<div class="form-range" style="max-width: 20rem">
  <input class="form-range-input" type="range" min="0" max="100" value="50" aria-label="Volume" />
</div>
```

Add more `.form-range-input` elements for additional thumbs. The runtime keeps the fill in sync and clamps each value between its neighbours. Set `data-range-orientation="vertical"` on the wrapper for a vertical track.

After changing an input programmatically, call `Range.update()` or dispatch `input`.

## Examples

- `basic`
- `range`
- `multiple-thumbs`
- `vertical`
- `controlled`
- `disabled`
- `rtl`
- `form-submission`
- `single-rtl`

## Requirements

- Strapcn base CSS
- Strapcn base JavaScript
