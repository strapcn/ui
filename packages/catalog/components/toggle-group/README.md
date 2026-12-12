# Toggle group

Join pressed-state buttons with native radios or checkboxes.

## Usage

```html
<div class="btn-group toggle-group" role="group" aria-label="Row density">
  <label class="btn-check btn-outline theme-secondary">
    <input type="radio" name="density" value="compact" checked />
    Compact
  </label>
  <label class="btn-check btn-outline theme-secondary">
    <input type="radio" name="density" value="comfortable" />
    Comfortable
  </label>
</div>
```

Single selection uses native radios; multiple selection uses native checkboxes. Style each option with `.btn-group.toggle-group` and `.btn-check` so the pressed state is real, focusable and submitted.

Do not imitate selection with an `.active` class alone. The native input keeps the state, the label is the visible target and the group shares one `name`.

## Examples

- `reference`
- `outline`
- `size`
- `spacing`
- `vertical`
- `disabled`
- `custom`
- `rtl`
- `single-selection`
- `an-independent-pressed-button`

## Requirements

- strapcn base CSS
