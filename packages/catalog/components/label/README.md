# Label

Name a form control with a real label, help text and required state.

## Usage

Copy an example from `examples/`, or start with the basic markup:

```html
<div class="form-field">
  <label class="form-label" for="email">Email</label>
  <input class="form-control" id="email" type="email" required />
</div>
```

Use a native `<label for="...">` tied to the control. Put optional help in `.form-text` and mark required inputs with the native `required` attribute.

## Examples

- `label-in-field`
- `rtl`
- `label-help-and-state`
- `payment`

## Requirements

- Strapcn base CSS
