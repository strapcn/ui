# Toggler

Toggle one native attribute with an explicit application state adapter.

## Usage

```html
<button
  class="btn-outline theme-primary"
  type="button"
  data-bs-toggle="toggler"
  data-bs-attribute="data-density"
  data-bs-value="compact"
  aria-pressed="false"
>
  Compact action spacing
</button>
```

Native Toggler changes one configured class or attribute on its target. It does not automatically implement a disclosure, pressed-state model or form validation.

Mirror the attribute into `aria-pressed` in your application when the control has an on/off meaning. Use Collapse, Tab or Drawer when those complete behaviors match the task.

## Examples

- `reference`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
