# Select

Choose one option with a styled list and a native form value.

## Usage

Wrap a real single-select in `.strapcn-select` with `data-strapcn-select`:

```html
<div class="form-field" style="max-width: 12rem">
  <label for="select-fruit">Favorite fruit</label>
  <div class="strapcn-select" data-strapcn-select>
    <select class="form-control" id="select-fruit" name="fruit" required>
      <option value="">Select a fruit</option>
      <option value="apple">Apple</option>
      <option value="banana">Banana</option>
    </select>
  </div>
</div>
```

The native select keeps its label, name, options, disabled state and validation. Without JavaScript it remains usable.

Use `StrapCN.Select.getOrCreateInstance(wrapper)` for `show()`, `hide()`, `getValue()`, `setValue(value)` and `update()`.

## Examples

- `basic`
- `align-item-with-trigger`
- `groups`
- `scrollable`
- `disabled`
- `invalid`
- `rtl`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
