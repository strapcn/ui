# Checkbox

An independent yes-or-no choice backed by a native checkbox.

## Usage

Copy an example from `examples/`, or start with the basic markup:

```html
<div class="form-field">
  <input class="check" id="terms" type="checkbox" />
  <label for="terms">Accept terms and conditions</label>
</div>
```

Use a real checkbox input, give it a stable `name` and `value`, and pair it with a label. `aria-invalid="true"` plus `data-invalid` on the field shows the invalid state without replacing native semantics.

## Examples

- `checked-state`
- `invalid-state`
- `basic`
- `description`
- `disabled`
- `group`
- `table`
- `rtl`
- `form-submission`

## Requirements

- strapcn base CSS
