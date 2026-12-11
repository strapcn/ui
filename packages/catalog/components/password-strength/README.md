# Password strength

Show a native strength estimate without displaying the phrase.

## Usage

```html
<div class="form-field">
  <label for="strength-phrase">Invented practice phrase</label>
  <input
    class="form-control"
    id="strength-phrase"
    type="password"
    autocomplete="new-password"
    aria-describedby="strength-help"
  />
  <div class="strength" data-bs-strength data-bs-input="#strength-phrase">
    <span class="strength-segment"></span><span class="strength-segment"></span> <span class="strength-segment"></span
    ><span class="strength-segment"></span>
  </div>
  <p class="strength-text" id="strength-help" role="status">Type a made-up phrase.</p>
</div>
```

The meter points to a password input through `data-bs-input` and updates segments and nearby `.strength-text` as the input changes. `getStrength()` reads the current estimate; call `evaluate()` after programmatic changes.

The default scorer is a heuristic, not breach detection or a guarantee of security.

## Examples

- `basic`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
